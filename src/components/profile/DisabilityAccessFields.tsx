"use client";

import {
  ACCESSIBILITY_NEEDS,
  DISABLED_IDENTITY,
  DISABILITY_ACCESS_CONSENT,
  DISABILITY_KINDS,
  type AccessibilityNeed,
  type DisabilityAccessAnswers,
  type DisabilityKind,
} from "@/lib/disability-access";

function ShowToggle({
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

function toggleExclusive<T extends string>(
  current: T[],
  option: T,
  exclusive: readonly T[]
): T[] {
  if (exclusive.includes(option)) return [option];
  const withoutExclusive = current.filter((item) => !exclusive.includes(item));
  return withoutExclusive.includes(option)
    ? withoutExclusive.filter((item) => item !== option)
    : [...withoutExclusive, option];
}

export default function DisabilityAccessFields({
  value,
  onChange,
  required = false,
}: {
  value: DisabilityAccessAnswers;
  onChange: (next: DisabilityAccessAnswers) => void;
  required?: boolean;
}) {
  const showKinds = value.identifies_as_disabled === "yes";

  function toggleKind(option: DisabilityKind) {
    const next = toggleExclusive(value.disability_kinds, option, ["prefer_not"]);
    onChange({
      ...value,
      disability_kinds: next,
      disability_other: option === "other" && value.disability_kinds.includes("other") ? "" : value.disability_other,
    });
  }

  function toggleNeed(option: AccessibilityNeed) {
    const next = toggleExclusive(value.accessibility_needs, option, ["prefer_not", "none"]);
    onChange({
      ...value,
      accessibility_needs: next,
      accessibility_other: option === "other" && value.accessibility_needs.includes("other") ? "" : value.accessibility_other,
    });
  }

  return (
    <fieldset className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <legend className="text-sm font-semibold text-cloud-dusk px-1">Disability and Accessibility</legend>
      <p className="text-xs text-slate-500 leading-relaxed">{DISABILITY_ACCESS_CONSENT}</p>
      {required ? (
        <p className="text-xs text-slate-600">
          Every question here is required. Prefer not to answer counts. If you choose Other, add the
          short description. Use Show on directory to choose what appears publicly.
        </p>
      ) : (
        <p className="text-xs text-slate-600">
          If you choose Other, add the short description. Use Show on directory to choose what
          appears publicly.
        </p>
      )}

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Do you identify as a person with a disability?</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {DISABLED_IDENTITY.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="radio"
                name="identifies_as_disabled"
                value={option.value}
                checked={value.identifies_as_disabled === option.value}
                onChange={() =>
                  onChange({
                    ...value,
                    identifies_as_disabled: option.value,
                    disability_kinds: option.value === "yes" ? value.disability_kinds : [],
                    disability_other: option.value === "yes" ? value.disability_other : "",
                  })
                }
                required={required}
                className="border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      {showKinds && (
        <div>
          <p className="text-sm font-medium text-slate-700 mb-2">What Kind of Disability? (choose all that apply)</p>
          <div className="grid sm:grid-cols-2 gap-2" role="group" aria-required={required || undefined}>
            {DISABILITY_KINDS.map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={value.disability_kinds.includes(option.value)}
                  onChange={() => toggleKind(option.value)}
                  className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
                />
                {option.label}
              </label>
            ))}
          </div>
          {value.disability_kinds.includes("other") && (
            <input
              type="text"
              value={value.disability_other}
              onChange={(e) => onChange({ ...value, disability_other: e.target.value })}
              required
              className="mt-2 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
              placeholder="Describe other disability"
            />
          )}
        </div>
      )}

      <ShowToggle
        checked={value.show_disability}
        onChange={(show_disability) => onChange({ ...value, show_disability })}
      />

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Accessibility Needs (choose all that apply)</p>
        <div className="grid sm:grid-cols-2 gap-2" role="group" aria-required={required || undefined}>
          {ACCESSIBILITY_NEEDS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="checkbox"
                checked={value.accessibility_needs.includes(option.value)}
                onChange={() => toggleNeed(option.value)}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        {value.accessibility_needs.includes("other") && (
          <input
            type="text"
            value={value.accessibility_other}
            onChange={(e) => onChange({ ...value, accessibility_other: e.target.value })}
            required
            className="mt-2 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
            placeholder="Describe other accessibility needs"
          />
        )}
        <ShowToggle
          checked={value.show_accessibility_needs}
          onChange={(show_accessibility_needs) => onChange({ ...value, show_accessibility_needs })}
        />
      </div>
    </fieldset>
  );
}
