"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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
import { Button } from "@/components/ui/button";
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useSimpleMutation } from "@/hooks/use-mutation-data";
import { ResetPasswordDto } from "@/types/auth";
import { userService } from "@/services/userService";
import { useSession } from "next-auth/react";

const formSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, { message: "Mật khẩu phải có ít nhất 8 ký tự" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu không khớp",
    path: ["confirmPassword"],
  });

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({
  isOpen,
  onClose,
}: ChangePasswordModalProps) {
  const { data: session } = useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { mutateAsync: resetPassword } = useSimpleMutation<
    ResetPasswordDto,
    void
  >({
    mutationKey: ["reset-password"],
    mutationFn: async (data: ResetPasswordDto) => {
      await userService.resetPassword(data);
    },
    successMessage: "Đặt lại mật khẩu thành công",
    onSuccess: () => {
      setIsSubmitting(false);
      setIsSuccess(true);
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      form.reset();
      setIsSuccess(false);
    }
  }, [isOpen, form]);

  const onSubmit = async () => {
    setIsSubmitting(true);

    // Simulate API call
    resetPassword({
      email: session?.user.email || "",
      newPassword: form.getValues("newPassword"),
      confirmPassword: form.getValues("confirmPassword"),
    });

    // Reset form and close modal after a delay
    setTimeout(() => {
      form.reset();
      setIsSuccess(false);
      onClose();
    }, 2000);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  // Password strength calculation
  const getPasswordStrength = (password: string) => {
    if (!password) return 0;

    let strength = 0;

    // Length check
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;

    // Character variety checks
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    // Cap at 5 for visual representation
    return Math.min(5, strength);
  };

  const getStrengthLabel = (strength: number): string => {
    if (strength === 0) return "Rất yếu";
    if (strength === 1) return "Yếu";
    if (strength === 2) return "Trung bình";
    if (strength === 3) return "Tốt";
    if (strength === 4) return "Mạnh";
    return "Rất mạnh";
  };

  const getStrengthColor = (strength: number): string => {
    if (strength === 0) return "bg-red-500";
    if (strength === 1) return "bg-red-500";
    if (strength === 2) return "bg-yellow-500";
    if (strength === 3) return "bg-yellow-500";
    if (strength === 4) return "bg-green-500";
    return "bg-green-500";
  };

  const newPassword = form.watch("newPassword");
  const passwordStrength = getPasswordStrength(newPassword);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Đổi mật khẩu
          </DialogTitle>
          <DialogDescription>
            <p className="text-sm text-muted-foreground">
              Để bảo mật tài khoản của bạn, hãy sử dụng mật khẩu mạnh và không
              chia sẻ với bất kỳ ai.
            </p>
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="flex flex-col items-center justify-center py-6"
            >
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 15,
                  delay: 0.1,
                }}
                className="rounded-full bg-green-500/10 p-3 mb-4"
              >
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </motion.div>
              <h3 className="text-lg font-semibold mb-2">
                Mật khẩu đã được cập nhật!
              </h3>
              <p className="text-sm text-muted-foreground text-center">
                Mật khẩu của bạn đã được thay đổi thành công.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4 py-4"
                >
                  <FormField
                    control={form.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mật khẩu mới</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              type={showNewPassword ? "text" : "password"}
                              placeholder="Nhập mật khẩu mới"
                              className="pl-10"
                              disabled={isSubmitting}
                              {...field}
                            />
                            <div
                              className="absolute right-1 top-1/2 transform -translate-y-1/2 w-8 p-0 bg-white px-2"
                              onClick={() =>
                                setShowNewPassword(!showNewPassword)
                              }
                            >
                              {showNewPassword ? (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <Eye className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Password Strength Indicator */}
                  {newPassword && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">
                          Độ mạnh mật khẩu:
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            passwordStrength <= 1
                              ? "text-red-500"
                              : passwordStrength <= 3
                              ? "text-yellow-500"
                              : "text-green-500"
                          }`}
                        >
                          {getStrengthLabel(passwordStrength)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden flex">
                        {[...Array(5)].map((_, index) => (
                          <motion.div
                            key={index}
                            className={`h-full ${
                              index < passwordStrength
                                ? getStrengthColor(passwordStrength)
                                : "bg-transparent"
                            } flex-1 mx-0.5 first:ml-0 last:mr-0 rounded-full`}
                            initial={{ scaleX: 0 }}
                            animate={{
                              scaleX: index < passwordStrength ? 1 : 0,
                            }}
                            transition={{ duration: 0.3, delay: index * 0.1 }}
                          />
                        ))}
                      </div>

                      {/* Password Requirements */}
                      <div className="text-xs text-muted-foreground mt-2 space-y-1 bg-muted/30 p-2 rounded-md">
                        <p className="font-medium mb-1">Yêu cầu mật khẩu:</p>
                        <ul className="space-y-1 pl-1">
                          <li
                            className={`flex items-center gap-1 ${
                              newPassword.length >= 8 ? "text-green-500" : ""
                            }`}
                          >
                            <span className="text-xs">
                              {newPassword.length >= 8 ? "✓" : "•"}
                            </span>{" "}
                            Ít nhất 8 ký tự
                          </li>
                          <li
                            className={`flex items-center gap-1 ${
                              /[A-Z]/.test(newPassword) ? "text-green-500" : ""
                            }`}
                          >
                            <span className="text-xs">
                              {/[A-Z]/.test(newPassword) ? "✓" : "•"}
                            </span>{" "}
                            Ít nhất một chữ cái viết hoa
                          </li>
                          <li
                            className={`flex items-center gap-1 ${
                              /[0-9]/.test(newPassword) ? "text-green-500" : ""
                            }`}
                          >
                            <span className="text-xs">
                              {/[0-9]/.test(newPassword) ? "✓" : "•"}
                            </span>{" "}
                            Ít nhất một chữ số
                          </li>
                          <li
                            className={`flex items-center gap-1 ${
                              /[^A-Za-z0-9]/.test(newPassword)
                                ? "text-green-500"
                                : ""
                            }`}
                          >
                            <span className="text-xs">
                              {/[^A-Za-z0-9]/.test(newPassword) ? "✓" : "•"}
                            </span>{" "}
                            Ít nhất một ký tự đặc biệt
                          </li>
                        </ul>
                      </div>
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Xác nhận mật khẩu mới</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              placeholder="Xác nhận mật khẩu mới"
                              className="pl-10"
                              disabled={isSubmitting}
                              {...field}
                            />
                            <div
                              className="absolute right-1 top-1/2 transform -translate-y-1/2 w-8 p-0 bg-white px-2"
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <Eye className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </motion.div>
          )}
        </AnimatePresence>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          {!isSuccess && (
            <Button
              type="submit"
              onClick={form.handleSubmit(onSubmit)}
              disabled={isSubmitting}
              className="relative overflow-hidden bg-[#8D6E63] hover:bg-[#795548] text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Đang cập nhật...
                </>
              ) : (
                <>
                  <motion.span
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 1 }}
                    className="relative z-10"
                  >
                    Cập nhật
                  </motion.span>
                  <motion.div
                    className="absolute inset-0 bg-primary-foreground/10"
                    initial={{ x: "-100%" }}
                    animate={{ x: isSubmitting ? "0%" : "-100%" }}
                    transition={{ duration: 0.5 }}
                  />
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
