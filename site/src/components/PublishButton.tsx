"use client";

import { useState, useTransition } from "react";
import { EyeOff, Send } from "lucide-react";
import { setAuditPublished } from "@/app/(panel)/oditi/actions";

export default function PublishButton({ auditId, published, clientName }: { auditId: number; published: boolean; clientName: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);

  const onClick = () => {
    const question = published
      ? `Да скрием ли одита от ${clientName}? Клиентът няма да го вижда, докато не го одобрите отново.`
      : `Да публикуваме ли одита? ${clientName} ще вижда всичко в него: находки, AI отговори, репорт и Excel.`;
    if (!window.confirm(question)) return;
    setError(false);
    start(async () => {
      try {
        await setAuditPublished(auditId, !published);
      } catch {
        setError(true);
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className={`btn ${published ? "btn-outline-secondary" : "btn-success"} radius-12 d-inline-flex align-items-center gap-2`}
      >
        {published ? <EyeOff size={18} /> : <Send size={18} />}
        {pending ? "Момент…" : published ? "Върни в чернова" : "Одобри и публикувай"}
      </button>
      {error && (
        <span role="alert" className="text-danger-600 text-sm align-self-center">
          Не се получи, опитайте пак.
        </span>
      )}
    </>
  );
}
