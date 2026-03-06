import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import Link from "next/link";

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <>
      <Header title="Settings" />
      <div className="p-4">
        <nav className="flex gap-4 border-b mb-4">
          <Link
            href="/settings/users"
            className="pb-2 text-sm font-medium hover:text-primary border-b-2 border-transparent data-[active]:border-primary"
          >
            Users
          </Link>
          <Link
            href="/settings/activity-log"
            className="pb-2 text-sm font-medium hover:text-primary border-b-2 border-transparent data-[active]:border-primary"
          >
            Activity Log
          </Link>
        </nav>
        {children}
      </div>
    </>
  );
}
