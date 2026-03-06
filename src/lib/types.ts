import type { Tables } from "@/lib/supabase/database.types";

// Base table types
export type UserProfile = Tables<"users">;
export type Customer = Tables<"customers">;
export type SIMCard = Tables<"sim_cards">;
export type Package = Tables<"packages">;
export type Invoice = Tables<"invoices">;
export type Payment = Tables<"payments">;
export type SimSwapHistory = Tables<"sim_swap_history">;
export type EmailLog = Tables<"email_logs">;
export type AdminActivityLog = Tables<"admin_activity_log">;

// Join types for queries with related data
export type SIMCardWithDetails = SIMCard & {
  customers: Customer | null;
  packages: Package | null;
};

export type InvoiceWithDetails = Invoice & {
  customers: Customer;
  sim_cards: SIMCard;
  packages: Package;
};

export type InvoiceWithAll = InvoiceWithDetails & {
  payments: Payment[];
  email_logs: EmailLog[];
};

export type PaymentWithDetails = Payment & {
  invoices: InvoiceWithDetails;
  users: UserProfile;
};

export type SimSwapWithDetails = SimSwapHistory & {
  sim_cards: SIMCard;
  old_customer: Customer;
  new_customer: Customer;
  old_package: Package | null;
  new_package: Package | null;
  performed_by_user: UserProfile;
};

export type CustomerWithSIM = Customer & {
  sim_cards: SIMCard[];
};

// Dashboard stat types
export type DashboardStats = {
  activeCustomers: number;
  activeSims: number;
  availableSims: number;
  invoicesDueToday: number;
  invoicesDueTomorrow: number;
  overdueInvoices: number;
  simsAssignedThisMonth: number;
};

// Search params type
export type SearchParams = {
  search?: string;
  status?: string;
  page?: string;
  from?: string;
  to?: string;
};
