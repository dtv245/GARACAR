"use client";

import { useState } from "react";
import { useOrders } from "@/features/orders/hooks/use-orders";
import { OrderForm } from "@/features/orders/components/order-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function OrdersView() {
  const { data, isPending, isError, error } = useOrders();
  const [open, setOpen] = useState(false);

  return <main className="mx-auto max-w-6xl px-6 py-10">
    <div className="mb-8 flex items-start justify-between gap-4">
      <div><p className="text-sm font-medium text-blue-700">Quản trị</p><h1 className="mt-1 text-3xl font-semibold">Đơn hàng</h1><p className="mt-2 text-slate-600">Danh sách đơn hàng hiện có.</p></div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button>Tạo đơn hàng</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Tạo đơn hàng</DialogTitle><DialogDescription>Nhập thông tin đơn hàng mới.</DialogDescription></DialogHeader><OrderForm onCreated={() => setOpen(false)} /></DialogContent>
      </Dialog>
    </div>
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {isPending ? <p role="status" className="p-6 text-slate-600">Đang tải đơn hàng...</p> : isError ? <p role="alert" className="p-6 text-red-600">{error.message}</p> : !data?.length ? <p className="p-6 text-slate-600">Chưa có đơn hàng.</p> :
        <Table><TableHeader><TableRow><TableHead>Mã</TableHead><TableHead>Khách hàng</TableHead><TableHead>Trạng thái</TableHead><TableHead>Tổng tiền</TableHead><TableHead>Ngày tạo</TableHead></TableRow></TableHeader>
        <TableBody>{data.map((order) => <TableRow key={order.id}><TableCell className="font-medium">{order.code}</TableCell><TableCell>{order.customerName}</TableCell><TableCell>{order.status}</TableCell><TableCell>{order.totalAmount}</TableCell><TableCell>{new Date(order.createdAt).toLocaleDateString("vi-VN")}</TableCell></TableRow>)}</TableBody></Table>}
    </div>
  </main>;
}
