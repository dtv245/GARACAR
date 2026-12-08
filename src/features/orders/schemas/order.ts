import { z } from "zod";

export const orderStatusSchema = z.enum(["PENDING", "PROCESSING", "COMPLETED", "CANCELLED"]);
const codeSchema = z.string().trim().min(3).max(32).regex(/^[A-Z0-9-]+$/);
const amountSchema = z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).refine((value) => Number(value) > 0);

const orderFields = z.object({
  code: codeSchema,
  customerName: z.string().trim().min(1).max(120),
  status: orderStatusSchema,
  totalAmount: amountSchema,
});

export const createOrderSchema = orderFields.extend({ status: orderStatusSchema.default("PENDING") });

export const updateOrderSchema = orderFields.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: "Provide at least one field" },
);

export type CreateOrderInput = z.input<typeof createOrderSchema>;
export type ValidatedCreateOrder = z.output<typeof createOrderSchema>;
export type UpdateOrderInput = z.input<typeof updateOrderSchema>;
