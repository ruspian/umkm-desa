import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import KurasiProductClient from "@/components/KurasiProductClient";
import { safeUserSelect } from "@/lib/prisma-select";

export default async function ProductCurationPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/");

  const pendingProducts = await prisma.product.findMany({
    where: { status: "Pending" },
    include: {
      toko: {
        select: { user: { select: safeUserSelect } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return <KurasiProductClient pendingProducts={pendingProducts} />;
}
