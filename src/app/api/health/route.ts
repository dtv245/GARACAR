import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";
import { errorResponse } from "@/server/errors/http";

export const runtime = "nodejs";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Health check failed", error);
    return errorResponse(new Error("Database unavailable"));
  }
}
