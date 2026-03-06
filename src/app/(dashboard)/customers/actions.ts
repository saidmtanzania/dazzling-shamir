"use server";

import { createClient } from "@/lib/supabase/server";
import { customerSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";

export async function createCustomer(formData: FormData) {
  const raw = {
    full_name: formData.get("full_name") as string,
    phone_number: formData.get("phone_number") as string,
    email: formData.get("email") as string,
    physical_address: (formData.get("physical_address") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = customerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("customers")
    .insert({ ...parsed.data, created_by: user?.id })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity(user!.id, "created", "customer", data.id, {
    name: parsed.data.full_name,
  });

  revalidatePath("/customers");
  return { success: true, id: data.id };
}

export async function updateCustomer(id: string, formData: FormData) {
  const raw = {
    full_name: formData.get("full_name") as string,
    phone_number: formData.get("phone_number") as string,
    email: formData.get("email") as string,
    physical_address: (formData.get("physical_address") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = customerSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("customers")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "updated", "customer", id, {
    name: parsed.data.full_name,
  });

  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  return { success: true };
}

export async function deleteCustomer(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("customers")
    .update({ is_deleted: true })
    .eq("id", id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "deleted", "customer", id);

  revalidatePath("/customers");
  return { success: true };
}
