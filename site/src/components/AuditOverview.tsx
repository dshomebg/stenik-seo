"use client";

import Chart, { COLORS } from "./Chart";
import { Card, Kpi } from "./ui";

type Pair = [string, number];
export type Stats = {
  totalAnswers: number;
  visibilityAll: number;
  visibilityNonBranded: number;
  nonBrandedTotal: number;
  nonBrandedMentioned: number;
  byEngine: {
    engine: string;
    label: string;
    total: number;
    mentioned: number;
    recommended: number;
    visibility: number;
    visibilityNonBranded: number;
    visibilityBranded: number;
  }[];
  statusCounts: Record<"FAIL" | "WARN" | "PASS" | "N/A", number>;
  priorities: { priority: string; FAIL: number; WARN: number; PASS: number }[];
  sections: { key: string; label: string; FAIL: number; WARN: number; PASS: number; "N/A": number }[];
  owners: Pair[];
  citationTypes: Pair[];
  citationDomains: Pair[];
  competitors: Pair[];
  sentiment: Pair[];
};

const SENTIMENT_COLORS: Record<string, string> = {
  положителен: COLORS.success,
  неутрален: COLORS.neutral,
  смесен: COLORS.warning,
  отрицателен: COLORS.danger,
};

const pctFmt = (v: number) => `${v}%`;

function HBar({ data, color, height }: { data: Pair[]; color: string; height?: number }) {
  if (!data.length) return <Empty />;
  return (
    <Chart
      type="bar"
      height={height ?? Math.max(180, data.length * 34)}
      series={[{ name: "Брой", data: data.map((d) => d[1]) }]}
      options={{
        colors: [color],
        plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: "60%" } },
        xaxis: { categories: data.map((d) => d[0]) },
        dataLabels: { enabled: true },
        legend: { show: false },
      }}
    />
  );
}

function Empty() {
  return <div className="text-secondary-light text-sm py-24">Няма данни.</div>;
}

function VisibilityCard({ s }: { s: Stats }) {
  return (
    <Card title="Видимост по AI система">
      {s.byEngine.length ? (
        <Chart
          type="bar"
          height={320}
          series={[
            { name: "Общи въпроси", data: s.byEngine.map((e) => e.visibilityNonBranded) },
            { name: "С името на марката", data: s.byEngine.map((e) => e.visibilityBranded) },
          ]}
          options={{
            colors: [COLORS.primary, COLORS.success],
            plotOptions: { bar: { borderRadius: 6, columnWidth: "45%" } },
            xaxis: { categories: s.byEngine.map((e) => e.label) },
            yaxis: { max: 100, labels: { formatter: (v) => `${Math.round(v)}%` } },
            dataLabels: { enabled: true, formatter: (v) => `${v}%` },
            tooltip: { y: { formatter: (v) => `${v}%` } },
          }}
        />
      ) : (
        <Empty />
      )}
    </Card>
  );
}

function CompetitorCards({ s }: { s: Stats }) {
  return (
    <>
      <div className="col-xxl-6">
        <Card title="Конкуренти в отговорите (топ 10)">
          <HBar data={s.competitors} color={COLORS.warning} />
        </Card>
      </div>
      <div className="col-xxl-6">
        <Card title="Цитирани сайтове (топ 10)">
          <HBar data={s.citationDomains} color={COLORS.cyan} />
        </Card>
      </div>
    </>
  );
}

/** Графиките за раздел „AI видимост“. */
export function AiCharts({ stats }: { stats: Stats }) {
  return (
    <div className="row gy-20-px mb-24">
      <div className="col-12">
        <VisibilityCard s={stats} />
      </div>
      <CompetitorCards s={stats} />
    </div>
  );
}

