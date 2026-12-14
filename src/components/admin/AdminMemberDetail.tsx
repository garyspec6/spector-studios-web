"use client";

import { adminMemberRows, type AdminMemberRecord } from "@/lib/admin-members";

export default function AdminMemberDetail({ member }: { member: AdminMemberRecord }) {
  return (
    <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
      {adminMemberRows(member).map((row) => (
        <div key={row.label} className={row.label === "Bio" ? "sm:col-span-2" : ""}>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{row.label}</dt>
          <dd className="text-slate-800 mt-0.5 break-words whitespace-pre-wrap">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
