"use server";

import { createClient } from "@/lib/supabase/server";
import { simSwapSchema } from "@/lib/validations";
import { logActivity } from "@/lib/activity-logger";
import { revalidatePath } from "next/cache";

export async function performSimSwap(formData: FormData) {
  const raw = {
    sim_card_id: formData.get("sim_card_id") as string,
    new_customer_id: formData.get("new_customer_id") as string,
    new_package_id: (formData.get("new_package_id") as string) || undefined,
    notes: (formData.get("notes") as string) || undefined,
  };

  const parsed = simSwapSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Validation failed. Please check your inputs." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get current SIM details
  const { data: sim } = await supabase
    .from("sim_cards")
    .select("customer_id, package_id")
    .eq("id", parsed.data.sim_card_id)
    .single();

  if (!sim || !sim.customer_id) {
    return { error: "SIM card is not currently assigned to a customer" };
  }

  // Record swap history
  const { error: swapError } = await supabase
    .from("sim_swap_history")
    .insert({
      sim_card_id: parsed.data.sim_card_id,
      old_customer_id: sim.customer_id,
      new_customer_id: parsed.data.new_customer_id,
      old_package_id: sim.package_id,
      new_package_id: parsed.data.new_package_id || null,
      performed_by: user!.id,
      notes: parsed.data.notes || null,
    });

  if (swapError) return { error: swapError.message };

  // Update SIM: assign to new customer
  const { error: updateError } = await supabase
    .from("sim_cards")
    .update({
      customer_id: parsed.data.new_customer_id,
      package_id: parsed.data.new_package_id || sim.package_id,
      status: "assigned",
    })
    .eq("id", parsed.data.sim_card_id);

  if (updateError) return { error: updateError.message };

  await logActivity(user!.id, "performed_swap", "sim_card", parsed.data.sim_card_id, {
    old_customer_id: sim.customer_id,
    new_customer_id: parsed.data.new_customer_id,
  });

  revalidatePath("/sim-swaps");
  revalidatePath("/sim-cards");
  revalidatePath("/customers");
  return { success: true };
}
