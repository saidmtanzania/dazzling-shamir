export const PAYMENT_METHODS = [
  "Cash",
  "Bank Transfer",
  "Mobile Money",
  "Cheque",
] as const;

export const SIM_STATUSES = [
  "available",
  "assigned",
  "active",
  "overdue",
  "swapped",
] as const;

export const INVOICE_STATUSES = ["pending", "paid", "overdue"] as const;

export const PACKAGE_STATUSES = ["active", "inactive"] as const;

export const USER_ROLES = ["admin", "staff"] as const;

export const DEFAULT_BILLING_CYCLE_DAYS = 30;

export const ITEMS_PER_PAGE = 20;

export const CURRENCY = "TZS";

export const CURRENCY_LOCALE = "en-TZ";
