"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createUserSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";

export async function createUser(formData: FormData) {
  const raw = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
    full_name: formData.get("full_name") as string,
    role: (formData.get("role") as string) || "staff",
  };

  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  const adminClient = createAdminClient();

  // Create auth user
  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
    });

  if (authError) return { error: authError.message };

  // Create profile
  const { error: profileError } = await adminClient.from("users").insert({
    id: authData.user.id,
    email: parsed.data.email,
    full_name: parsed.data.full_name,
    role: parsed.data.role as "admin" | "staff",
  });

  if (profileError) return { error: profileError.message };

  await logActivity(currentUser!.id, "created_user", "user", authData.user.id, {
    email: parsed.data.email,
    role: parsed.data.role,
  });

  revalidatePath("/settings/users");
  return { success: true };
}

export async function updateUserRole(userId: string, role: "admin" | "staff") {
  const supabase = await createClient();
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("users")
    .update({ role })
    .eq("id", userId);

  if (error) return { error: error.message };

  await logActivity(currentUser!.id, "updated_role", "user", userId, { role });

  revalidatePath("/settings/users");
  return { success: true };
}

export async function toggleUserActive(userId: string, isActive: boolean) {
  const supabase = await createClient();
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("users")
    .update({ is_active: isActive })
    .eq("id", userId);

  if (error) return { error: error.message };

  await logActivity(currentUser!.id, isActive ? "activated_user" : "deactivated_user", "user", userId);

  revalidatePath("/settings/users");
  return { success: true };
}
