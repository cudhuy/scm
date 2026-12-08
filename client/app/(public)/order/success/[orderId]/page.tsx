import OrderSuccessByCash from "@/components/user/order-offline/order-success-cash";
import OrderSuccess from "@/components/user/order-online/order-success";
import { auth } from "@/lib/auth";
import {
  prefetchGenerateQRCode,
  prefetchOrderById,
} from "@/react-query/prefetch";
import {
  QueryClient,
  dehydrate,
  HydrationBoundary,
} from "@tanstack/react-query";

interface Params {
  orderId: string;
}

interface SearchParams {
  method: string;
}

interface OrderSuccessPageProps {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}

export default async function OrderSuccessPage({
  params,
  searchParams,
}: OrderSuccessPageProps) {
  const orderSuccessParams = await params;
  const searchParamsData = await searchParams;
  const orderId = orderSuccessParams.orderId;
  const method = searchParamsData.method;
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const session = await auth();

  await prefetchGenerateQRCode(
    queryClient,
    orderId,
    session?.user.accessToken || ""
  );
  await prefetchOrderById(queryClient, orderId);

  return (
    <HydrationBoundary state={dehydratedState}>
      {method === "cash" ? (
        <OrderSuccessByCash orderId={orderId} />
      ) : (
        <OrderSuccess orderId={orderId} />
      )}
    </HydrationBoundary>
  );
}
