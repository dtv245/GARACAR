"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createOrderSchema, type CreateOrderInput, type ValidatedCreateOrder } from "@/features/orders/schemas/order";
import { useCreateOrder } from "@/features/orders/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

export function OrderForm({ onCreated }: { onCreated: () => void }) {
  const mutation = useCreateOrder();
  const form = useForm<CreateOrderInput, unknown, ValidatedCreateOrder>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: { code: "", customerName: "", totalAmount: "", status: "PENDING" },
  });

  async function onSubmit(values: ValidatedCreateOrder) {
    try {
      await mutation.mutateAsync(values);
      form.reset();
      onCreated();
    } catch {
      // The API error is rendered below; the dialog remains open for correction.
    }
  }

  return <Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
    <FormField control={form.control} name="code" render={({ field }) => <FormItem><FormLabel>Mã đơn hàng</FormLabel><FormControl><Input placeholder="ORD-001" {...field} /></FormControl><FormMessage /></FormItem>} />
    <FormField control={form.control} name="customerName" render={({ field }) => <FormItem><FormLabel>Khách hàng</FormLabel><FormControl><Input placeholder="Tên khách hàng" {...field} /></FormControl><FormMessage /></FormItem>} />
    <FormField control={form.control} name="totalAmount" render={({ field }) => <FormItem><FormLabel>Tổng tiền</FormLabel><FormControl><Input inputMode="decimal" placeholder="125.50" {...field} /></FormControl><FormMessage /></FormItem>} />
    {mutation.isError && <p role="alert" className="text-sm text-red-600">{mutation.error.message}</p>}
    <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Đang lưu..." : "Tạo đơn hàng"}</Button>
  </form></Form>;
}
