import { NextResponse } from "next/server";
import { createOrderSchema } from "@/features/orders/schemas/order";
import { ordersRepository } from "@/server/repositories/orders.repository";
import { createOrdersService } from "@/server/services/orders.service";
import { errorResponse, parseJson } from "@/server/errors/http";

export const runtime = "nodejs";
const service = createOrdersService(ordersRepository);

export async function GET() {
  try {
    return NextResponse.json({ data: await service.list() });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, createOrderSchema);
    return NextResponse.json({ data: await service.create(input) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
