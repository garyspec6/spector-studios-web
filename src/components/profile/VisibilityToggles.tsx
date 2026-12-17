"use client";

import type { ProfileVisibility, VisibilityKey } from "@/lib/profile-visibility";
import { VISIBILITY_FIELDS } from "@/lib/profile-visibility";

export function ShowOnProfileToggle({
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
      Show on my profile
    </label>
  );
}

export default function VisibilityToggles({
  value,
  onChange,
}: {
  value: ProfileVisibility;
  onChange: (next: ProfileVisibility) => void;
}) {
  function setField(key: VisibilityKey, checked: boolean) {
    onChange({ ...value, [key]: checked });
  }

  return (
    <fieldset className="rounded-lg border border-slate-200 bg-slate-50/80 p-4 space-y-3">
      <legend className="text-sm font-medium text-slate-800 px-1">Privacy</legend>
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
            Uncheck to stay off the public directory. You can change this later on your profile. An
            admin still approves new members before they appear.
          </span>
        </span>
      </label>
      <p className="text-xs text-slate-500">Choose what others can see:</p>
      <div className="grid sm:grid-cols-2 gap-2">
        {VISIBILITY_FIELDS.map((field) => (
          <label key={field.key} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
            <input
              type="checkbox"
              checked={value[field.key]}
              onChange={(e) => setField(field.key, e.target.checked)}
              className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
            />
            {field.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
