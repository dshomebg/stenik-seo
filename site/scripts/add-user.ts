/**
 * Създава профил за вход.
 *   npm run user:add -- --email a@b.bg --name "Име" --role admin
 *   npm run user:add -- --email a@b.bg --name "Име" --role client --domain gabinashop.com
 * Паролата се генерира и се показва веднъж.
 */
import "./env";
import { randomBytes, randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    role: { type: "string", default: "client" },
    domain: { type: "string" },
  },
});

if (!values.email || !values.name || !["admin", "client"].includes(values.role!)) {
  console.error("Нужни са --email, --name и --role admin|client (за client и --domain).");
  process.exit(1);
}

const sql = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(sql, { schema });

let clientId: number | null = null;
if (values.role === "client") {
  const [c] = await db.select().from(schema.clients).where(eq(schema.clients.domain, values.domain ?? ""));
  if (!c) {
    console.error(`Няма клиент с домейн ${values.domain}. Първо качете одит за него.`);
    process.exit(1);
  }
  clientId = c.id;
}

const password = randomBytes(12).toString("base64url");
const id = randomUUID();
await db.insert(schema.user).values({
  id,
  name: values.name,
  email: values.email.toLowerCase(),
  emailVerified: true,
  role: values.role!,
  clientId,
});
await db.insert(schema.account).values({
  id: randomUUID(),
  accountId: id,
  providerId: "credential",
  userId: id,
  password: await hashPassword(password),
});
await sql.end();

console.log(`Профилът е създаден: ${values.email}`);
console.log(`Парола (показва се само сега): ${password}`);
