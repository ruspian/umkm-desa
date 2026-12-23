import KeranjangClient from "@/components/KeranjangClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Terbuka untuk semua orang. Pembeli yang login hanya mendapat isian otomatis.
export default async function KeranjangPage() {
  const session = await auth();

  const account = session?.user
    ? {
        name: session.user.name ?? "",
        whatsapp:
          (
            await prisma.user.findUnique({
              where: { id: session.user.id },
              select: { whatsapp: true },
            })
          )?.whatsapp ?? "",
      }
    : null;

  return <KeranjangClient account={account} />;
}
