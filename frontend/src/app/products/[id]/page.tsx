import { ProductDetail } from "@/components/product/product-detail";

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  const { id } = await params;
  const { from } = await searchParams;
  const rawReturnTo = Array.isArray(from) ? from[0] : from;
  const returnToPath = rawReturnTo?.startsWith("/") ? rawReturnTo : "/";

  return <ProductDetail productId={id} returnToPath={returnToPath} />;
}
