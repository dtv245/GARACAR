import type { Order } from "@/features/orders/types/order";
import type { UpdateOrderInput, ValidatedCreateOrder } from "@/features/orders/schemas/order";
import { prisma } from "@/server/db/prisma";
import type { OrderRepository } from "@/server/services/orders.service";

type DbOrder = Awaited<ReturnType<typeof prisma.order.findFirst>> & {};

function toOrder(row: NonNullable<DbOrder>): Order {
  return {
    id: row.id,
    code: row.code,
    customerName: row.customerName,
    status: row.status as Order["status"],
    totalAmount: row.totalAmount.toFixed(2),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const ordersRepository: OrderRepository = {
  async list() {
    return (await prisma.order.findMany({ orderBy: { createdAt: "desc" } })).map(toOrder);
  },
  async get(id: string) {
    const row = await prisma.order.findUnique({ where: { id } });
    return row ? toOrder(row) : null;
  },
  async findByCode(code: string) {
    const row = await prisma.order.findUnique({ where: { code } });
    return row ? toOrder(row) : null;
  },
  async create(input: ValidatedCreateOrder) {
    return toOrder(await prisma.order.create({ data: input }));
  },
  async update(id: string, input: UpdateOrderInput) {
    return toOrder(await prisma.order.update({ where: { id }, data: input }));
  },
  async delete(id: string) {
    await prisma.order.delete({ where: { id } });
  },
};
