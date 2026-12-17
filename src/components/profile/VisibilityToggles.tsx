"use client";

import type { ProfileVisibility } from "@/lib/profile-visibility";

export function ShowOnDirectoryToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 mt-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
      />
      Show on directory
    </label>
  );
}

/** @deprecated Use ShowOnDirectoryToggle */
export const ShowOnProfileToggle = ShowOnDirectoryToggle;

export default function VisibilityToggles({
  value,
  onChange,
}: {
  value: ProfileVisibility;
  onChange: (next: ProfileVisibility) => void;
}) {
  return (
    <fieldset className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-3">
      <legend className="text-sm font-medium text-slate-800 px-1">Directory listing</legend>
      <label className="flex items-start gap-2 cursor-pointer text-sm text-slate-700">
        <input
          type="checkbox"
          checked={value.show_in_directory}
          onChange={(e) => onChange({ ...value, show_in_directory: e.target.checked })}
          className="mt-0.5 rounded border-slate-300 text-gold-600 focus:ring-gold-500"
        />
        <span>
          Show me in the member directory
          <span className="block text-xs text-slate-500 mt-0.5">
            Uncheck to stay off the public directory. You can still fill your profile. An admin still
            approves new members before they appear. Each field has its own Show on directory option.
          </span>
        </span>
      </label>
    </fieldset>
  );
}
