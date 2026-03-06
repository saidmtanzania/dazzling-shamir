"use server";

import { createClient } from "@/lib/supabase/server";
import { simCardSchema, assignSimSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";
import { addDays, format } from "date-fns";

export async function createSimCard(formData: FormData) {
  const raw = {
    sim_number: formData.get("sim_number") as string,
    isp_name: formData.get("isp_name") as string,
    package_id: (formData.get("package_id") as string) || undefined,
  };

  const parsed = simCardSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("sim_cards")
    .insert({
      sim_number: parsed.data.sim_number,
      isp_name: parsed.data.isp_name,
      package_id: parsed.data.package_id || null,
      status: "available",
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await logActivity(user!.id, "created", "sim_card", data.id, {
    sim_number: parsed.data.sim_number,
  });

  revalidatePath("/sim-cards");
  return { success: true };
}

export async function assignSimCard(formData: FormData) {
  const raw = {
    sim_card_id: formData.get("sim_card_id") as string,
    customer_id: formData.get("customer_id") as string,
    package_id: formData.get("package_id") as string,
    activation_date: formData.get("activation_date") as string,
  };

  const parsed = assignSimSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get package duration
  const { data: pkg } = await supabase
    .from("packages")
    .select("duration_days")
    .eq("id", parsed.data.package_id)
    .single();

  const durationDays = pkg?.duration_days ?? 30;
  const activationDate = new Date(parsed.data.activation_date);
  const nextBillingDate = format(addDays(activationDate, durationDays), "yyyy-MM-dd");

  const { error } = await supabase
    .from("sim_cards")
    .update({
      customer_id: parsed.data.customer_id,
      package_id: parsed.data.package_id,
      status: "assigned",
      activation_date: parsed.data.activation_date,
      next_billing_date: nextBillingDate,
    })
    .eq("id", parsed.data.sim_card_id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "assigned", "sim_card", parsed.data.sim_card_id, {
    customer_id: parsed.data.customer_id,
    package_id: parsed.data.package_id,
  });

  revalidatePath("/sim-cards");
  revalidatePath("/customers");
  return { success: true };
}

export async function deleteSimCard(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("sim_cards")
    .update({ is_deleted: true })
    .eq("id", id);

  if (error) return { error: error.message };

  await logActivity(user!.id, "deleted", "sim_card", id);

  revalidatePath("/sim-cards");
  return { success: true };
}
