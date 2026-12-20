import superjson from "superjson";
import { z } from "zod";
export const schema = z.object({});
export type OutputType = { transactions: Array<{ id: string; description: string; category: string; kind: "income" | "expense"; amount: number; currency: string; occurredAt: Date }> } | { error: string };
export const getTransactions = async (): Promise<OutputType> => {
  const response = await fetch("/_api/transactions", { method: "GET", headers: { "Content-Type": "application/json" } });
  const data = superjson.parse<OutputType>(await response.text());
  if (!response.ok || "error" in data) throw new Error("No se pudieron cargar tus movimientos.");
  return data;
};