import { createClient } from "@/lib/supabase/server";

export async function getPackages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getActivePackages() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("packages")
    .select("id, name, price, duration_days")
    .eq("is_deleted", false)
    .eq("status", "active")
    .order("name");
  if (error) throw error;
  return data ?? [];
}
