import DetailProductClient from "@/components/DetailProductClient";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { isTokoActive } from "@/lib/toko-status";

const DetailProduct = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const session = await auth();

  const { slug } = await params;

  const user = session?.user ?? null;

  const product = await prisma.product.findUnique({
    where: { slug: slug },
    include: {
      toko: {
        select: {
          id: true,
          logo: true,
          namaToko: true,
          isVerified: true,
          activeUntil: true,
          alamat: true,
          noWhatsapp: true,
          slug: true,
          userId: true,
        },
      },
    },
  });

  if (!product) {
    return notFound();
  }

  // Produk yang belum disetujui (atau milik toko yang belum/tidak lagi
  // terverifikasi) hanya boleh dilihat pemilik dan admin.
  const canPreview =
    user?.role === "ADMIN" || product.toko.userId === user?.id;

  if (!canPreview && (product.status !== "Approved" || !isTokoActive(product.toko))) {
    return notFound();
  }

  // userId pemilik tidak perlu dikirim ke browser
  const publicToko = { ...product.toko };
  delete (publicToko as { userId?: string }).userId;
  delete (publicToko as { activeUntil?: Date | null }).activeUntil;

  return (
    <DetailProductClient
      product={{ ...product, toko: publicToko }}
      user={user}
    />
  );
};

export default DetailProduct;
