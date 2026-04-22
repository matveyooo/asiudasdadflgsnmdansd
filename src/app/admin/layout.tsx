import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { AdminSidebar } from "@/components/admin/sidebar";
import { LogoutButton } from "@/components/cabinet/logout-button";
import { Badge } from "@/components/ui/badge";
import { getCurrentSession } from "@/lib/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=%2Fadmin");
  if (session.role !== "ADMIN") redirect("/403");

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 border-b border-bg-line bg-bg/80 backdrop-blur-md">
        <div className="container-pl flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <Badge tone="brand" dot>
              Admin
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <div className="text-sm text-fg">{session.name}</div>
              <div className="text-[11px] uppercase tracking-wider text-fg-dim">
                {session.role}
              </div>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="container-pl grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
        <AdminSidebar />
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
