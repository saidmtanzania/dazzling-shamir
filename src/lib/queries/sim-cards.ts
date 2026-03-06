import { createClient } from "@/lib/supabase/server";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getSimCards(params: {
  search?: string;
  status?: string;
  page?: number;
}) {
  const supabase = await createClient();
  const page = params.page || 1;
  const from = (page - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;

  let query = supabase
    .from("sim_cards")
    .select("*, customers(id, full_name, phone_number), packages(id, name, price)", {
      count: "exact",
    })
    .eq("is_deleted", false)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (params.search) {
    query = query.ilike("sim_number", `%${params.search}%`);
  }

  if (params.status) {
    query = query.eq("status", params.status);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return { data: data ?? [], count: count ?? 0 };
}

export async function getAvailableSimCards() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sim_cards")
    .select("id, sim_number, isp_name")
    .eq("is_deleted", false)
    .eq("status", "available")
    .order("sim_number");
  if (error) throw error;
  return data ?? [];
}

export async function getAssignedSimCards() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sim_cards")
    .select("id, sim_number, isp_name, customer_id, customers(full_name), packages(id, name)")
    .eq("is_deleted", false)
    .in("status", ["assigned", "active", "overdue"])
    .order("sim_number");
  if (error) throw error;
  return data ?? [];
}
