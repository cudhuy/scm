import ProductListBycategory from "@/components/user/product-list/product-list-by-category";
import {
  prefetchCustomerCategories,
  prefetchProductsByCategory,
} from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

interface Params {
  categoryId: string;
}

interface ProductListByCategoryPageProps {
  params: Promise<Params>;
}

const ProductListByCategoryPage = async ({
  params,
}: ProductListByCategoryPageProps) => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const categoryParams = await params;

  await prefetchProductsByCategory(queryClient, categoryParams.categoryId);
  await prefetchCustomerCategories(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <ProductListBycategory categoryId={categoryParams.categoryId} />
    </HydrationBoundary>
  );
};

export default ProductListByCategoryPage;
