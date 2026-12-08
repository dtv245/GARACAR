import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OrdersView } from "./orders-view";

function renderOrders() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}><OrdersView /></QueryClientProvider>);
}

describe("orders page", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:3000");
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("renders orders returned by the API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: [{
      id: "order-1", code: "ORD-001", customerName: "Lan Nguyen", status: "PENDING", totalAmount: "125.50",
      createdAt: "2026-12-08T00:00:00.000Z", updatedAt: "2026-12-08T00:00:00.000Z",
    }] }), { status: 200, headers: { "Content-Type": "application/json" } })));
    renderOrders();
    expect(await screen.findByText("ORD-001")).toBeInTheDocument();
    expect(screen.getByText("Lan Nguyen")).toBeInTheDocument();
  });

  it("creates an order and refreshes the list", async () => {
    let orders: unknown[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: URL, init?: RequestInit) => {
      if (init?.method === "POST") {
        const body = JSON.parse(String(init.body));
        orders = [{ id: "order-2", ...body, createdAt: "2026-12-08T00:00:00.000Z", updatedAt: "2026-12-08T00:00:00.000Z" }];
        return new Response(JSON.stringify({ data: orders[0] }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: orders }), { status: 200 });
    }));
    renderOrders();
    expect(await screen.findByText("Chưa có đơn hàng.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tạo đơn hàng" }));
    fireEvent.change(screen.getByLabelText("Mã đơn hàng"), { target: { value: "ORD-002" } });
    fireEvent.change(screen.getByLabelText("Khách hàng"), { target: { value: "Mai" } });
    fireEvent.change(screen.getByLabelText("Tổng tiền"), { target: { value: "50.00" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Tạo đơn hàng" }));
    await waitFor(() => expect(screen.getByText("ORD-002")).toBeInTheDocument());
  });
});
