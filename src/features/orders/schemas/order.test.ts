import { describe, expect, it } from "vitest";
import { createOrderSchema, updateOrderSchema } from "./order";

describe("order input", () => {
  it("rejects invalid amount and code", () => {
    expect(createOrderSchema.safeParse({ code: "bad code", customerName: "Lan", totalAmount: "-2" }).success).toBe(false);
  });

  it("allows status-only updates and rejects empty updates", () => {
    expect(updateOrderSchema.safeParse({ status: "COMPLETED" }).success).toBe(true);
    expect(updateOrderSchema.safeParse({}).success).toBe(false);
  });
});
