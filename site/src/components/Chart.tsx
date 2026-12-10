"use client";

import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <div className="text-secondary-light text-sm py-24">Зареждане…</div>,
});

/* Палитра, близка до admina: основен син, зелен, жълт, червен, сив */
export const COLORS = {
  primary: "#487fff",
  success: "#45b369",
  warning: "#ff9f29",
  danger: "#ef4a00",
  neutral: "#9ca3af",
  violet: "#8252e9",
  cyan: "#00b8f2",
};

const base: ApexOptions = {
  chart: { fontFamily: "inherit", toolbar: { show: false }, zoom: { enabled: false } },
  dataLabels: { enabled: false },
  legend: { position: "bottom" },
  grid: { borderColor: "#e5e7eb", strokeDashArray: 4 },
};

type Props = {
  type: "bar" | "donut" | "pie" | "line" | "area" | "radialBar";
  series: ApexOptions["series"];
  options?: ApexOptions;
  height?: number;
};

export default function Chart({ type, series, options, height = 300 }: Props) {
  const merged: ApexOptions = {
    ...base,
    ...options,
    chart: { ...base.chart, ...options?.chart },
  };
  return <ReactApexChart type={type} series={series} options={merged} height={height} />;
}
