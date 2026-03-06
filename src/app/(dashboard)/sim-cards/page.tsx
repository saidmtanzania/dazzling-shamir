import { getSimCards, getAvailableSimCards } from "@/lib/queries/sim-cards";
import { getCustomersList } from "@/lib/queries/customers";
import { getActivePackages } from "@/lib/queries/packages";
import { Header } from "@/components/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate, getSimStatusVariant } from "@/lib/utils";
import { SimCardForm } from "./sim-card-form";
import { AssignSimDialog } from "./assign-sim-dialog";
import { SIM_STATUSES } from "@/lib/constants";
import Link from "next/link";

export const metadata = { title: "SIM Cards - SSTS" };

export default async function SimCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;

  const [{ data: simCards, count }, availableSims, customers, packages] =
    await Promise.all([
      getSimCards({
        search: params.search,
        status: params.status,
        page: params.page ? parseInt(params.page) : 1,
      }),
      getAvailableSimCards(),
      getCustomersList(),
      getActivePackages(),
    ]);

  const currentPage = params.page ? parseInt(params.page) : 1;
  const totalPages = Math.ceil(count / 20);

  return (
    <>
      <Header title="SIM Cards" />
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 flex-1">
            <form className="max-w-xs flex-1">
              <Input
                name="search"
                placeholder="Search by SIM number..."
                defaultValue={params.search}
              />
            </form>
            <form>
              <input type="hidden" name="search" value={params.search || ""} />
              <Select name="status" defaultValue={params.status || "all"}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {SIM_STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </form>
          </div>
          <div className="flex gap-2">
            <AssignSimDialog
              simCards={availableSims}
              customers={customers}
              packages={packages}
            />
            <SimCardForm />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SIM Number</TableHead>
                  <TableHead>ISP</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Next Billing</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {simCards.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No SIM cards found
                    </TableCell>
                  </TableRow>
                ) : (
                  simCards.map((sim) => (
                    <TableRow key={sim.id}>
                      <TableCell className="font-medium font-mono">
                        {sim.sim_number}
                      </TableCell>
                      <TableCell>{sim.isp_name}</TableCell>
                      <TableCell>
                        {sim.customers ? (
                          <Link
                            href={`/customers/${sim.customers.id}`}
                            className="hover:underline"
                          >
                            {sim.customers.full_name}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {sim.packages?.name ?? (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getSimStatusVariant(sim.status)}
                          className="capitalize"
                        >
                          {sim.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {sim.next_billing_date ? (
                          formatDate(sim.next_billing_date)
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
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
                href={`/sim-cards?page=${pg}${params.search ? `&search=${params.search}` : ""}${params.status ? `&status=${params.status}` : ""}`}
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
