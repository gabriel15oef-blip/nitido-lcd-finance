import superjson from "superjson";
import { z } from "zod";
export const schema = z.object({ description: z.string().trim().min(1).max(160), category: z.string().trim().min(1).max(60), kind: z.enum(["income", "expense"]), amount: z.number().positive().max(999999999999), currency: z.string().regex(/^[A-Z]{3}$/).default("ARS"), occurredAt: z.string().datetime().optional() });
export type InputType = z.infer<typeof schema>;
export type OutputType = { transaction: { id: string; description: string; category: string; kind: "income" | "expense"; amount: number; currency: string; occurredAt: Date } } | { error: string };
export const postTransaction = async (body: InputType): Promise<OutputType> => {
  const response = await fetch("/_api/transactions", { method: "POST", body: superjson.stringify(schema.parse(body)), headers: { "Content-Type": "application/json" } });
  const data = superjson.parse<OutputType>(await response.text());
  if (!response.ok || "error" in data) throw new Error("No se pudo guardar el movimiento.");
  return data;
};