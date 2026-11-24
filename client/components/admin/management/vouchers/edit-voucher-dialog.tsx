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
import { CalendarIcon, Edit } from 'lucide-react';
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
import { UpdateVoucherDto, Voucher } from '@/types/voucher';
import { MembershipRank } from '@/types/membership-rank';
import { voucherSchema } from '@/schema';
import { NumericFormat } from 'react-number-format';
import Loader from '@/components/global/loader';
import { toast } from 'sonner';

interface EditVoucherDialogProps {
  voucher: Voucher;
  onUpdate: (voucher: UpdateVoucherDto) => void;
  ranks: MembershipRank[];
  isUpdatePending?: boolean;
}

export function EditVoucherDialog({
  voucher,
  onUpdate,
  ranks,
  isUpdatePending = false,
}: EditVoucherDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof voucherSchema>>({
    resolver: zodResolver(voucherSchema),
    defaultValues: {
      code: voucher.code,
      description: voucher.description,
      discountType: voucher.discountType === 1 ? '1' : '2',
      discountValue: voucher.discountValue.toString(),
      noOfVoucher: voucher.noOfVoucher.toString(),
      minOrder: voucher.minOrder.toString(),
      startDate: new Date(voucher.startDate),
      expireDate: new Date(voucher.expireDate),
      membershipRankIds: voucher.membershipRanks.map((rank) => rank.id),
    },
  });

  useEffect(() => {
    if (!isUpdatePending) {
      setOpen(false);
    }
  }, [isUpdatePending]);

  useEffect(() => {
    // Cập nhật form khi voucher thay đổi
    form.reset({
      code: voucher.code,
      description: voucher.description,
      discountType: voucher.discountType === 1 ? '1' : '2',
      discountValue: voucher.discountValue.toString(),
      noOfVoucher: voucher.noOfVoucher.toString(),
      minOrder: voucher.minOrder.toString(),
      startDate: new Date(voucher.startDate),
      expireDate: new Date(voucher.expireDate),
      membershipRankIds: voucher.membershipRanks.map((rank) => rank.id),
    });
  }, [voucher, form]);

  const onSubmit = (data: z.infer<typeof voucherSchema>) => {
    // Kiểm tra xem có thay đổi nào được thực hiện không
    const discountValueChanged =
      parseFloat(data.discountValue.replace(/,/g, '')) !==
      parseFloat(voucher.discountValue.toString());
    const noOfVoucherChanged = data.noOfVoucher !== voucher.noOfVoucher.toString();
    const minOrderChanged =
      parseFloat(data.minOrder.replace(/,/g, '')) !== parseFloat(voucher.minOrder.toString());
    const descriptionChanged = data.description !== voucher.description;
    const discountTypeChanged = (data.discountType === '1' ? 1 : 2) !== voucher.discountType;
    const startDateChanged =
      format(data.startDate, 'yyyy-MM-dd') !== format(new Date(voucher.startDate), 'yyyy-MM-dd');
    const expireDateChanged =
      format(data.expireDate!, 'yyyy-MM-dd') !== format(new Date(voucher.expireDate), 'yyyy-MM-dd');

    const currentRankIds = voucher.membershipRanks.map((rank) => rank.id).sort();
    const newRankIds = [...(data.membershipRankIds || [])].sort();
    const membershipRanksChanged = JSON.stringify(currentRankIds) !== JSON.stringify(newRankIds);

    if (
      !discountValueChanged &&
      !noOfVoucherChanged &&
      !minOrderChanged &&
      !descriptionChanged &&
      !discountTypeChanged &&
      !startDateChanged &&
      !expireDateChanged &&
      !membershipRanksChanged
    ) {
      toast.info('Không có thay đổi nào được thực hiện');
      setOpen(false);
      return;
    }

    const updatedVoucher: UpdateVoucherDto = {
      voucherId: voucher.voucherId,
      discountValue: parseFloat(data.discountValue.replace(/,/g, '')),
      noOfVoucher: Number(data.noOfVoucher),
      minOrder: parseFloat(data.minOrder.replace(/,/g, '')),
      description: data.description || '',
      discountType: data.discountType === '1' ? 1 : 2,
      startDate: data.startDate ? format(data.startDate, 'yyyy-MM-dd') : '',
      expireDate: data.expireDate ? format(data.expireDate, 'yyyy-MM-dd') : '',
      membershipRankIds: data.membershipRankIds || [],
    };

    onUpdate(updatedVoucher);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      form.reset({
        code: voucher.code,
        description: voucher.description,
        discountType: voucher.discountType === 1 ? '1' : '2',
        discountValue: voucher.discountValue.toString(),
        noOfVoucher: voucher.noOfVoucher.toString(),
        minOrder: voucher.minOrder.toString(),
        startDate: new Date(voucher.startDate),
        expireDate: new Date(voucher.expireDate),
        membershipRankIds: voucher.membershipRanks.map((rank) => rank.id),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm" className="gap-1" onClick={() => setOpen(true)}>
          <Edit className="h-4 w-4" />
          <span className="md:block hidden">Cập Nhật</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[90vw] sm:w-full max-w-[425px] max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Chỉnh Sửa Voucher</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Thực hiện thay đổi cho voucher tại đây.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:gap-4">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Mã</FormLabel>
                    <FormControl>
                      <Input {...field} required disabled={true} className="text-xs sm:text-sm" />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Mô tả</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={2}
                        placeholder="Nhập mô tả voucher"
                        className="text-xs sm:text-sm"
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="discountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs sm:text-sm">Loại giảm giá</FormLabel>
                    <FormControl>
                      <RadioGroup
                        {...field}
                        onValueChange={(value) => field.onChange(value)}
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
                        placeholder="Nhập giá trị giảm giá"
                        className="text-xs sm:text-sm"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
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
                        placeholder="Nhập số lượng"
                        className="text-xs sm:text-sm"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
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
                        placeholder="Nhập đơn hàng tối thiểu"
                        className="text-xs sm:text-sm"
                        onValueChange={(values) => {
                          field.onChange(values.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )}
              />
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
                            variant={'outline'}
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
                            variant={'outline'}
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
              <Button type="submit" disabled={isUpdatePending} className="w-full sm:w-auto">
                <Loader state={isUpdatePending} textLoading="Đang cập nhật...">
                  Cập Nhật
                </Loader>
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
