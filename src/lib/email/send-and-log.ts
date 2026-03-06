import { resend } from "./resend";
import { getInvoiceEmailHtml } from "./templates/invoice-email";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatCurrency, formatDate } from "@/lib/utils";

type SendInvoiceEmailParams = {
  customerEmail: string;
  customerName: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  billingDate: string;
  dueDate: string;
  packageName: string;
  simNumber: string;
  pdfBuffer: Buffer;
};

export async function sendInvoiceEmailAndLog(params: SendInvoiceEmailParams) {
  const supabase = createAdminClient();

  const html = getInvoiceEmailHtml({
    customerName: params.customerName,
    invoiceNumber: params.invoiceNumber,
    amount: formatCurrency(params.amount),
    billingDate: formatDate(params.billingDate),
    dueDate: formatDate(params.dueDate),
    packageName: params.packageName,
    simNumber: params.simNumber,
  });

  try {
    const { data, error } = await resend.emails.send({
      from: "SSTS <onboarding@resend.dev>",
      to: params.customerEmail,
      subject: `Invoice ${params.invoiceNumber} - SIM Subscription`,
      html,
      attachments: [
        {
          filename: `${params.invoiceNumber}.pdf`,
          content: params.pdfBuffer,
        },
      ],
    });

    if (error) {
      await supabase.from("email_logs").insert({
        invoice_id: params.invoiceId,
        customer_email: params.customerEmail,
        status: "failed",
        error_message: error.message,
      });
      return { success: false, error: error.message };
    }

    await supabase.from("email_logs").insert({
      invoice_id: params.invoiceId,
      customer_email: params.customerEmail,
      status: "sent",
      resend_message_id: data?.id ?? null,
    });

    return { success: true, messageId: data?.id };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";

    await supabase.from("email_logs").insert({
      invoice_id: params.invoiceId,
      customer_email: params.customerEmail,
      status: "failed",
      error_message: errorMessage,
    });

    return { success: false, error: errorMessage };
  }
}
