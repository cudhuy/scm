'use client';

import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DialogFooter } from '@/components/ui/dialog';
import { CalendarIcon, Plus } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Branch } from '@/types/branch';
import { IngredientOfProduct } from '@/types/product-admin';
import { RestockInventoryDto } from '@/types/inventory';
import Loader from '@/components/global/loader';

export interface Ingredient {
  ingredientId: string;
  name?: string;
  quantityRequired: number;
  unit: string;
}

interface ReceiveInventoryFormProps {
  branches: Branch[];
  branchError: Error | null;
  isLoadingBranches: boolean;
  ingredients: IngredientOfProduct[];
  ingredientsError: Error | null;
  isLoadingIngredients: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  restockMutation: any;
  onClose: () => void;
}

// Zod schema for form validation
const inventoryFormSchema = z.object({
  branchId: z.string().min(1, { message: 'Chi nhánh không được để trống' }),
  ingredientId: z.string().min(1, { message: 'Nguyên liệu không được để trống' }),
  name: z.string().min(1, { message: 'Tên nguyên liệu không được trống' }),
  quantity: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: 'Số lượng phải là số dương',
  }),
  unit: z.string().min(1, { message: 'Đơn vị không được để trống' }),
  supplier: z.string().min(1, { message: 'Nhà cung cấp không được để trống' }),
  expiryDate: z.date(),
  minStock: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: 'Đơn giá phải là số dương',
  }),
  unitPrice: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: 'Số lượng tối thiểu phải là số không âm',
  }),
  notes: z.string().min(1, { message: 'Ghi chú không được trống' }),
});

type InventoryFormValues = z.infer<typeof inventoryFormSchema>;

const formatDate = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

