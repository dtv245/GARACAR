import { createOrderSchema, updateOrderSchema, type CreateOrderInput, type UpdateOrderInput, type ValidatedCreateOrder } from "@/features/orders/schemas/order";
import type { Order } from "@/features/orders/types/order";
import { AppError } from "@/server/errors/app-error";

export interface OrderRepository {
  list(): Promise<Order[]>;
  get(id: string): Promise<Order | null>;
  findByCode(code: string): Promise<Order | null>;
  create(input: ValidatedCreateOrder): Promise<Order>;
  update(id: string, input: UpdateOrderInput): Promise<Order>;
  delete(id: string): Promise<void>;
}

export function createOrdersService(repository: OrderRepository) {
  return {
    list: () => repository.list(),
    async get(id: string) {
      const order = await repository.get(id);
      if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found", 404);
      return order;
    },
    async create(input: CreateOrderInput) {
      const parsed = createOrderSchema.parse(input);
      if (await repository.findByCode(parsed.code)) {
        throw new AppError("ORDER_CODE_EXISTS", "Order code already exists", 409);
      }
      return repository.create(parsed);
    },
    async update(id: string, input: UpdateOrderInput) {
      const parsed = updateOrderSchema.parse(input);
      await this.get(id);
      if (parsed.code) {
        const duplicate = await repository.findByCode(parsed.code);
        if (duplicate && duplicate.id !== id) {
          throw new AppError("ORDER_CODE_EXISTS", "Order code already exists", 409);
        }
      }
      return repository.update(id, parsed);
    },
    async delete(id: string) {
      await this.get(id);
      await repository.delete(id);
    },
  };
}
