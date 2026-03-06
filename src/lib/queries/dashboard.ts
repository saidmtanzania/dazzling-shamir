import { createClient } from "@/lib/supabase/server";
import type { DashboardStats } from "@/lib/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [
    activeCustomers,
    activeSims,
    availableSims,
    invoicesDueToday,
    invoicesDueTomorrow,
    overdueInvoices,
    simsAssignedThisMonth,
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("*", { count: "exact", head: true })
      .eq("is_deleted", false),
    supabase
      .from("sim_cards")
      .select("*", { count: "exact", head: true })
      .eq("is_deleted", false)
      .in("status", ["active", "assigned"]),
    supabase
      .from("sim_cards")
      .select("*", { count: "exact", head: true })
      .eq("is_deleted", false)
      .eq("status", "available"),
    supabase
      .from("invoices")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending")
      .eq("due_date", new Date().toISOString().split("T")[0]),
    supabase
      .from("invoices")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending")
      .eq(
        "due_date",
        new Date(Date.now() + 86400000).toISOString().split("T")[0]
      ),
    supabase
      .from("invoices")
      .select("*", { count: "exact", head: true })
      .eq("status", "overdue"),
    supabase
      .from("sim_cards")
      .select("*", { count: "exact", head: true })
      .eq("is_deleted", false)
      .neq("status", "available")
      .gte(
        "activation_date",
        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          .toISOString()
          .split("T")[0]
      ),
  ]);

  return {
    activeCustomers: activeCustomers.count ?? 0,
    activeSims: activeSims.count ?? 0,
    availableSims: availableSims.count ?? 0,
    invoicesDueToday: invoicesDueToday.count ?? 0,
    invoicesDueTomorrow: invoicesDueTomorrow.count ?? 0,
    overdueInvoices: overdueInvoices.count ?? 0,
    simsAssignedThisMonth: simsAssignedThisMonth.count ?? 0,
  };
}

export async function getRecentCustomers(limit = 5) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("id, full_name, email, phone_number, created_at")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getRecentPayments(limit = 5) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select(
      "id, amount, payment_date, payment_method, created_at, invoices(invoice_number, customers(full_name))"
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getOverdueInvoices(limit = 10) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, amount, due_date, customers(full_name, email)")
    .eq("status", "overdue")
    .order("due_date", { ascending: true })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}
