"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await authClient.signIn.email({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) {
      setError("Грешен имейл или парола.");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="login-wrap">
      <div className="login-card bg-base p-40 radius-20 shadow-sm">
        <h1 className="h4 mb-8">Stenik SEO</h1>
        <p className="text-secondary-light mb-32">Вход в одитите за видимост</p>
        <form onSubmit={onSubmit}>
          <label className="form-label fw-medium" htmlFor="email">
            Имейл
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className="form-control radius-12 mb-16" />
          <label className="form-label fw-medium" htmlFor="password">
            Парола
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="form-control radius-12 mb-24"
          />
          {error && (
            <div className="alert alert-danger py-8" role="alert">
              {error}
            </div>
          )}
          <button type="submit" disabled={busy} className="btn btn-primary w-100 radius-12 py-12">
            {busy ? "Влизане…" : "Вход"}
          </button>
        </form>
      </div>
    </div>
  );
}
