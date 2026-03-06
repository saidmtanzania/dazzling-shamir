import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateInvoicePdf } from "@/lib/pdf/generate-pdf";
import { sendInvoiceEmailAndLog } from "@/lib/email/send-and-log";
import { formatDate } from "@/lib/utils";
import { addDays, format } from "date-fns";

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const today = format(new Date(), "yyyy-MM-dd");
  const summary = {
    invoicesGenerated: 0,
    emailsSent: 0,
    emailsFailed: 0,
    overdueMarked: 0,
    errors: [] as string[],
  };

  try {
    // 1. Find SIMs due for billing
    const { data: dueSims, error: simError } = await supabase
      .from("sim_cards")
      .select(
        "id, sim_number, isp_name, customer_id, package_id, next_billing_date, customers(id, full_name, email, phone_number, physical_address), packages(id, name, price, duration_days)"
      )
      .lte("next_billing_date", today)
      .in("status", ["active", "assigned"])
      .eq("is_deleted", false);

    if (simError) {
      summary.errors.push(`Failed to fetch SIMs: ${simError.message}`);
    }

    // 2. Generate invoices and send emails for each due SIM
    if (dueSims && dueSims.length > 0) {
      for (const sim of dueSims) {
        try {
          const customer = sim.customers as unknown as {
            id: string;
            full_name: string;
            email: string;
            phone_number: string;
            physical_address: string | null;
          } | null;
          const pkg = sim.packages as unknown as {
            id: string;
            name: string;
            price: number;
            duration_days: number;
          } | null;

          if (!customer || !pkg) continue;

          // Generate invoice number
          const { data: invoiceNumData } = await supabase.rpc(
            "generate_invoice_number"
          );
          const invoiceNumber = invoiceNumData || `INV-${Date.now()}`;

          const billingDate = sim.next_billing_date || today;
          const dueDate = format(addDays(new Date(billingDate), 7), "yyyy-MM-dd");

          // Create invoice
          const { data: invoice, error: invError } = await supabase
            .from("invoices")
            .insert({
              invoice_number: invoiceNumber,
              customer_id: customer.id,
              sim_card_id: sim.id,
              package_id: pkg.id,
              amount: pkg.price,
              billing_date: billingDate,
              due_date: dueDate,
              status: "pending",
            })
            .select("id")
            .single();

          if (invError) {
            summary.errors.push(
              `Invoice for SIM ${sim.sim_number}: ${invError.message}`
            );
            continue;
          }

          summary.invoicesGenerated++;

          // Generate PDF
          const pdfBuffer = await generateInvoicePdf({
            invoice_number: invoiceNumber,
            billing_date: formatDate(billingDate),
            due_date: formatDate(dueDate),
            status: "pending",
            amount: pkg.price,
            customer: {
              full_name: customer.full_name,
              email: customer.email,
              phone_number: customer.phone_number,
              physical_address: customer.physical_address,
            },
            sim_number: sim.sim_number,
            isp_name: sim.isp_name,
            package_name: pkg.name,
          });

          // Send email
          const emailResult = await sendInvoiceEmailAndLog({
            customerEmail: customer.email,
            customerName: customer.full_name,
            invoiceId: invoice.id,
            invoiceNumber,
            amount: pkg.price,
            billingDate,
            dueDate,
            packageName: pkg.name,
            simNumber: sim.sim_number,
            pdfBuffer,
          });

          if (emailResult.success) {
            summary.emailsSent++;
          } else {
            summary.emailsFailed++;
          }
        } catch (err) {
          summary.errors.push(
            `SIM ${sim.sim_number}: ${err instanceof Error ? err.message : "Unknown error"}`
          );
        }
      }
    }

    // 3. Mark overdue invoices
    const { data: overdueData } = await supabase
      .from("invoices")
      .update({ status: "overdue" })
      .eq("status", "pending")
      .lt("due_date", today)
      .select("id");

    summary.overdueMarked = overdueData?.length ?? 0;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...summary,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
        ...summary,
      },
      { status: 500 }
    );
  }
}
