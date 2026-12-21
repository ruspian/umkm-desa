import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SettingUserClient from "@/components/SettingUserClient";
import { safeUserSelect } from "@/lib/prisma-select";

export default async function UserSettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: safeUserSelect,
  });

  if (!user) {
    redirect("/login");
  }

  return <SettingUserClient user={user} />;
}
