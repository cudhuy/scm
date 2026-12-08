import Profile from "@/components/user/profile";
import { auth } from "@/lib/auth";
import { prefetchCustomerProfile } from "@/react-query/prefetch";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import React from "react";

const ProfilePage = async () => {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  const session = await auth();
  const token = session?.user.accessToken || "";
  const customerId = session?.user.id || "";

  await prefetchCustomerProfile(queryClient, customerId, token);
  return (
    <HydrationBoundary state={dehydratedState}>
      <Profile customerId={customerId} />
    </HydrationBoundary>
  );
};

export default ProfilePage;
