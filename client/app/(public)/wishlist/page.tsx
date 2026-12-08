import Wishlist from "@/components/user/wishlist";
import { auth } from "@/lib/auth";
import { prefetchWishlist } from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const WishlistPage = async () => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const session = await auth();
  const userId = session?.user.id || "";
  const token = session?.user.accessToken || "";
  // const userId ="08dd61e5-437c-4d43-8af4-cd1aed9882d4";

  await prefetchWishlist(queryClient, userId, 1, 6, "", token);

  return (
    <HydrationBoundary state={dehydratedState}>
      <Wishlist />
    </HydrationBoundary>
  );
};

export default WishlistPage;
