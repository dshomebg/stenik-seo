export function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-base p-24 radius-20 h-100 ${className}`}>
      {title && (
        <div className="d-flex align-items-center justify-content-between gap-8 pb-16 mb-16 border-bottom border-neutral-200">
          <span className="text-neutral-700 fw-semibold">{title}</span>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function Kpi({ label, value, hint }: { label: string; value: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <Card>
      <div className="text-secondary-light fw-medium mb-8">{label}</div>
      <div className="kpi-value">{value}</div>
      {hint && <div className="text-sm text-secondary-light mt-8">{hint}</div>}
    </Card>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const cls = status === "N/A" ? "status-NA" : `status-${status}`;
  return <span className={`status-badge ${cls}`}>{status}</span>;
}

export function PageTitle({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-24">
      <div>
        <h1 className="h5 mb-4">{title}</h1>
        {sub && <div className="text-secondary-light">{sub}</div>}
      </div>
      {action}
    </div>
  );
}

export function formatDate(d: string) {
  const [y, m, day] = d.split("-");
  return `${day}.${m}.${y}`;
}
