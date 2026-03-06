"use client";

import { useActionState } from "react";
import { performSimSwap } from "./actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, ArrowLeftRight } from "lucide-react";
import { useState } from "react";

type Props = {
  assignedSims: {
    id: string;
    sim_number: string;
    isp_name: string;
    customer_id: string | null;
    customers: { full_name: string } | null;
    packages: { id: string; name: string } | null;
  }[];
  customers: { id: string; full_name: string; phone_number: string }[];
  packages: { id: string; name: string; price: number }[];
};

export function SwapForm({ assignedSims, customers, packages }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedSimId, setSelectedSimId] = useState<string>("");

  const selectedSim = assignedSims.find((s) => s.id === selectedSimId);

  const [state, formAction, isPending] = useActionState(
    async (_prev: { error?: string; success?: boolean } | null, formData: FormData) => {
      const result = await performSimSwap(formData);
      if (result.success) setOpen(false);
      return result;
    },
    null
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <ArrowLeftRight className="mr-2 h-4 w-4" />
          New SIM Swap
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Perform SIM Swap</DialogTitle>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {state.error}
            </div>
          )}

          <div className="space-y-2">
            <Label>SIM Card *</Label>
            <Select
              name="sim_card_id"
              required
              onValueChange={setSelectedSimId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select SIM card" />
              </SelectTrigger>
              <SelectContent>
                {assignedSims.map((sim) => (
                  <SelectItem key={sim.id} value={sim.id}>
                    {sim.sim_number} - {sim.customers?.full_name ?? "Unknown"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedSim && (
            <div className="rounded-md bg-muted p-3 text-sm">
              <p>
                Current Customer:{" "}
                <strong>{selectedSim.customers?.full_name ?? "Unknown"}</strong>
              </p>
              {selectedSim.packages && (
                <p>
                  Current Package:{" "}
                  <strong>{selectedSim.packages.name}</strong>
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label>New Customer *</Label>
            <Select name="new_customer_id" required>
              <SelectTrigger>
                <SelectValue placeholder="Select new customer" />
              </SelectTrigger>
              <SelectContent>
                {customers
                  .filter((c) => c.id !== selectedSim?.customer_id)
                  .map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.full_name} ({c.phone_number})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>New Package (optional)</Label>
            <Select name="new_package_id">
              <SelectTrigger>
                <SelectValue placeholder="Keep current package" />
              </SelectTrigger>
              <SelectContent>
                {packages.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              placeholder="Reason for swap..."
              rows={3}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Perform Swap
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
