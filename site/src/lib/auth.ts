import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  // Профилите се създават само от екипа; няма публична регистрация.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 10 },
  user: {
    additionalFields: {
      role: { type: "string", input: false, defaultValue: "client" },
      clientId: { type: "number", input: false, required: false },
    },
  },
  session: { expiresIn: 60 * 60 * 24 * 14 },
  plugins: [nextCookies()],
});

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "client";
  clientId: number | null;
};

/** Текущият потребител или пренасочване към входа. */
export async function requireUser(): Promise<SessionUser> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) redirect("/login");
  const u = s.user as unknown as SessionUser;
  return { ...u, clientId: u.clientId ?? null };
}

export async function requireAdmin(): Promise<SessionUser> {
  const u = await requireUser();
  if (u.role !== "admin") redirect("/");
  return u;
}
