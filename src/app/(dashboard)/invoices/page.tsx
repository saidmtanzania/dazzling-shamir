import { getInvoices } from "@/lib/queries/invoices";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate, getInvoiceStatusVariant } from "@/lib/utils";
import { INVOICE_STATUSES } from "@/lib/constants";
import Link from "next/link";

export const metadata = { title: "Invoices - SSTS" };

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const params = await searchParams;
  const { data: invoices, count } = await getInvoices({
    search: params.search,
    status: params.status,
    page: params.page ? parseInt(params.page) : 1,
    from: params.from,
    to: params.to,
  });

  const currentPage = params.page ? parseInt(params.page) : 1;
  const totalPages = Math.ceil(count / 20);

  return (
    <>
      <Header title="Invoices" />
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <form className="max-w-xs flex-1">
            <Input
              name="search"
              placeholder="Search invoices..."
              defaultValue={params.search}
            />
          </form>
          <Select defaultValue={params.status || "all"}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {INVOICE_STATUSES.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>SIM</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground"
                    >
                      No invoices found
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell>
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="font-medium hover:underline"
                        >
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {(inv.customers as unknown as { full_name: string } | null)?.full_name ?? "-"}
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {(inv.sim_cards as unknown as { sim_number: string } | null)?.sim_number ?? "-"}
                      </TableCell>
                      <TableCell>
                        {(inv.packages as unknown as { name: string } | null)?.name ?? "-"}
                      </TableCell>
                      <TableCell>{formatCurrency(inv.amount)}</TableCell>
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
                href={`/invoices?page=${pg}${params.status ? `&status=${params.status}` : ""}`}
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
