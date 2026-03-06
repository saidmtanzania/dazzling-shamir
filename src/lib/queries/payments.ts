import { createClient } from "@/lib/supabase/server";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getPayments(params: {
  page?: number;
  method?: string;
  from?: string;
  to?: string;
}) {
  const supabase = await createClient();
  const page = params.page || 1;
  const offset = (page - 1) * ITEMS_PER_PAGE;
  const limit = offset + ITEMS_PER_PAGE - 1;

  let query = supabase
    .from("payments")
    .select(
      "*, invoices(invoice_number, customers(full_name)), users:recorded_by(full_name)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, limit);

  if (params.method) {
    query = query.eq("payment_method", params.method);
  }

  if (params.from) {
    query = query.gte("payment_date", params.from);
  }

  if (params.to) {
    query = query.lte("payment_date", params.to);
  }

  const { data, count, error } = await query;
  if (error) throw error;
  return { data: data ?? [], count: count ?? 0 };
}
