import { createClient } from "@/lib/supabase/server";
import { ITEMS_PER_PAGE } from "@/lib/constants";

export async function getSimSwaps(params: { page?: number }) {
  const supabase = await createClient();
  const page = params.page || 1;
  const offset = (page - 1) * ITEMS_PER_PAGE;
  const limit = offset + ITEMS_PER_PAGE - 1;

  const { data, count, error } = await supabase
    .from("sim_swap_history")
    .select(
      "*, sim_cards(sim_number), old_customer:old_customer_id(full_name), new_customer:new_customer_id(full_name), old_package:old_package_id(name), new_package:new_package_id(name), performed_by_user:performed_by(full_name)",
      { count: "exact" }
    )
    .order("swap_date", { ascending: false })
    .range(offset, limit);

  if (error) throw error;
  return { data: data ?? [], count: count ?? 0 };
}
