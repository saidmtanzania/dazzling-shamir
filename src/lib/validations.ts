import { z } from "zod/v4";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const customerSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  phone_number: z.string().min(5, "Phone number is required"),
  email: z.email("Please enter a valid email address"),
  physical_address: z.string().optional(),
  notes: z.string().optional(),
});

export const packageSchema = z.object({
  name: z.string().min(2, "Package name is required"),
  price: z.coerce.number().positive("Price must be positive"),
  duration_days: z.coerce.number().int().positive().default(30),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const simCardSchema = z.object({
  sim_number: z.string().min(5, "SIM number is required"),
  isp_name: z.string().min(2, "ISP name is required"),
  package_id: z.string().uuid().optional(),
});

export const assignSimSchema = z.object({
  sim_card_id: z.string().uuid("Please select a SIM card"),
  customer_id: z.string().uuid("Please select a customer"),
  package_id: z.string().uuid("Please select a package"),
  activation_date: z.string().min(1, "Activation date is required"),
});

export const paymentSchema = z.object({
  invoice_id: z.string().uuid(),
  payment_date: z.string().min(1, "Payment date is required"),
  payment_method: z.string().min(1, "Payment method is required"),
  transaction_reference: z.string().optional(),
  amount: z.coerce.number().positive("Amount must be positive"),
});

export const simSwapSchema = z.object({
  sim_card_id: z.string().uuid("Please select a SIM card"),
  new_customer_id: z.string().uuid("Please select the new customer"),
  new_package_id: z.string().uuid().optional(),
  notes: z.string().optional(),
});

export const createUserSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  role: z.enum(["admin", "staff"]).default("staff"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type CustomerFormData = z.infer<typeof customerSchema>;
export type PackageFormData = z.infer<typeof packageSchema>;
export type SimCardFormData = z.infer<typeof simCardSchema>;
export type AssignSimFormData = z.infer<typeof assignSimSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
export type SimSwapFormData = z.infer<typeof simSwapSchema>;
export type CreateUserFormData = z.infer<typeof createUserSchema>;
