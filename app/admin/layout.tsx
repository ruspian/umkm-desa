import Sidebar from "@/components/Sidebar";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // role dibaca dari database lewat auth(), jadi admin yang sudah diturunkan
  // rolenya langsung kehilangan akses.
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/403");

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-black">
      <Sidebar />

      <main className="flex-1 ml-0 lg:ml-64 w-full transition-all duration-300">
        <div className="p-6 md:p-10 pt-28 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
