"use server";

import { createClient } from "@/lib/supabase/server";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";
import { addDays, format } from "date-fns";
import { generateInvoicePdf } from "@/lib/pdf/generate-pdf";
import { sendInvoiceEmailAndLog } from "@/lib/email/send-and-log";
import { formatDate } from "@/lib/utils";

export async function recordPayment(formData: FormData) {
  const invoiceId = formData.get("invoice_id") as string;
  const paymentDate = formData.get("payment_date") as string;
  const paymentMethod = formData.get("payment_method") as string;
  const transactionRef = formData.get("transaction_reference") as string;
  const amount = parseFloat(formData.get("amount") as string);

  if (!invoiceId || !paymentDate || !paymentMethod || isNaN(amount)) {
    return { error: "Please fill in all required fields" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Insert payment
  const { error: paymentError } = await supabase.from("payments").insert({
    invoice_id: invoiceId,
    payment_date: paymentDate,
    payment_method: paymentMethod,
    transaction_reference: transactionRef || null,
    amount,
    recorded_by: user!.id,
  });

  if (paymentError) return { error: paymentError.message };

  // Mark invoice as paid
  await supabase
    .from("invoices")
    .update({ status: "paid" })
    .eq("id", invoiceId);

  // Get invoice to update SIM billing date
  const { data: invoice } = await supabase
    .from("invoices")
    .select("sim_card_id, billing_date, packages(duration_days)")
    .eq("id", invoiceId)
    .single();

  if (invoice) {
    const durationDays =
      (invoice.packages as unknown as { duration_days: number } | null)?.duration_days ?? 30;
    const nextBilling = format(
      addDays(new Date(invoice.billing_date), durationDays),
      "yyyy-MM-dd"
    );

    await supabase
      .from("sim_cards")
      .update({
        next_billing_date: nextBilling,
        status: "active",
      })
      .eq("id", invoice.sim_card_id);
  }

  await logActivity(user!.id, "recorded_payment", "invoice", invoiceId, {
    amount,
    method: paymentMethod,
  });

  revalidatePath("/invoices");
  revalidatePath(`/invoices/${invoiceId}`);
  revalidatePath("/payments");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function resendInvoiceEmail(invoiceId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: invoice, error } = await supabase
    .from("invoices")
    .select(
      "*, customers(full_name, email, phone_number, physical_address), sim_cards(sim_number, isp_name), packages(name)"
    )
    .eq("id", invoiceId)
    .single();

  if (error || !invoice) return { success: false, error: "Invoice not found" };

  const customers = invoice.customers as unknown as { full_name: string; email: string; phone_number: string; physical_address: string | null };
  const sim_cards = invoice.sim_cards as unknown as { sim_number: string; isp_name: string };
  const packages = invoice.packages as unknown as { name: string };

  const pdfBuffer = await generateInvoicePdf({
    invoice_number: invoice.invoice_number,
    billing_date: formatDate(invoice.billing_date),
    due_date: formatDate(invoice.due_date),
    status: invoice.status,
    amount: invoice.amount,
    customer: {
      full_name: customers.full_name,
      email: customers.email,
      phone_number: customers.phone_number,
      physical_address: customers.physical_address,
    },
    sim_number: sim_cards.sim_number,
    isp_name: sim_cards.isp_name,
    package_name: packages.name,
  });

  const result = await sendInvoiceEmailAndLog({
    customerEmail: customers.email,
    customerName: customers.full_name,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoice_number,
    amount: invoice.amount,
    billingDate: invoice.billing_date,
    dueDate: invoice.due_date,
    packageName: packages.name,
    simNumber: sim_cards.sim_number,
    pdfBuffer,
  });

  await logActivity(user!.id, "resent_email", "invoice", invoiceId);

  revalidatePath(`/invoices/${invoiceId}`);
  return result;
}

export async function downloadInvoicePdf(invoiceId: string) {
  const supabase = await createClient();

  const { data: invoice, error } = await supabase
    .from("invoices")
    .select(
      "*, customers(full_name, email, phone_number, physical_address), sim_cards(sim_number, isp_name), packages(name)"
    )
    .eq("id", invoiceId)
    .single();

  if (error || !invoice) return { success: false, error: "Invoice not found" };

  const customers = invoice.customers as unknown as { full_name: string; email: string; phone_number: string; physical_address: string | null };
  const sim_cards = invoice.sim_cards as unknown as { sim_number: string; isp_name: string };
  const packages = invoice.packages as unknown as { name: string };

  const pdfBuffer = await generateInvoicePdf({
    invoice_number: invoice.invoice_number,
    billing_date: formatDate(invoice.billing_date),
    due_date: formatDate(invoice.due_date),
    status: invoice.status,
    amount: invoice.amount,
    customer: {
      full_name: customers.full_name,
      email: customers.email,
      phone_number: customers.phone_number,
      physical_address: customers.physical_address,
    },
    sim_number: sim_cards.sim_number,
    isp_name: sim_cards.isp_name,
    package_name: packages.name,
  });

  return {
    success: true,
    pdf: pdfBuffer.toString("base64"),
    filename: `${invoice.invoice_number}.pdf`,
  };
}
