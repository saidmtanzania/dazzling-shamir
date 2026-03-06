"use server";

import { createClient } from "@/lib/supabase/server";
import { packageSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";

export async function createPackage(formData: FormData) {
  const raw = {
    name: formData.get("name") as string,
    price: formData.get("price") as string,
    duration_days: formData.get("duration_days") as string,
    status: (formData.get("status") as string) || "active",
  };

  const parsed = packageSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("packages")
    .insert(parsed.data)
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity(user!.id, "created", "package", data.id, {
    name: parsed.data.name,
  });

  revalidatePath("/packages");
  return { success: true };
}

export async function updatePackage(id: string, formData: FormData) {
  const raw = {
    name: formData.get("name") as string,
    price: formData.get("price") as string,
    duration_days: formData.get("duration_days") as string,
    status: (formData.get("status") as string) || "active",
  };

  const parsed = packageSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("packages")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "updated", "package", id, {
    name: parsed.data.name,
  });

  revalidatePath("/packages");
  return { success: true };
}

export async function deletePackage(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("packages")
    .update({ is_deleted: true })
    .eq("id", id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "deleted", "package", id);

  revalidatePath("/packages");
  return { success: true };
}
