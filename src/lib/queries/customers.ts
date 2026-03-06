import { createClient } from "@/lib/supabase/server";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getCustomers(params: {
  search?: string;
  status?: string;
  page?: number;
}) {
  const supabase = await createClient();
  const page = params.page || 1;
  const from = (page - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  let query = supabase
    .from("customers")
    .select("*, sim_cards(id, sim_number, status)", { count: "exact" })
    .eq("is_deleted", false)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (params.search) {
    query = query.or(
      `full_name.ilike.%${params.search}%,phone_number.ilike.%${params.search}%,email.ilike.%${params.search}%`
    );
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return { data: data ?? [], count: count ?? 0 };
}

export async function getCustomer(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("customers")
    .select(
      "*, sim_cards(*, packages(*)), invoices(*, packages(name))"
    )
    .eq("id", id)
    .eq("is_deleted", false)
    .single();

  if (error) throw error;
  return data;
}

export async function getCustomersList() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("id, full_name, phone_number, email")
    .eq("is_deleted", false)
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}
