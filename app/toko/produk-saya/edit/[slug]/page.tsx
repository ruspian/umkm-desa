import EditProductClient from "@/components/EditProductClient";
import { prisma } from "@/lib/prisma";
import { ProductType } from "@/types/product";
import { notFound } from "next/navigation";

const EditProductPage = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug: slug },
    include: {
      variants: { orderBy: { createdAt: "asc" } },
      toko: {
        select: {
          isVerified: true,
        },
      },
    },
  });

  if (!product) {
    return notFound();
  }

  const formatedProduct: ProductType = {
    id: product.id,
    nama: product.name,
    price: product.price,
    stock: product.stock,
    status: product.status,
    images: product.images,
    discount: product.discount,
    category: product.category,
    description: product.description,
    slug: product.slug,
    hasVariants: product.hasVariants,
    variantOption1Name: product.variantOption1Name ?? undefined,
    variantOption2Name: product.variantOption2Name ?? undefined,
    variants: product.variants.map((v) => ({
      id: v.id,
      option1: v.option1 ?? undefined,
      option2: v.option2 ?? undefined,
      price: v.price,
      stock: v.stock,
    })),
  };
  return (
    <EditProductClient
      product={formatedProduct}
      verified={!!product.toko?.isVerified}
    />
  );
};

export default EditProductPage;
