import { redirect } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { getCurrentUser } from "@/lib/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "admin") {
    redirect("/account?denied=admin");
  }

  return (
    <div className="flex min-h-screen bg-black">
      <AdminSidebar />
      <main className="flex-1 overflow-auto">
        <div className="border-b border-white/10 px-6 py-4">
          <p className="text-sm text-zinc-400">
            Signed in as <span className="text-white">{user.name}</span>
          </p>
        </div>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
