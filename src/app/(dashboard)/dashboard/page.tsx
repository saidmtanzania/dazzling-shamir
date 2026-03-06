import {
  getDashboardStats,
  getRecentCustomers,
  getRecentPayments,
  getOverdueInvoices,
} from "@/lib/queries/dashboard";
import { Header } from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Smartphone,
  FileText,
  AlertTriangle,
  CalendarClock,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

export const metadata = { title: "Dashboard - SSTS" };

export default async function DashboardPage() {
  const [stats, recentCustomers, recentPayments, overdueInvoices] =
    await Promise.all([
      getDashboardStats(),
      getRecentCustomers(),
      getRecentPayments(),
      getOverdueInvoices(),
    ]);

  const statCards = [
    {
      title: "Active Customers",
      value: stats.activeCustomers,
      icon: Users,
      href: "/customers",
    },
    {
      title: "Active SIMs",
      value: stats.activeSims,
      icon: Smartphone,
      href: "/sim-cards?status=active",
    },
    {
      title: "Available SIMs",
      value: stats.availableSims,
      icon: Smartphone,
      href: "/sim-cards?status=available",
    },
    {
      title: "Due Today",
      value: stats.invoicesDueToday,
      icon: Calendar,
      href: "/invoices?status=pending",
    },
    {
      title: "Due Tomorrow",
      value: stats.invoicesDueTomorrow,
      icon: CalendarClock,
      href: "/invoices?status=pending",
    },
    {
      title: "Overdue",
      value: stats.overdueInvoices,
      icon: AlertTriangle,
      href: "/invoices?status=overdue",
      danger: true,
    },
    {
      title: "Assigned This Month",
      value: stats.simsAssignedThisMonth,
      icon: TrendingUp,
      href: "/sim-cards",
    },
  ];

  return (
    <>
      <Header title="Dashboard" />
      <div className="p-4 space-y-6">
        {/* Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => (
            <Link key={stat.title} href={stat.href}>
              <Card
                className={`hover:shadow-md transition-shadow ${
                  stat.danger && stat.value > 0
                    ? "border-destructive bg-destructive/5"
                    : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {stat.title}
                      </p>
                      <p
                        className={`text-2xl font-bold ${
                          stat.danger && stat.value > 0
                            ? "text-destructive"
                            : ""
                        }`}
                      >
                        {stat.value}
                      </p>
                    </div>
                    <stat.icon
                      className={`h-8 w-8 ${
                        stat.danger && stat.value > 0
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Overdue Alerts */}
        {overdueInvoices.length > 0 && (
          <Card className="border-destructive">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Overdue Invoices
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overdueInvoices.map((inv) => (
                    <TableRow key={inv.id}>
                      <TableCell>
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="font-mono hover:underline"
                        >
                          {inv.invoice_number}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {(inv.customers as unknown as { full_name: string } | null)
                          ?.full_name ?? "-"}
                      </TableCell>
                      <TableCell className="font-semibold text-destructive">
                        {formatCurrency(inv.amount)}
                      </TableCell>
                      <TableCell>{formatDate(inv.due_date)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {/* Recent Customers */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recently Added Customers</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  {recentCustomers.length === 0 ? (
                    <TableRow>
                      <TableCell className="text-center text-muted-foreground">
                        No customers yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentCustomers.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell>
                          <Link
                            href={`/customers/${c.id}`}
                            className="hover:underline font-medium"
                          >
                            {c.full_name}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {c.phone_number}
                          </p>
                        </TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {formatDate(c.created_at)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Payments</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableBody>
                  {recentPayments.length === 0 ? (
                    <TableRow>
                      <TableCell className="text-center text-muted-foreground">
                        No payments yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentPayments.map((p) => {
                      const inv = p.invoices as unknown as {
                        invoice_number: string;
                        customers: { full_name: string } | null;
                      } | null;
                      return (
                        <TableRow key={p.id}>
                          <TableCell>
                            <p className="font-medium">
                              {inv?.customers?.full_name ?? "-"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {inv?.invoice_number} - {p.payment_method}
                            </p>
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant="default">
                              {formatCurrency(p.amount)}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(p.payment_date)}
                            </p>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
