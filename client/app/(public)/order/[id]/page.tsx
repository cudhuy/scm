import OrderDetail from "@/components/user/order-online";
import { auth } from "@/lib/auth";
import { prefetchOrderById } from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

interface Params {
  id: string;
}

interface OrderDetailPageProps {
  params: Promise<Params>;
}

const OrderDetailPage = async ({ params }: OrderDetailPageProps) => {
  const session = await auth();
  const token = session?.user.accessToken || "";
  const orderDetailParams = await params;
  const orderId = orderDetailParams.id;
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);

  await prefetchOrderById(queryClient, orderId, token);

  return (
    <HydrationBoundary state={dehydratedState}>
      <OrderDetail orderId={orderId} />
    </HydrationBoundary>
  );
};

export default OrderDetailPage;
