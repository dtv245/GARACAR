import { apiRequest } from "@/lib/api-client";
import type { Order } from "@/features/orders/types/order";
import type { CreateOrderInput } from "@/features/orders/schemas/order";

export async function listOrders() {
  return (await apiRequest<{ data: Order[] }>("/api/orders")).data;
}

export async function createOrder(input: CreateOrderInput) {
  return (await apiRequest<{ data: Order }>("/api/orders", { method: "POST", body: JSON.stringify(input) })).data;
}