export function ReceiveInventoryForm({
  branches,
  branchError,
  isLoadingBranches,
  ingredients,
  ingredientsError,
  isLoadingIngredients,
  restockMutation,
  onClose,
}: ReceiveInventoryFormProps) {
  const [isNewIngredient, setIsNewIngredient] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  const defaultValues: InventoryFormValues = {
    branchId: '',
    ingredientId: '',
    name: '',
    quantity: '',
    unit: '',
    supplier: '',
    expiryDate: new Date(new Date().setMonth(new Date().getMonth() + 6)),
    minStock: '',
    unitPrice: '',
    notes: '',
  };

  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(inventoryFormSchema),
    defaultValues,
  });

  // Thêm console.log để kiểm tra lỗi
  // const errors = form.formState.errors;
  // console.log('Form errors:', errors);

  const uniqueIngredients = Array.from(
    new Map(ingredients.map((item) => [item.name, item])).values(),
  );

  const handleIngredientSelection = (ingredientId: string) => {
    if (ingredientId === 'new') {
      setIsNewIngredient(true);
      form.setValue('ingredientId', '');
      form.setValue('name', '');
      form.setValue('unit', '');
      form.setValue('supplier', '');
      form.setValue('unitPrice', '');
      form.setValue('minStock', '');
    } else {
      setIsNewIngredient(false);
      const selectedIngredient = ingredients.find((i) => i.ingredientId === ingredientId);
      if (selectedIngredient) {
        form.setValue('ingredientId', ingredientId);
        form.setValue('name', selectedIngredient.name || '');
        form.setValue('unit', selectedIngredient.unit);
        form.setValue('supplier', '');
        form.setValue('unitPrice', '');
        form.setValue('minStock', '');
      }
    }
  };

  const toggleNewIngredient = () => {
    setIsNewIngredient(!isNewIngredient);
    if (!isNewIngredient) {
      form.setValue('ingredientId', '00000000-0000-0000-0000-000000000000');
      form.setValue('name', '');
      form.setValue('unit', '');
      form.setValue('minStock', '');
    } else {
      form.setValue('ingredientId', '');
      form.setValue('name', '');
      form.setValue('minStock', '');
    }
  };

  const onSubmit = (data: InventoryFormValues) => {
    const payload: RestockInventoryDto = {
      branchId: data.branchId,
      ingredientId: isNewIngredient ? '00000000-0000-0000-0000-000000000000' : data.ingredientId,
      ingredientName: data.name || '',
      ingredientUnit: data.unit,
      quantityReceived: Number(data.quantity),
      lowStockThreshold: Number(data.minStock),
      unitPrice: Number(data.unitPrice),
      expiryDate: data.expiryDate,
      supplierName: data.supplier,
    };

    restockMutation.mutate(payload, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const isLoading = restockMutation.isPending || isLoadingBranches || isLoadingIngredients;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Branch selection */}
        <FormField
          control={form.control}
          name="branchId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Chi Nhánh</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isLoading}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={isLoadingBranches ? 'Đang tải...' : 'Chọn chi nhánh'}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {isLoadingBranches ? (
                    <SelectItem value="loading" disabled>
                      Đang tải chi nhánh...
                    </SelectItem>
                  ) : branchError ? (
                    <SelectItem value="error" disabled>
                      Lỗi: {branchError.message}
                    </SelectItem>
                  ) : (
                    branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name} ({branch.type})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
              {branchError && !isLoadingBranches && (
                <p className="text-sm text-red-500">{branchError.message}</p>
              )}
            </FormItem>
          )}
        />

        {/* Ingredient selection */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label>Nguyên Liệu</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={toggleNewIngredient}
              disabled={isLoading}
            >
              {isNewIngredient ? 'Chọn có sẵn' : 'Thêm mới'}
              {!isNewIngredient && <Plus className="ml-1 h-3 w-3" />}
            </Button>
          </div>

          {isNewIngredient ? (
            <>
              <FormField
                control={form.control}
                name="ingredientId"
                render={({ field }) => <input type="hidden" {...field} />}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Nhập tên nguyên liệu mới"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          ) : (
            <FormField
              control={form.control}
              name="ingredientId"
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              render={({ field }) => (
                <FormItem>
                  <Popover open={isCommandOpen} onOpenChange={setIsCommandOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={isCommandOpen}
                          className="w-full justify-between"
                          disabled={isLoading}
                        >
                          {form.watch('name') ||
                            (isLoadingIngredients ? 'Đang tải...' : 'Chọn nguyên liệu...')}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                      <Command>
                        <CommandInput placeholder="Tìm nguyên liệu..." />
                        <CommandList>
                          {isLoadingIngredients ? (
                            <CommandEmpty>Đang tải nguyên liệu...</CommandEmpty>
                          ) : ingredientsError ? (
                            <CommandEmpty>Lỗi: {ingredientsError.message}</CommandEmpty>
                          ) : uniqueIngredients.length === 0 ? (
                            <CommandEmpty>Không tìm thấy nguyên liệu.</CommandEmpty>
                          ) : (
                            <>
                              <CommandEmpty>Không tìm thấy nguyên liệu.</CommandEmpty>
                              <CommandGroup>
                                {uniqueIngredients.map((ingredient) => (
                                  <CommandItem
                                    key={ingredient.ingredientId}
                                    value={ingredient.name || ingredient.ingredientId}
                                    onSelect={() => {
                                      handleIngredientSelection(ingredient.ingredientId);
                                      setIsCommandOpen(false);
                                    }}
                                  >
                                    {ingredient.name || ingredient.ingredientId} ({ingredient.unit})
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </>
                          )}
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
          {ingredientsError && !isLoadingIngredients && (
            <p className="text-sm text-red-500">{ingredientsError.message}</p>
          )}
        </div>

        {/* Quantity and unit */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số Lượng</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="0.01" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đơn Vị</FormLabel>
                <FormControl>
                  {isNewIngredient ? (
                    <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn đơn vị" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="kg">kg</SelectItem>
                        <SelectItem value="gr">gr</SelectItem>
                        <SelectItem value="L">L</SelectItem>
                        <SelectItem value="ml">ml</SelectItem>
                        <SelectItem value="cái">cái</SelectItem>
                        <SelectItem value="hộp">hộp</SelectItem>
                        <SelectItem value="chai">chai</SelectItem>
                        <SelectItem value="gói">gói</SelectItem>
                        <SelectItem value="quả">quả</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input disabled={true} {...field} />
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Price and minimum stock */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="unitPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Đơn Giá (VNĐ)</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="0.001" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="minStock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Số Lượng Tối Thiểu</FormLabel>
                <FormControl>
                  <Input type="number" min="0" disabled={isLoading} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Supplier */}
        <FormField
          control={form.control}
          name="supplier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nhà Cung Cấp</FormLabel>
              <FormControl>
                <Input disabled={isLoading} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Expiry date */}
        <FormField
          control={form.control}
          name="expiryDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ngày Hết Hạn</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground',
                      )}
                      disabled={isLoading}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? formatDate(field.value) : <span>Chọn ngày</span>}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date < new Date() || isLoading}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ghi Chú</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Thông tin bổ sung về nguyên liệu..."
                  className="h-20"
                  disabled={isLoading}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <DialogFooter className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Hủy
          </Button>
          <Button type="submit" disabled={isLoading}>
            <Loader state={isLoading} textLoading="Đang xử lý...">
              Nhập Kho
            </Loader>
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}
