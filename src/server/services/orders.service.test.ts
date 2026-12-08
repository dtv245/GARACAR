import { describe, expect, it } from "vitest";
import { AppError } from "@/server/errors/app-error";
import { createOrdersService, type OrderRepository } from "./orders.service";
import type { Order } from "@/features/orders/types/order";

const existing: Order = {
  id: "order-1",
  code: "ORD-001",
  customerName: "Lan Nguyen",
  status: "PENDING",
  totalAmount: "125.50",
  createdAt: "2026-12-08T00:00:00.000Z",
  updatedAt: "2026-12-08T00:00:00.000Z",
};

function repository(): OrderRepository {
  const orders = new Map([[existing.id, existing]]);
  return {
    list: async () => [...orders.values()],
    get: async (id) => orders.get(id) ?? null,
    findByCode: async (code) => [...orders.values()].find((order) => order.code === code) ?? null,
    create: async (input) => {
      const order = { ...existing, ...input, id: "order-2" };
      orders.set(order.id, order);
      return order;
    },
    update: async (id, input) => {
      const order = { ...orders.get(id)!, ...input };
      orders.set(id, order);
      return order;
    },
    delete: async (id) => { orders.delete(id); },
  };
}

describe("orders service", () => {
  it("rejects a duplicate order code before writing", async () => {
    const service = createOrdersService(repository());
    await expect(service.create({ code: "ORD-001", customerName: "Mai", totalAmount: "50.00" }))
      .rejects.toMatchObject({ code: "ORDER_CODE_EXISTS", status: 409 } satisfies Partial<AppError>);
  });

  it("creates and lists a new order", async () => {
    const service = createOrdersService(repository());
    const created = await service.create({ code: "ORD-002", customerName: "Mai", totalAmount: "50.00" });
    expect(created).toMatchObject({ code: "ORD-002", status: "PENDING", totalAmount: "50.00" });
    expect(await service.list()).toHaveLength(2);
  });

  it("reports a missing order on update", async () => {
    const service = createOrdersService(repository());
    await expect(service.update("missing", { status: "COMPLETED" }))
      .rejects.toMatchObject({ code: "ORDER_NOT_FOUND", status: 404 } satisfies Partial<AppError>);
  });
});
