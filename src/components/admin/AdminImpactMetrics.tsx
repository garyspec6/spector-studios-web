"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSetupGap } from "@/lib/supabase/missing";
import {
  AGE_BANDS,
  ETHNICITY_OPTIONS,
  GENDER_OPTIONS,
  YES_NO_PREFER,
  type ImpactMetrics,
} from "@/lib/demographics";
import {
  ACCESSIBILITY_NEEDS,
  DISABLED_IDENTITY,
  DISABILITY_KINDS,
} from "@/lib/disability-access";

function countMap(values: { value: string; label: string }[], data: Record<string, number> | undefined) {
  const rows = values.map((item) => ({
    key: item.value,
    label: item.label,
    count: Number(data?.[item.value] || 0),
  }));
  rows.push({
    key: "unanswered",
    label: "Not answered yet",
    count: Number(data?.unanswered || 0),
  });
  return rows;
}

function downloadCsv(metrics: ImpactMetrics) {
  const lines = ["metric,option,count"];
  lines.push(`total_members,all,${metrics.total_members}`);
  const blocks: [string, { key: string; label: string; count: number }[]][] = [
    ["age", countMap([...AGE_BANDS], metrics.age)],
    ["ethnicity", countMap([...ETHNICITY_OPTIONS], metrics.ethnicity)],
    ["gender", countMap([...GENDER_OPTIONS], metrics.gender)],
    ["newcomer", countMap([...YES_NO_PREFER], metrics.newcomer)],
    ["business_owner", countMap([...YES_NO_PREFER], metrics.business_owner)],
    ["identifies_as_disabled", countMap([...DISABLED_IDENTITY], metrics.identifies_as_disabled)],
    ["disability_kinds", countMap([...DISABILITY_KINDS], metrics.disability_kinds)],
    ["accessibility_needs", countMap([...ACCESSIBILITY_NEEDS], metrics.accessibility_needs)],
  ];
  for (const [metric, rows] of blocks) {
    for (const row of rows) {
      lines.push(`${metric},"${row.label.replace(/"/g, '""')}",${row.count}`);
    }
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "spectorstudios-impact-metrics.csv";
  a.click();
  URL.revokeObjectURL(url);
}

function Counts({
  title,
  rows,
}: {
  title: string;
  rows: { key: string; label: string; count: number }[];
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-800 mb-2">{title}</h3>
      <ul className="text-sm text-slate-600 space-y-1">
        {rows.map((row) => (
          <li key={row.key} className="flex justify-between gap-3">
            <span>{row.label}</span>
            <span className="font-medium text-cloud-dusk">{row.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AdminImpactMetrics() {
  const [metrics, setMetrics] = useState<ImpactMetrics | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc("get_impact_metrics");
      if (rpcError) {
        if (isSetupGap(rpcError)) {
          setSetupRequired(true);
          return;
        }
        setError(rpcError.message);
        return;
      }
      const raw = data as unknown;
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== "object" || !("total_members" in parsed)) {
        const message =
          parsed && typeof parsed === "object" && "error" in parsed
            ? String((parsed as { error?: string }).error || "Could not load metrics.")
            : "Could not load metrics.";
        setError(message);
        return;
      }
      setMetrics(parsed as ImpactMetrics);
    }
    void load();
  }, []);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm mb-8">
      <h2 className="text-lg font-semibold text-slate-800 mb-2 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-gold-600" />
        Impact metrics
      </h2>
      <p className="text-sm text-slate-600 mb-4">
        Aggregate counts only. No names. Prefer not to specify is counted. Totals include members who
        have not answered yet.
      </p>
      {setupRequired ? (
        <p className="text-slate-600 text-sm">
          Run demographics-setup.sql in the Supabase SQL Editor to load these totals.
        </p>
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : !metrics ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : (
        <>
          <p className="text-2xl font-bold text-cloud-dusk mb-6">
            {metrics.total_members}{" "}
            <span className="text-base font-medium text-slate-600">members</span>
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            <Counts title="Age Band" rows={countMap([...AGE_BANDS], metrics.age)} />
            <Counts title="Ethnicity or Background" rows={countMap([...ETHNICITY_OPTIONS], metrics.ethnicity)} />
            <Counts title="Gender" rows={countMap([...GENDER_OPTIONS], metrics.gender)} />
            <Counts title="Newcomer (Under 5 Years in Canada)" rows={countMap([...YES_NO_PREFER], metrics.newcomer)} />
            <Counts
              title="Small Business Owner or Freelancer Owner"
              rows={countMap([...YES_NO_PREFER], metrics.business_owner)}
            />
            <Counts
              title="Identifies as Disabled"
              rows={countMap([...DISABLED_IDENTITY], metrics.identifies_as_disabled)}
            />
            <Counts
              title="Kind of Disability"
              rows={countMap([...DISABILITY_KINDS], metrics.disability_kinds)}
            />
            <Counts
              title="Accessibility Needs"
              rows={countMap([...ACCESSIBILITY_NEEDS], metrics.accessibility_needs)}
            />
          </div>
          {!metrics.identifies_as_disabled ? (
            <p className="text-slate-600 text-sm mt-4">
              Re-run disability-access-setup.sql in the Supabase SQL Editor to load disability and
              accessibility totals.
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => downloadCsv(metrics)}
            className="mt-6 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            Download CSV
          </button>
        </>
      )}
    </section>
  );
}
