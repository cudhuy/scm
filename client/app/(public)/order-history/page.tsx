import OrderHistory from "@/components/user/order-history";
import { auth } from "@/lib/auth";
// import { auth } from '@/lib/auth';
import { prefetchCustomerOrders } from "@/react-query/prefetch";
import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from "@tanstack/react-query";
import React from "react";

export default async function OrderHistoryPage() {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const session = await auth();
  const customerId = session?.user.id || "";
  const token = session?.user.accessToken || "";
  // const customerId = "18839de9-d82e-4fca-9519-14af7e1025eb";
  await prefetchCustomerOrders(queryClient, customerId, 1, 10, "", undefined, '', token);

  return (
    <HydrationBoundary state={dehydratedState}>
      <OrderHistory customerId={customerId} />
    </HydrationBoundary>
  );
}
