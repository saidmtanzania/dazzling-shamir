import { notFound } from "next/navigation";
import { getInvoice } from "@/lib/queries/invoices";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getInvoiceStatusVariant,
} from "@/lib/utils";
import { PaymentDialog } from "../payment-dialog";
import { InvoiceActions } from "./invoice-actions";
import Link from "next/link";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let invoice;
  try {
    invoice = await getInvoice(id);
  } catch {
    notFound();
  }

  const customers = invoice.customers as unknown as {
    id: string;
    full_name: string;
    email: string;
    phone_number: string;
    physical_address: string | null;
  };
  const sim_cards = invoice.sim_cards as unknown as { sim_number: string; isp_name: string };
  const packages = invoice.packages as unknown as {
    name: string;
    price: number;
    duration_days: number;
  };
  const payments = (invoice.payments ?? []) as unknown as {
    id: string;
    amount: number;
    payment_date: string;
    payment_method: string;
    transaction_reference: string | null;
    created_at: string;
    users: { full_name: string } | null;
  }[];
  const emailLogs = (invoice.email_logs ?? []) as unknown as {
    id: string;
    status: string;
    sent_date: string;
    customer_email: string;
    error_message: string | null;
  }[];

  const isPaidOrPending = invoice.status === "pending" || invoice.status === "overdue";

  return (
    <>
      <Header title={`Invoice ${invoice.invoice_number}`} />
      <div className="p-4 space-y-6">
        {/* Actions bar */}
        <div className="flex items-center justify-between">
          <Badge
            variant={getInvoiceStatusVariant(invoice.status)}
            className="capitalize text-sm px-3 py-1"
          >
            {invoice.status}
          </Badge>
          <div className="flex gap-2">
            <InvoiceActions invoiceId={invoice.id} />
            {isPaidOrPending && (
              <PaymentDialog
                invoiceId={invoice.id}
                amount={invoice.amount}
              />
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Invoice Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Invoice #</span>
                <span className="font-mono">{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-semibold">
                  {formatCurrency(invoice.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Billing Date</span>
                <span>{formatDate(invoice.billing_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Due Date</span>
                <span className="font-semibold">
                  {formatDate(invoice.due_date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span>{packages.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">SIM Number</span>
                <span className="font-mono">{sim_cards.sim_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ISP</span>
                <span>{sim_cards.isp_name}</span>
              </div>
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Name</span>
                <Link
                  href={`/customers/${customers.id}`}
                  className="font-medium hover:underline"
                >
                  {customers.full_name}
                </Link>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span>{customers.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span>{customers.phone_number}</span>
              </div>
              {customers.physical_address && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <span>{customers.physical_address}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Payments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payments</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Recorded By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center text-muted-foreground"
                    >
                      No payments recorded
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{formatDate(p.payment_date)}</TableCell>
                      <TableCell>{formatCurrency(p.amount)}</TableCell>
                      <TableCell>{p.payment_method}</TableCell>
                      <TableCell>{p.transaction_reference ?? "-"}</TableCell>
                      <TableCell>{p.users?.full_name ?? "-"}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Email Log */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Email Log</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sent To</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {emailLogs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center text-muted-foreground"
                    >
                      No emails sent
                    </TableCell>
                  </TableRow>
                ) : (
                  emailLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.customer_email}</TableCell>
                      <TableCell>{formatDateTime(log.sent_date)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            log.status === "sent" ? "default" : "destructive"
                          }
                          className="capitalize"
                        >
                          {log.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {log.error_message ?? "-"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
