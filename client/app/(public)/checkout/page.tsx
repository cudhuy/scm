import Checkout from "@/components/user/checkout";
import { prefetchBranchesForCustomer } from "@/react-query/prefetch";
import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from "@tanstack/react-query";
import React from "react";

const CheckoutPage = async () => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);

  await prefetchBranchesForCustomer(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <Checkout />
    </HydrationBoundary>
  );
};

export default CheckoutPage;
