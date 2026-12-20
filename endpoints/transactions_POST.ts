import superjson from "superjson";
import { db } from "../helpers/db";
import { getServerUserSession } from "../helpers/getServerUserSession";
import { NotAuthenticatedError } from "../helpers/getSetServerSession";
import { schema, type OutputType } from "./transactions_POST.schema";
export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const input = schema.parse(superjson.parse(await request.text()));
    const [row] = await db.insertInto("transactions").values({ userId: String(user.id), description: input.description, category: input.category, kind: input.kind, amount: String(input.amount), currency: input.currency, occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date() }).returning(["id", "description", "category", "kind", "amount", "currency", "occurredAt"]).execute();
    const result: OutputType = { transaction: { id: String(row.id), description: row.description, category: row.category, kind: row.kind as "income" | "expense", amount: Number(row.amount), currency: row.currency, occurredAt: row.occurredAt } };
    return new Response(superjson.stringify(result), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  } catch (error) {
    const status = error instanceof NotAuthenticatedError ? 401 : error instanceof Error && error.name === "ZodError" ? 400 : 500;
    return new Response(superjson.stringify({ error: status === 401 ? "No autenticado" : status === 400 ? "Datos del movimiento inválidos" : "No se pudo guardar el movimiento" }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
  }
}