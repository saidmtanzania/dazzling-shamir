import { getCustomers } from "@/lib/queries/customers";
import { CustomerTable } from "./customer-table";
import { CustomerForm } from "./customer-form";
import { Header } from "@/components/header";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Customers - SSTS" };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const params = await searchParams;
  const { data: customers, count } = await getCustomers({
    search: params.search,
    page: params.page ? parseInt(params.page) : 1,
  });

  const currentPage = params.page ? parseInt(params.page) : 1;
  const totalPages = Math.ceil(count / 20);

  return (
    <>
      <Header title="Customers" />
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <form className="flex-1 max-w-sm">
            <Input
              name="search"
              placeholder="Search by name, phone, or email..."
              defaultValue={params.search}
            />
          </form>
          <CustomerForm />
        </div>

        <Card>
          <CardContent className="p-0">
            <CustomerTable customers={customers} />
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <a
                key={pg}
                href={`/customers?page=${pg}${params.search ? `&search=${params.search}` : ""}`}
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
