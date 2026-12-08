import Cart from "@/components/user/cart";
import { auth } from "@/lib/auth";
import { prefetchCustomerVouchers } from "@/react-query/prefetch";
import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";
import React from "react";

const CartPage = async () => {
  const session = await auth();
  const userId = session?.user.id || "";
  const token = session?.user.accessToken || "";

  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);

  await prefetchCustomerVouchers(queryClient, userId, token);

  return (
    <HydrationBoundary state={dehydratedState}>
      <Cart />
    </HydrationBoundary>
  );
};

export default CartPage;
