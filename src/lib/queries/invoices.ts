import { createClient } from "@/lib/supabase/server";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getInvoices(params: {
  search?: string;
  status?: string;
  page?: number;
  from?: string;
  to?: string;
}) {
  const supabase = await createClient();
  const page = params.page || 1;
  const offset = (page - 1) * ITEMS_PER_PAGE;
  const limit = offset + ITEMS_PER_PAGE - 1;

  let query = supabase
    .from("invoices")
    .select(
      "*, customers(id, full_name, email), sim_cards(sim_number), packages(name)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, limit);

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.search) {
    query = query.or(
      `invoice_number.ilike.%${params.search}%,customers.full_name.ilike.%${params.search}%`
    );
  }

  if (params.from) {
    query = query.gte("billing_date", params.from);
  }

  if (params.to) {
    query = query.lte("billing_date", params.to);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return { data: data ?? [], count: count ?? 0 };
}

export async function getInvoice(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("invoices")
    .select(
      "*, customers(id, full_name, email, phone_number, physical_address), sim_cards(sim_number, isp_name), packages(name, price, duration_days), payments(*, users:recorded_by(full_name)), email_logs(*)"
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}