export default function AuditOverview({ stats }: { stats: Stats }) {
  const s = stats;
  const findingsTotal = s.statusCounts.FAIL + s.statusCounts.WARN + s.statusCounts.PASS + s.statusCounts["N/A"];

  return (
    <div className="row gy-20-px">
      <div className="col-sm-6 col-xxl-3">
        <Kpi
          label="Видимост при общите въпроси"
          value={pctFmt(s.visibilityNonBranded)}
          hint={`${s.nonBrandedMentioned} от ${s.nonBrandedTotal} отговора без името на марката`}
        />
      </div>
      <div className="col-sm-6 col-xxl-3">
        <Kpi label="Видимост общо" value={pctFmt(s.visibilityAll)} hint={`${s.totalAnswers} измерени отговора`} />
      </div>
      <div className="col-sm-6 col-xxl-3">
        <Kpi
          label="Проблеми (FAIL)"
          value={<span className="text-danger-600">{s.statusCounts.FAIL}</span>}
          hint={`${s.statusCounts.WARN} предупреждения · ${findingsTotal} проверки`}
        />
      </div>
      <div className="col-sm-6 col-xxl-3">
        <Kpi
          label="Най-важни проблеми (P1)"
          value={s.priorities.find((p) => p.priority === "P1")?.FAIL ?? 0}
          hint="с най-висок приоритет в плана"
        />
      </div>

      <div className="col-xxl-8">
        <VisibilityCard s={s} />
      </div>
      <div className="col-xxl-4">
        <Card title="Резултат от проверките">
          <Chart
            type="donut"
            height={320}
            series={[s.statusCounts.FAIL, s.statusCounts.WARN, s.statusCounts.PASS, s.statusCounts["N/A"]]}
            options={{
              labels: ["FAIL", "WARN", "PASS", "N/A"],
              colors: [COLORS.danger, COLORS.warning, COLORS.success, COLORS.neutral],
              plotOptions: { pie: { donut: { size: "65%", labels: { show: true, total: { show: true, label: "Проверки" } } } } },
            }}
          />
        </Card>
      </div>

      <div className="col-12">
        <Card title="Находки по раздел">
          <Chart
            type="bar"
            height={280}
            series={(["FAIL", "WARN", "PASS", "N/A"] as const).map((k) => ({ name: k, data: s.sections.map((x) => x[k]) }))}
            options={{
              chart: { stacked: true },
              colors: [COLORS.danger, COLORS.warning, COLORS.success, COLORS.neutral],
              plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: "55%" } },
              xaxis: { categories: s.sections.map((x) => x.label) },
              yaxis: { labels: { maxWidth: 220 } },
            }}
          />
        </Card>
      </div>

      <div className="col-xxl-6">
        <Card title="Находки по приоритет">
          <Chart
            type="bar"
            height={280}
            series={[
              { name: "FAIL", data: s.priorities.map((p) => p.FAIL) },
              { name: "WARN", data: s.priorities.map((p) => p.WARN) },
              { name: "PASS", data: s.priorities.map((p) => p.PASS) },
            ]}
            options={{
              chart: { stacked: true },
              colors: [COLORS.danger, COLORS.warning, COLORS.success],
              plotOptions: { bar: { borderRadius: 4, columnWidth: "40%" } },
              xaxis: { categories: s.priorities.map((p) => p.priority) },
            }}
          />
        </Card>
      </div>
      <div className="col-xxl-6">
        <Card title="Кой трябва да действа (FAIL и WARN)">
          <HBar data={s.owners} color={COLORS.violet} />
        </Card>
      </div>

      <CompetitorCards s={s} />

      <div className="col-xxl-6">
        <Card title="Вид на цитираните източници">
          {s.citationTypes.length ? (
            <Chart
              type="pie"
              height={300}
              series={s.citationTypes.map((c) => c[1])}
              options={{ labels: s.citationTypes.map((c) => c[0]) }}
            />
          ) : (
            <Empty />
          )}
        </Card>
      </div>
      <div className="col-xxl-6">
        <Card title="Тон на отговорите, в които е споменат клиентът">
          {s.sentiment.length ? (
            <Chart
              type="donut"
              height={300}
              series={s.sentiment.map((c) => c[1])}
              options={{
                labels: s.sentiment.map((c) => c[0]),
                colors: s.sentiment.map((c) => SENTIMENT_COLORS[c[0]] ?? COLORS.neutral),
              }}
            />
          ) : (
            <Empty />
          )}
        </Card>
      </div>
    </div>
  );
}
