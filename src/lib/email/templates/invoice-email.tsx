type InvoiceEmailProps = {
  customerName: string;
  invoiceNumber: string;
  amount: string;
  dueDate: string;
  billingDate: string;
  packageName: string;
  simNumber: string;
};

export function getInvoiceEmailHtml(props: InvoiceEmailProps): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1a1a1a; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { border: 1px solid #eee; border-top: none; padding: 20px; border-radius: 0 0 8px 8px; }
    .detail { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
    .label { color: #666; }
    .amount { font-size: 24px; font-weight: bold; color: #1a1a1a; margin: 16px 0; }
    .footer { margin-top: 20px; font-size: 12px; color: #999; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1 style="margin:0;font-size:20px;">Invoice Notification</h1>
    <p style="margin:4px 0 0;opacity:0.8;">${props.invoiceNumber}</p>
  </div>
  <div class="content">
    <p>Dear <strong>${props.customerName}</strong>,</p>
    <p>A new invoice has been generated for your SIM subscription. Please find the details below:</p>

    <div class="amount">Amount Due: ${props.amount}</div>

    <div class="detail"><span class="label">Invoice Number</span><strong>${props.invoiceNumber}</strong></div>
    <div class="detail"><span class="label">Package</span><strong>${props.packageName}</strong></div>
    <div class="detail"><span class="label">SIM Number</span><strong>${props.simNumber}</strong></div>
    <div class="detail"><span class="label">Billing Date</span><strong>${props.billingDate}</strong></div>
    <div class="detail"><span class="label">Due Date</span><strong>${props.dueDate}</strong></div>

    <p style="margin-top:20px;">Please ensure payment is made by the due date. The invoice PDF is attached to this email for your records.</p>

    <p>Thank you for your business.</p>
  </div>
  <div class="footer">
    <p>This is an automated message from the SIM Subscription Tracking System.</p>
  </div>
</body>
</html>`;
}
