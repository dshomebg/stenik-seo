"use client";

import { useState, useTransition } from "react";
import { Copy, Trash2 } from "lucide-react";
import { addKeywords, deleteKeyword } from "@/app/(panel)/klyuchovi-dumi/actions";

export function CopyWords({ words }: { words: string[] }) {
  const [state, setState] = useState("");
  return (
    <button
      type="button"
      className="btn btn-outline-primary radius-12 d-inline-flex align-items-center gap-2"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(words.join("\n"));
          setState("Копирано");
        } catch {
          setState("Не се копира");
        }
        setTimeout(() => setState(""), 2000);
      }}
    >
      <Copy size={16} /> {state || `Копирай думите (${words.length})`}
    </button>
  );
}

export function AddKeywords({ clientId }: { clientId: number }) {
  const [text, setText] = useState("");
  const [byClient, setByClient] = useState(false);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(false);
        start(async () => {
          try {
            await addKeywords(clientId, text, byClient);
            setText("");
          } catch {
            setError(true);
          }
        });
      }}
    >
      <textarea className="form-control radius-12 mb-12" rows={5} placeholder="По една дума или фраза на ред" aria-label="Нови думи" value={text} onChange={(e) => setText(e.target.value)} required />
      <div className="d-flex flex-wrap align-items-center gap-3">
        <label className="d-flex align-items-center gap-2">
          <input type="checkbox" className="form-check-input m-0" checked={byClient} onChange={(e) => setByClient(e.target.checked)} />
          Искани от клиента
        </label>
        <button className="btn btn-primary radius-12" disabled={pending}>
          {pending ? "Момент…" : "Добави"}
        </button>
        {error && (
          <span role="alert" className="text-danger-600 text-sm">
            Не се получи, опитай пак.
          </span>
        )}
      </div>
    </form>
  );
}

export function DeleteKeyword({ id, text }: { id: number; text: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="btn btn-link p-0 text-secondary-light"
      aria-label={`Изтрий „${text}“`}
      disabled={pending}
      onClick={() => {
        if (window.confirm(`Да махнем ли „${text}“ от списъка?`)) start(() => deleteKeyword(id));
      }}
    >
      <Trash2 size={16} />
    </button>
  );
}
