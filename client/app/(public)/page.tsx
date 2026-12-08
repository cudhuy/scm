import Home from "@/components/user/home";
import {
  prefetchBanners,
  prefetchCustomerCategories,
  prefetchNewProducts,
  prefetchProductsByCategory,
  prefetchTopSellingProducts,
} from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const HomePage = async () => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);

  await prefetchProductsByCategory(
    queryClient,
    "39ce2709-ac46-40d9-af81-a4ca4c762680"
  );
  await prefetchProductsByCategory(
    queryClient,
    "3b8db21d-d601-47b9-92c1-06474ea5d6a1"
  );
  await prefetchCustomerCategories(queryClient);
  await prefetchTopSellingProducts(queryClient);
  await prefetchNewProducts(queryClient);
  await prefetchBanners(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <Home />
    </HydrationBoundary>
  );
};

export default HomePage;
