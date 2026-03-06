"use client";

import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Eye, Pencil, Trash2 } from "lucide-react";
import { CustomerForm } from "./customer-form";
import { deleteCustomer } from "./actions";
import { useUser } from "@/components/user-provider";
import { getSimStatusVariant } from "@/lib/utils";
import { toast } from "sonner";

type CustomerRow = {
  id: string;
  full_name: string;
  phone_number: string;
  email: string;
  created_at: string;
  physical_address: string | null;
  notes: string | null;
  is_deleted: boolean;
  updated_at: string;
  created_by: string | null;
  sim_cards: { id: string; sim_number: string; status: string }[];
};

export function CustomerTable({ customers }: { customers: CustomerRow[] }) {
  const { isAdmin } = useUser();

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    const result = await deleteCustomer(id);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Customer deleted");
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>SIM Status</TableHead>
          <TableHead className="w-[50px]" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No customers found
            </TableCell>
          </TableRow>
        ) : (
          customers.map((customer) => (
            <TableRow key={customer.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/customers/${customer.id}`}
                  className="hover:underline"
                >
                  {customer.full_name}
                </Link>
              </TableCell>
              <TableCell>{customer.phone_number}</TableCell>
              <TableCell>{customer.email}</TableCell>
              <TableCell>
                {customer.sim_cards.length > 0 ? (
                  customer.sim_cards.map((sim) => (
                    <Badge
                      key={sim.id}
                      variant={getSimStatusVariant(sim.status)}
                      className="mr-1 capitalize"
                    >
                      {sim.status}
                    </Badge>
                  ))
                ) : (
                  <span className="text-muted-foreground text-sm">No SIM</span>
                )}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/customers/${customer.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuItem asChild>
                          <CustomerForm
                            customer={customer}
                            trigger={
                              <button className="flex w-full items-center px-2 py-1.5 text-sm">
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </button>
                            }
                          />
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() =>
                            handleDelete(customer.id, customer.full_name)
                          }
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
