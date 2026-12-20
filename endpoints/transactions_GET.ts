import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
import type { OutputType } from "./transactions_GET.schema";
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const rows = await db.selectFrom("transactions").select(["id", "description", "category", "kind", "amount", "currency", "occurredAt"]).where("userId", "=", String(user.id)).orderBy("occurredAt", "desc").orderBy("id", "desc").limit(200).execute();
    const result: OutputType = { transactions: rows.map(row => ({ id: String(row.id), description: row.description, category: row.category, kind: row.kind as "income" | "expense", amount: Number(row.amount), currency: row.currency, occurredAt: row.occurredAt })) };
    return new Response(superjson.stringify(result), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof NotAuthenticatedError ? 401 : 500;
    return new Response(superjson.stringify({ error: status === 401 ? "No autenticado" : "No se pudieron cargar los movimientos" }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  }
}