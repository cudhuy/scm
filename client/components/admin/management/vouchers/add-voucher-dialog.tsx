'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, PlusCircle } from 'lucide-react';
import { format, isBefore, startOfToday } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { CreateNewVoucherDto } from '@/types/voucher';
import { MembershipRank } from '@/types/membership-rank';
import { voucherSchema } from '@/schema';
import { NumericFormat } from 'react-number-format';
import Loader from '@/components/global/loader';

interface AddVoucherDialogProps {
  onCreate: (voucher: CreateNewVoucherDto) => void;
  ranks: MembershipRank[];
  isCreatePending?: boolean;
}

export function AddVoucherDialog({
  onCreate,
  ranks,
  isCreatePending = false,
}: AddVoucherDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof voucherSchema>>({
    resolver: zodResolver(voucherSchema),
    defaultValues: {
      code: '',
      description: '',
      discountType: '1',
      discountValue: '',
      noOfVoucher: '',
      minOrder: '',
      startDate: new Date(),
      expireDate: undefined,
      membershipRankIds: [],
    },
  });

  useEffect(() => {
    if (!isCreatePending) {
      setOpen(false);
    }
  }, [isCreatePending]);

  const onSubmit = (data: z.infer<typeof voucherSchema>) => {
    const newVoucher: CreateNewVoucherDto = {
      ...data,
      discountValue: parseFloat(data.discountValue.replace(/,/g, '')),
      noOfVoucher: Number(data.noOfVoucher),
      minOrder: parseFloat(data.minOrder.replace(/,/g, '')),
      description: data.description || '',
      discountType: data.discountType === '1' ? 1 : 2,
      startDate: data.startDate ? format(data.startDate, 'yyyy-MM-dd') : '',
      expireDate: data.expireDate ? format(data.expireDate, 'yyyy-MM-dd') : '',
      membershipRankIds: data.membershipRankIds || [],
    };
    onCreate(newVoucher);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      form.reset({
        code: '',
        description: '',
        discountType: '1',
        discountValue: '',
        noOfVoucher: '',
        minOrder: '',
        startDate: new Date(),
        expireDate: undefined,
        membershipRankIds: [],
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <PlusCircle className="h-4 w-4" />
          Tạo Voucher Mới
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[90vw] sm:w-full max-w-[425px] max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Tạo Voucher Mới</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Tạo một voucher mới cho quán cà phê.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:gap-4">
              {/* Mã */}
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Mã</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Nhập mã voucher"
                        required
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Mô tả */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Mô tả</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Nhập mô tả voucher"
                        rows={2}
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Loại giảm giá */}
              <FormField
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Loại giảm giá</FormLabel>
                    <FormControl>
                      <RadioGroup
                        {...field}
                        onValueChange={field.onChange}
                        className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="1" id="percentage" />
                          <Label htmlFor="percentage" className="text-xs sm:text-sm">
                            Phần trăm
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="2" id="fixed" />
                          <Label htmlFor="fixed" className="text-xs sm:text-sm">
                            Số tiền cố định (VND)
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Giá trị giảm giá */}
              <FormField
                control={form.control}
                name="discountValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">
                      {form.watch('discountType') === '1'
                        ? 'Phần trăm giảm giá'
                        : 'Số tiền giảm (VND)'}
                    </FormLabel>
                    <FormControl>
                      <NumericFormat
                        {...field}
                        required
                        allowNegative={false}
                        allowLeadingZeros={false}
                        thousandSeparator=","
                        decimalSeparator="."
                        customInput={Input}
                        decimalScale={2}
                        onValueChange={(values) => field.onChange(values.value)}
                        placeholder="Nhập giá trị giảm giá"
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Số lượng */}
              <FormField
                control={form.control}
                name="noOfVoucher"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Số lượng</FormLabel>
                    <FormControl>
                      <NumericFormat
                        {...field}
                        required
                        allowNegative={false}
                        allowLeadingZeros={false}
                        thousandSeparator=","
                        decimalSeparator="."
                        customInput={Input}
                        onValueChange={(values) => field.onChange(values.value)}
                        placeholder="Nhập số lượng"
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Đơn hàng tối thiểu */}
              <FormField
                control={form.control}
                name="minOrder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Đơn hàng tối thiểu</FormLabel>
                    <FormControl>
                      <NumericFormat
                        {...field}
                        required
                        allowNegative={false}
                        allowLeadingZeros={false}
                        thousandSeparator=","
                        decimalSeparator="."
                        customInput={Input}
                        onValueChange={(values) => field.onChange(values.value)}
                        placeholder="Nhập đơn hàng tối thiểu"
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Ngày bắt đầu */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Hiệu lực từ</FormLabel>
                    <FormControl>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal text-xs sm:text-sm',
                              !field.value && 'text-muted-foreground',
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, 'PPP') : <span>Chọn ngày</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => isBefore(date, startOfToday())}
                            className="text-xs sm:text-sm"
                          />
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Ngày hết hạn */}
              <FormField
                control={form.control}
                name="expireDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Hiệu lực đến</FormLabel>
                    <FormControl>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              'w-full justify-start text-left font-normal text-xs sm:text-sm',
                              !field.value && 'text-muted-foreground',
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? format(field.value, 'PPP') : <span>Chọn ngày</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => isBefore(date, startOfToday())}
                            className="text-xs sm:text-sm"
                          />
                        </PopoverContent>
                      </Popover>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />

              {/* Cấp độ áp dụng */}
              <FormField
                control={form.control}
                name="membershipRankIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Cấp độ áp dụng</FormLabel>
                    <FormControl>
                      <div className="space-y-2 max-h-[120px] sm:max-h-[150px] overflow-y-auto">
                        {ranks.map((rank) => (
                          <div key={rank.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={`rank-${rank.id}`}
                              checked={field.value?.includes(rank.id) ?? false}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange([...(field.value || []), rank.id]);
                                } else {
                                  field.onChange(
                                    (field.value || []).filter((id: string) => id !== rank.id),
                                  );
                                }
                              }}
                            />
                            <Label htmlFor={`rank-${rank.id}`} className="text-xs sm:text-sm">
                              {rank.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter className="mt-3 sm:mt-4 flex flex-col sm:flex-row gap-2 sm:gap-3">
              <Button variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
                Hủy
              </Button>
              <Button type="submit" disabled={isCreatePending} className="w-full sm:w-auto">
                <Loader state={isCreatePending} textLoading="Đang tạo...">
                  Tạo Voucher
                </Loader>
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
