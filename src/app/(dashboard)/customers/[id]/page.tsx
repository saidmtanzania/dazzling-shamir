import { notFound } from "next/navigation";
import { getCustomer } from "@/lib/queries/customers";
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
import { formatCurrency, formatDate, getSimStatusVariant, getInvoiceStatusVariant } from "@/lib/utils";
import Link from "next/link";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let customer;
  try {
    customer = await getCustomer(id);
  } catch {
    notFound();
  }

  return (
    <>
      <Header title={customer.full_name} />
      <div className="p-4 space-y-6">
        {/* Customer Info */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span>{customer.phone_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email</span>
                <span>{customer.email}</span>
              </div>
              {customer.physical_address && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Address</span>
                  <span>{customer.physical_address}</span>
                </div>
              )}
              {customer.notes && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Notes</span>
                  <span>{customer.notes}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Since</span>
                <span>{formatDate(customer.created_at)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Assigned SIMs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assigned SIM Cards</CardTitle>
            </CardHeader>
            <CardContent>
              {customer.sim_cards && customer.sim_cards.length > 0 ? (
                <div className="space-y-3">
                  {customer.sim_cards.map((sim: { id: string; sim_number: string; status: string; isp_name: string; next_billing_date: string | null; packages: { name: string } | null }) => (
                    <div
                      key={sim.id}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div>
                        <p className="font-medium">{sim.sim_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {sim.isp_name}
                          {sim.packages && ` - ${sim.packages.name}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={getSimStatusVariant(sim.status)} className="capitalize">
                          {sim.status}
                        </Badge>
                        {sim.next_billing_date && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Next bill: {formatDate(sim.next_billing_date)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No SIM cards assigned
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Invoice History */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invoice History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Billing Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.invoices && customer.invoices.length > 0 ? (
                  customer.invoices.map((inv: { id: string; invoice_number: string; amount: number; billing_date: string; due_date: string; status: string; packages: { name: string } | null }) => (
                    <TableRow key={inv.id}>
                      <TableCell>
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="font-medium hover:underline"
                        >
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell>{inv.packages?.name ?? "-"}</TableCell>
                      <TableCell>{formatCurrency(inv.amount)}</TableCell>
                      <TableCell>{formatDate(inv.billing_date)}</TableCell>
                      <TableCell>{formatDate(inv.due_date)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={getInvoiceStatusVariant(inv.status)}
                          className="capitalize"
                        >
                          {inv.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No invoices yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
