"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createOrder, listOrders } from "@/features/orders/api/orders-api";

export function useOrders() {
  return useQuery({ queryKey: ["orders"], queryFn: listOrders });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createOrder, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }) });
}
