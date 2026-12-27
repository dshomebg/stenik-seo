"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addClient } from "@/app/(panel)/klyuchovi-dumi/actions";

export default function AddClient() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="d-flex flex-wrap gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        start(async () => {
          try {
            const r = await addClient(name, domain);
            if (r.error) return setError(r.error);
            router.push(`/klyuchovi-dumi?klient=${r.id}`);
          } catch {
            setError("Не се получи, опитай пак.");
          }
        });
      }}
    >
      <input className="form-control w-auto radius-12" placeholder="Име на клиента" aria-label="Име на клиента" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="form-control w-auto radius-12" placeholder="Домейн" aria-label="Домейн" value={domain} onChange={(e) => setDomain(e.target.value)} required />
      <button className="btn btn-primary radius-12" disabled={pending}>
        {pending ? "Момент…" : "Добави клиент"}
      </button>
      {error && (
        <span role="alert" className="text-danger-600 text-sm align-self-center">
          {error}
        </span>
      )}
    </form>
  );
}
