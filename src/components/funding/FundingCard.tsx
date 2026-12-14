"use client";

import Link from "next/link";
import {
  CAREER_STAGES,
  FUNDING_REGIONS,
  FUNDING_STATUSES,
  FUNDING_TYPES,
  computeStatus,
  deadlineCountdown,
  formatDate,
  labelFor,
  type FundingOpportunity,
} from "@/lib/funding";
import FundingSaveButton from "@/components/funding/FundingSaveButton";
import FunderLogo from "@/components/funding/FunderLogo";

const STATUS_CLASS: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-800",
  closing_soon: "bg-amber-100 text-amber-900",
  upcoming: "bg-sky-100 text-sky-800",
  closed: "bg-slate-200 text-slate-600",
  rolling: "bg-gold-100 text-gold-900",
};

export default function FundingCard({
  row,
  saved,
  showCountdown,
  saveBusy,
  onToggleSave,
}: {
  row: FundingOpportunity;
  saved: boolean;
  showCountdown: boolean;
  saveBusy: boolean;
  onToggleSave: () => void;
}) {
  const status = computeStatus(row);
  const countdown = showCountdown ? deadlineCountdown(row.closes_on) : null;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <FunderLogo funder={row.funder} logoUrl={row.logo_url} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-cloud-dusk">
              <Link href={`/funding/${row.slug}`} className="hover:underline">
                {row.title}
              </Link>
            </h2>
            <span
              className={`text-[10px] uppercase tracking-wide font-bold px-2 py-0.5 rounded-full ${STATUS_CLASS[status]}`}
            >
              {labelFor(FUNDING_STATUSES, status)}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {row.funder} · {labelFor(FUNDING_REGIONS, row.region)} · {labelFor(FUNDING_TYPES, row.opportunity_type)}
          </p>
          <p className="text-sm text-slate-700 mt-2">{row.amount_label}</p>
          <p className="text-xs text-slate-500 mt-2">
            Opens {formatDate(row.opens_on)} · Closes {formatDate(row.closes_on)} ·{" "}
            {labelFor(CAREER_STAGES, row.career_stage)}
          </p>
          {countdown && <p className="text-sm font-semibold text-gold-800 mt-2">{countdown}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Link href={`/funding/${row.slug}`} className="text-sm font-semibold text-gold-800 hover:underline">
          Details
        </Link>
        <FundingSaveButton saved={saved} busy={saveBusy} onToggle={onToggleSave} compact hideIfGated />
      </div>
    </article>
  );
}
