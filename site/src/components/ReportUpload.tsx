"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Trash2, Upload } from "lucide-react";
import { deleteReportFile } from "@/app/(panel)/klyuchovi-dumi/actions";
import { Card } from "./ui";

type Props = {
  clientId: number;
  kind: string;
  label: string;
  help: string;
  files: { id: number; status: string }[];
};

export default function ReportUpload({ clientId, kind, label, help, files }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [, start] = useTransition();

  async function send(list: File[]) {
    if (!list.length || busy) return;
    setBusy(true);
    setError("");
    try {
      for (const file of list) {
        const body = new FormData();
        body.set("clientId", String(clientId));
        body.set("kind", kind);
        body.set("file", file);
        const res = await fetch("/api/spravki", { method: "POST", body });
        const json = await res.json().catch(() => null);
        if (!json?.ok) throw new Error(json?.error ?? "Качването не се получи. Опитай пак.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Качването не се получи.");
    }
    setBusy(false);
    router.refresh();
  }

  const waiting = files.filter((f) => f.status === "new").length;
  const state = !files.length ? "чака справка" : waiting ? `${waiting} за прочитане` : "прочетена";

  return (
    <Card
      title={label}
      action={<span className={`badge ${!files.length ? "bg-warning text-dark" : waiting ? "bg-info text-dark" : "bg-success"}`}>{state}</span>}
    >
      <p className="text-secondary-light">{help}</p>
      <div
        className="drop-zone"
        role="button"
        tabIndex={0}
        aria-label={`Качи скрийншот: ${label}`}
        onClick={(e) => e.currentTarget.focus()}
        onPaste={(e) => {
          e.preventDefault();
          send([...e.clipboardData.files]);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          send([...e.dataTransfer.files]);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target === e.currentTarget) input.current?.click();
        }}
      >
        <Upload size={22} />
        <div>{busy ? "Качва се…" : "Щракни тук и натисни Ctrl+V, или пусни снимките"}</div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm radius-12"
          disabled={busy}
          onClick={(e) => {
            e.stopPropagation();
            input.current?.click();
          }}
        >
          Избери файлове
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        hidden
        onChange={(e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          send(list);
        }}
      />
      {error && (
        <p role="alert" className="text-danger-600 text-sm mt-8 mb-0">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mt-16">
          {files.map((f, n) => (
            <div key={f.id} className="report-thumb">
              <a href={`/api/spravki/${f.id}`} target="_blank" rel="noreferrer">
                <img src={`/api/spravki/${f.id}`} alt={`${label}, снимка ${n + 1}`} />
              </a>
              <button
                type="button"
                aria-label={`Изтрий снимка ${n + 1}`}
                onClick={() => {
                  if (!window.confirm("Да изтрием ли тази снимка?")) return;
                  setError("");
                  start(async () => {
                    try {
                      await deleteReportFile(f.id);
                    } catch {
                      setError("Снимката не се изтри, опитай пак.");
                    }
                  });
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
