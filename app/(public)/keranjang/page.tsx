import KeranjangClient from "@/components/KeranjangClient";
import { auth } from "@/lib/auth";

export default async function KeranjangPage() {
  const session = await auth();

  return <KeranjangClient isLoggedIn={!!session?.user} />;
}
