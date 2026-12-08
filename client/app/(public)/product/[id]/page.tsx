import ProductDetail from "@/components/user/product";
import {
  prefetchProductById,
  prefetchRelatedProducts,
} from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

interface Params {
  id: string;
}

interface ProductDetailPageProps {
  params: Promise<Params>;
}
const ProductDetailPage = async ({ params }: ProductDetailPageProps) => {
  const productDetailParams = await params;
  const productId = productDetailParams.id;
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);

  await prefetchProductById(queryClient, productId);
  await prefetchRelatedProducts(queryClient, productId);

  return (
    <HydrationBoundary state={dehydratedState}>
      <ProductDetail productId={productId} />
    </HydrationBoundary>
  );
};

export default ProductDetailPage;
