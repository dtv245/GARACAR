import { describe, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

vi.mock("@/server/repositories/orders.repository", () => ({
  ordersRepository: {
    list: async () => [],
    get: async () => null,
    findByCode: async () => null,
    create: async (input: Record<string, unknown>) => ({
      id: "order-1", ...input,
      createdAt: "2026-12-08T00:00:00.000Z", updatedAt: "2026-12-08T00:00:00.000Z",
    }),
    update: async () => { throw new Error("unused"); },
    delete: async () => { throw new Error("unused"); },
  },
}));

describe("/api/orders", () => {
  it("returns an empty collection in the documented envelope", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [] });
  });

  it("rejects malformed order input with a safe error envelope", async () => {
    const response = await POST(new Request("http://localhost/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "bad code", customerName: "Lan", totalAmount: "-1" }),
    }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: { code: "VALIDATION_ERROR", message: "Invalid request input" } });
  });

  it("creates an order with the default status", async () => {
    const response = await POST(new Request("http://localhost/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: "ORD-001", customerName: "Lan", totalAmount: "125.50" }),
    }));
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ data: { code: "ORD-001", status: "PENDING", totalAmount: "125.50" } });
  });
});
