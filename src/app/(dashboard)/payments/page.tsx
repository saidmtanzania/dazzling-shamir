import { getPayments } from "@/lib/queries/payments";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

export const metadata = { title: "Payments - SSTS" };

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; method?: string }>;
}) {
  const params = await searchParams;
  const { data: payments, count } = await getPayments({
    page: params.page ? parseInt(params.page) : 1,
    method: params.method,
  });

  const currentPage = params.page ? parseInt(params.page) : 1;
  const totalPages = Math.ceil(count / 20);

  return (
    <>
      <Header title="Payments" />
      <div className="p-4 space-y-4">
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Recorded By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No payments found
                    </TableCell>
                  </TableRow>
                ) : (
                  payments.map((p) => {
                    const inv = p.invoices as unknown as {
                      invoice_number: string;
                      customers: { full_name: string } | null;
                    } | null;
                    const recorder = p.users as unknown as { full_name: string } | null;
                    return (
                      <TableRow key={p.id}>
                        <TableCell>{formatDate(p.payment_date)}</TableCell>
                        <TableCell>
                          <Link
                            href={`/invoices/${p.invoice_id}`}
                            className="font-mono hover:underline"
                          >
                            {inv?.invoice_number ?? "-"}
                          </Link>
                        </TableCell>
                        <TableCell>
                          {inv?.customers?.full_name ?? "-"}
                        </TableCell>
                        <TableCell>{formatCurrency(p.amount)}</TableCell>
                        <TableCell>{p.payment_method}</TableCell>
                        <TableCell>{recorder?.full_name ?? "-"}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <a
                key={pg}
                href={`/payments?page=${pg}`}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-sm ${
                  pg === currentPage
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {pg}
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
