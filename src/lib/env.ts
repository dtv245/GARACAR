import { z } from "zod";

const serverSchema = z.object({ DATABASE_URL: z.url().startsWith("postgresql://") });
const clientSchema = z.object({ NEXT_PUBLIC_API_URL: z.url() });

export function getServerEnv() {
  return serverSchema.parse({ DATABASE_URL: process.env.DATABASE_URL });
}

export function getClientEnv() {
  return clientSchema.parse({ NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL });
}
