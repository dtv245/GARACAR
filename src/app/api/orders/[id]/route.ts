import { NextResponse } from "next/server";
import { z } from "zod";
import { updateOrderSchema } from "@/features/orders/schemas/order";
import { ordersRepository } from "@/server/repositories/orders.repository";
import { createOrdersService } from "@/server/services/orders.service";
import { errorResponse, parseJson } from "@/server/errors/http";

export const runtime = "nodejs";
const service = createOrdersService(ordersRepository);
type Context = { params: Promise<{ id: string }> };
const idSchema = z.string().min(1);

export async function GET(_request: Request, context: Context) {
  try {
    const id = idSchema.parse((await context.params).id);
    return NextResponse.json({ data: await service.get(id) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: Context) {
  try {
    const id = idSchema.parse((await context.params).id);
    const input = await parseJson(request, updateOrderSchema);
    return NextResponse.json({ data: await service.update(id, input) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const id = idSchema.parse((await context.params).id);
    await service.delete(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
