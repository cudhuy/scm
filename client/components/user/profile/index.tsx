"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import {
  Award,
  Calendar,
  CheckCircle,
  ChevronRight,
  Clock,
  Edit,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  LockKeyhole,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordModal } from "@/components/user/profile/change-password-modal";
import { signOut, useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { CustomerProfile } from "@/types/customer";
import { customerService } from "@/services/customerService";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import EditProfileModal from "./edit-profile-modal";
import { useRouter } from "next/navigation";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};

interface ProfileProps {
  customerId: string;
}

export default function Profile({ customerId }: ProfileProps) {
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const { data: session } = useSession();
  const token = session?.user.accessToken || "";
  const router = useRouter();

  const { data: user = {} as CustomerProfile } = useQuery<CustomerProfile>({
    queryKey: ["customer-profile", customerId],
    queryFn: () => customerService.getProfileCustomer(customerId, token),
    enabled: !!token && !!customerId,
  });

  useEffect(() => {
    if (!token) {
      router.push("/auth/login");
    }
  }, [token, router]);

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#5D4037] relative overflow-hidden">
      {/* Main Content */}
      <main className="container py-24 max-w-5xl mx-auto px-4 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-8 md:grid-cols-3"
        >
          {/* Profile Sidebar */}
          <motion.div
            variants={itemVariants}
            className="md:col-span-1 space-y-6"
          >
            {/* Profile Card */}
            <Card className="bg-white/80 backdrop-blur-md border-[#D7CCC8] overflow-hidden">
              <CardHeader className="bg-[#EFEBE9] border-b border-[#D7CCC8] pb-6">
                <div className="flex flex-col items-center">
                  <div className="relative w-24 h-24 mb-3">
                    <Image
                      src={user.avatar || "https://github.com/shadcn.png"}
                      alt={user.fullName}
                      fill
                      className="rounded-full object-cover border-2 border-[#8D6E63]"
                    />
                    {user.isVerified && (
                      <div className="absolute bottom-0 right-0 bg-[#8D6E63] rounded-full p-1 border-2 border-white">
                        <CheckCircle className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-[#5D4037]">
                    {user.fullName}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                      <span className="capitalize">{user.status}</span>
                    </Badge>
                    {user.rankName && (
                      <Badge className="bg-[#8D6E63] text-white hover:bg-[#8D6E63] border-0 flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        <span>{user.rankName}</span>
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[#D7CCC8]">
                  <Button
                    variant="ghost"
                    className="w-full justify-start rounded-none h-auto py-4 px-6 text-[#5D4037]"
                    onClick={() => setIsChangePasswordModalOpen(true)}
                  >
                    <LockKeyhole className="h-4 w-4 mr-3 text-[#8D6E63]" />
                    Đổi mật khẩu
                    <ChevronRight className="h-4 w-4 ml-auto" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start rounded-none h-auto py-4 px-6 text-[#5D4037]"
                    onClick={() => {
                      sessionStorage.removeItem("cart-online");
                      signOut({ callbackUrl: "/" });
                    }}
                  >
                    <LogOut className="h-4 w-4 mr-3 text-[#8D6E63]" />
                    Đăng xuất
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content */}
          <motion.div
            variants={itemVariants}
            className="md:col-span-2 space-y-6"
          >
            {/* Order Statistics */}
            <Card className="bg-white/80 backdrop-blur-md border-[#D7CCC8]">
              <CardHeader>
                <CardTitle className="text-xl text-[#5D4037]">
                  Thống kê đơn hàng
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-[#EFEBE9] rounded-xl p-4 text-center">
                    <ShoppingBag className="h-6 w-6 text-[#8D6E63] mx-auto mb-2" />
                    <p className="text-2xl font-bold text-[#5D4037]">
                      {user.totalOrders}
                    </p>
                    <p className="text-sm text-[#8D6E63]">Tổng đơn hàng</p>
                  </div>
                  <div className="bg-[#EFEBE9] rounded-xl p-4 text-center">
                    <Clock className="h-6 w-6 text-[#8D6E63] mx-auto mb-2" />
                    <p className="text-2xl font-bold text-[#5D4037]">
                      {user.pendingOrders}
                    </p>
                    <p className="text-sm text-[#8D6E63]">Chờ xử lý</p>
                  </div>
                  <div className="bg-[#EFEBE9] rounded-xl p-4 text-center">
                    <CheckCircle className="h-6 w-6 text-[#8D6E63] mx-auto mb-2" />
                    <p className="text-2xl font-bold text-[#5D4037]">
                      {user.completedOrders}
                    </p>
                    <p className="text-sm text-[#8D6E63]">Hoàn thành</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Actions */}
            <Card className="bg-white/80 backdrop-blur-md border-[#D7CCC8]">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-[#5D4037]">
                  Tài khoản
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-[#8D6E63] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-[#8D6E63]">Email</p>
                      <p className="text-[#5D4037]">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-[#8D6E63] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-[#8D6E63]">Số điện thoại</p>
                      <p className="text-[#5D4037]">
                        {user.phone || "Chưa cung cấp"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-[#8D6E63] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-[#8D6E63]">Ngày sinh</p>
                      <p className="text-[#5D4037]">
                        {user.dob
                          ? format(user.dob, "dd/MM/yyyy")
                          : "Chưa cung cấp"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[#8D6E63] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm text-[#8D6E63]">Địa chỉ</p>
                      <p className="text-[#5D4037]">
                        {user.address || "Chưa cung cấp"}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator className="my-6 bg-[#D7CCC8]" />

                <Button
                  className="w-full bg-[#8D6E63] hover:bg-[#795548] text-white flex items-center gap-2"
                  onClick={() => setShowEditProfile(true)}
                >
                  <Edit className="h-4 w-4" />
                  Chỉnh sửa hồ sơ
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </main>

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />

      <EditProfileModal
        showEditProfile={showEditProfile}
        setShowEditProfile={setShowEditProfile}
        profile={user}
      />
    </div>
  );
}
