import ProductList from "@/components/user/product-list";
import { auth } from "@/lib/auth";
import {
  prefetchAllProducts,
  prefetchCustomerCategories,
  prefetchTopSellingProducts,
} from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const ProductListPage = async () => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const session = await auth();
  const userId = session?.user.id || "";
  const token = session?.user.accessToken || "";

  await prefetchAllProducts(queryClient, 1, 6, "", undefined, userId, token);
  await prefetchCustomerCategories(queryClient);
  await prefetchTopSellingProducts(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <ProductList />
    </HydrationBoundary>
  );
};

export default ProductListPage;
