import type { z } from "zod";
import type { orderStatusSchema } from "@/features/orders/schemas/order";

export type Order = {
  id: string;
  code: string;
  customerName: string;
  status: z.infer<typeof orderStatusSchema>;
  totalAmount: string;
  createdAt: string;
  updatedAt: string;
};
