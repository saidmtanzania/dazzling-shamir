import { getSimSwaps } from "@/lib/queries/sim-swaps";
import { getAssignedSimCards } from "@/lib/queries/sim-cards";
import { getCustomersList } from "@/lib/queries/customers";
import { getActivePackages } from "@/lib/queries/packages";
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
import { formatDateTime } from "@/lib/utils";
import { SwapForm } from "./swap-form";

export const metadata = { title: "SIM Swaps - SSTS" };

export default async function SimSwapsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;

  const [{ data: swaps, count }, assignedSims, customers, packages] =
    await Promise.all([
      getSimSwaps({ page: params.page ? parseInt(params.page) : 1 }),
      getAssignedSimCards(),
      getCustomersList(),
      getActivePackages(),
    ]);

  const currentPage = params.page ? parseInt(params.page) : 1;
  const totalPages = Math.ceil(count / 20);

  return (
    <>
      <Header title="SIM Swaps" />
      <div className="p-4 space-y-4">
        <div className="flex justify-end">
          <SwapForm
            assignedSims={assignedSims as unknown as {
              id: string;
              sim_number: string;
              isp_name: string;
              customer_id: string | null;
              customers: { full_name: string } | null;
              packages: { id: string; name: string } | null;
            }[]}
            customers={customers}
            packages={packages}
          />
        </div>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>SIM Number</TableHead>
                  <TableHead>From Customer</TableHead>
                  <TableHead>To Customer</TableHead>
                  <TableHead>Performed By</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {swaps.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center text-muted-foreground"
                    >
                      No SIM swaps recorded
                    </TableCell>
                  </TableRow>
                ) : (
                  swaps.map((swap) => (
                    <TableRow key={swap.id}>
                      <TableCell>{formatDateTime(swap.swap_date)}</TableCell>
                      <TableCell className="font-mono">
                        {(swap.sim_cards as unknown as { sim_number: string } | null)
                          ?.sim_number ?? "-"}
                      </TableCell>
                      <TableCell>
                        {(swap.old_customer as unknown as { full_name: string } | null)
                          ?.full_name ?? "-"}
                      </TableCell>
                      <TableCell>
                        {(swap.new_customer as unknown as { full_name: string } | null)
                          ?.full_name ?? "-"}
                      </TableCell>
                      <TableCell>
                        {(
                          swap.performed_by_user as unknown as {
                            full_name: string;
                          } | null
                        )?.full_name ?? "-"}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {swap.notes ?? "-"}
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
                href={`/sim-swaps?page=${pg}`}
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
