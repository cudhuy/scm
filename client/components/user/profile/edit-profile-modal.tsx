import {
  ImageUploadField,
  ProfileFormData,
} from "@/components/admin/profile/image-upload-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSimpleMutation } from "@/hooks/use-mutation-data";
import { formatDateLocale } from "@/lib/utils";
import { profileAdminSchema } from "@/schema";
import { profileAdminService, UpdateProfileDetail } from "@/services/profileAdminService";
import { CustomerProfile } from "@/types/customer";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";

interface EditProfileModalProps {
  showEditProfile: boolean;
  setShowEditProfile: (show: boolean) => void;
  profile: CustomerProfile;
}

const EditProfileModal = ({
  profile,
  showEditProfile,
  setShowEditProfile,
}: EditProfileModalProps) => {
  const { data: session, update } = useSession();
  const token = session?.user.accessToken;

  const { mutateAsync: updateProfile, isPending } = useSimpleMutation<
    FormData,
    UpdateProfileDetail
  >({
    mutationKey: ["update-profile"],
    mutationFn: (profile) => profileAdminService.updateProfile(profile, token),
    queryKey: ["customer-profile"],
    successMessage: "Thông tin cá nhân đã được cập nhật",
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileAdminSchema),
    defaultValues: {
      fullName: profile.fullName || "",
      email: profile.email || "",
      phone: profile.phone || "",
      dob: profile.dob
        ? new Date(profile.dob).toISOString().split("T")[0]
        : undefined,
      address: profile.address || "",
      image: undefined,
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    const formData = new FormData();
    formData.append("UserId", profile.id);
    formData.append("FullName", data.fullName);
    formData.append("Phone", data.phone || "");
    formData.append("Address", data.address || "");
    if (data.dob) formData.append("Dob", new Date(data.dob).toISOString());
    if (data.image) formData.append("Image", data.image);

    const hasChanges = Object.keys(data).some(
      (key) =>
        key !== "email" &&
        data[key as keyof ProfileFormData] !==
          (key === "dob" && profile[key]
            ? formatDateLocale(profile[key].toString())
            : profile[key as keyof CustomerProfile] ?? "")
    );

    if (hasChanges || data.image) {
      await updateProfile(formData);

      update({
        user: {
          name: data.fullName,
          email: profile.email,
          avatar: data.image,
        },
      });
    }
    setShowEditProfile(false);
  };

  useEffect(() => {
    if (profile) {
      form.reset({
        fullName: profile.fullName || "",
        email: profile.email || "",
        phone: profile.phone || "",
        dob: profile.dob
          ? new Date(profile.dob).toISOString().split("T")[0]
          : undefined,
        address: profile.address || "",
        image: undefined,
      });
    }
  }, [profile, form]);

  return (
    <Dialog open={showEditProfile} onOpenChange={setShowEditProfile}>
      <DialogContent className="bg-white rounded-3xl border-[#D7CCC8] sm:max-w-[500px]">
        <DialogHeader className="mx-1">
          <DialogTitle className="text-xl font-bold text-[#5D4037]">
            Chỉnh sửa hồ sơ
          </DialogTitle>
          <DialogDescription className="text-[#8D6E63]">
            Cập nhật thông tin cá nhân của bạn bên dưới.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 h-full"
          >
            <ScrollArea className="max-h-[300px_!important] pr-3 overflow-y-auto md:max-h-none">
              <div className="text-[#5D4037] mx-1">
                <ImageUploadField form={form} imageUrl={profile.avatar} />
              </div>
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem className="mx-1">
                    <FormLabel className="text-[#5D4037]">Họ và tên</FormLabel>
                    <FormControl>
                      <Input
                        className="border-[#D7CCC8] focus:border-[#8D6E63] focus:ring-[#8D6E63]"
                        {...field}
                        disabled={isPending}
                        required
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="mx-1">
                    <FormLabel className="text-[#5D4037]">Email</FormLabel>
                    <FormControl>
                      <Input
                        className="border-[#D7CCC8] focus:border-[#8D6E63] focus:ring-[#8D6E63]"
                        {...field}
                        disabled
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem className="mx-1">
                    <FormLabel className="text-[#5D4037]">
                      Số điện thoại
                    </FormLabel>
                    <FormControl>
                      <Input
                        className="border-[#D7CCC8] focus:border-[#8D6E63] focus:ring-[#8D6E63]"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dob"
                render={({ field }) => (
                  <FormItem className="mx-1">
                    <FormLabel className="text-[#5D4037]">Ngày sinh</FormLabel>
                    <FormControl>
                      <Input
                        className="border-[#D7CCC8] focus:border-[#8D6E63] focus:ring-[#8D6E63]"
                        type="date"
                        {...field}
                        value={field.value || ""}
                        onChange={(e) => field.onChange(e.target.value)}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="mx-1">
                    <FormLabel className="text-[#5D4037]">Địa chỉ</FormLabel>
                    <FormControl>
                      <Input
                        className="border-[#D7CCC8] focus:border-[#8D6E63] focus:ring-[#8D6E63]"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </ScrollArea>
            <DialogFooter className="mt-6 gap-2">
              <Button
                type="button"
                variant="outline"
                className="border-[#D7CCC8] text-[#5D4037] hover:bg-[#EFEBE9]"
                onClick={() => setShowEditProfile(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                className="bg-[#8D6E63] hover:bg-[#795548] text-white"
                disabled={isPending}
              >
                {isPending ? "Đang cập nhật..." : "Câp nhật"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProfileModal;
