"use client";

import {
  AGE_BANDS,
  DEMOGRAPHICS_CONSENT,
  ETHNICITY_OPTIONS,
  GENDER_OPTIONS,
  YES_NO_PREFER,
  type DemographicsAnswers,
  type EthnicityOption,
} from "@/lib/demographics";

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

export default function DemographicsFields({
  value,
  onChange,
  required = false,
}: {
  value: DemographicsAnswers;
  onChange: (next: DemographicsAnswers) => void;
  required?: boolean;
}) {
  function toggleEthnicity(option: EthnicityOption) {
    if (option === "prefer_not") {
      onChange({ ...value, ethnicity_backgrounds: ["prefer_not"], ethnicity_other: "" });
      return;
    }
    const withoutPrefer = value.ethnicity_backgrounds.filter((item) => item !== "prefer_not");
    const next = withoutPrefer.includes(option)
      ? withoutPrefer.filter((item) => item !== option)
      : [...withoutPrefer, option];
    onChange({
      ...value,
      ethnicity_backgrounds: next,
      ethnicity_other: option === "other" && withoutPrefer.includes("other") ? "" : value.ethnicity_other,
    });
  }

  return (
    <fieldset className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <legend className="text-sm font-semibold text-cloud-dusk px-1">Impact Reporting</legend>
      <p className="text-xs text-slate-500 leading-relaxed">{DEMOGRAPHICS_CONSENT}</p>
      {required ? (
        <p className="text-xs text-slate-600">
          Every question here is required. Prefer not to specify counts. If you choose Other, add the
          short description. Use Show on directory to choose what appears publicly.
        </p>
      ) : (
        <p className="text-xs text-slate-600">
          If you choose Other, add the short description. Use Show on directory to choose what
          appears publicly.
        </p>
      )}

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Age</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {AGE_BANDS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="radio"
                name="age_band"
                value={option.value}
                checked={value.age_band === option.value}
                onChange={() => onChange({ ...value, age_band: option.value })}
                required={required}
                className="border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        <ShowToggle
          checked={value.show_age_band}
          onChange={(show_age_band) => onChange({ ...value, show_age_band })}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Ethnicity or Background (choose all that apply)</p>
        <div className="grid sm:grid-cols-2 gap-2" role="group" aria-required={required || undefined}>
          {ETHNICITY_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="checkbox"
                checked={value.ethnicity_backgrounds.includes(option.value)}
                onChange={() => toggleEthnicity(option.value)}
                className="rounded border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        {value.ethnicity_backgrounds.includes("other") && (
          <input
            type="text"
            value={value.ethnicity_other}
            onChange={(e) => onChange({ ...value, ethnicity_other: e.target.value })}
            required
            className="mt-2 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
            placeholder="Describe other ethnicity or background"
          />
        )}
        <ShowToggle
          checked={value.show_ethnicity}
          onChange={(show_ethnicity) => onChange({ ...value, show_ethnicity })}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Gender</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {GENDER_OPTIONS.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="radio"
                name="gender_identity"
                value={option.value}
                checked={value.gender_identity === option.value}
                onChange={() => onChange({ ...value, gender_identity: option.value })}
                required={required}
                className="border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        {value.gender_identity === "other" && (
          <input
            type="text"
            value={value.gender_other}
            onChange={(e) => onChange({ ...value, gender_other: e.target.value })}
            required
            className="mt-2 w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-gold-500"
            placeholder="Describe other gender"
          />
        )}
        <ShowToggle
          checked={value.show_gender}
          onChange={(show_gender) => onChange({ ...value, show_gender })}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">Newcomer to Canada (lived in Canada under 5 years)</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {YES_NO_PREFER.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="radio"
                name="newcomer_status"
                value={option.value}
                checked={value.newcomer_status === option.value}
                onChange={() => onChange({ ...value, newcomer_status: option.value })}
                required={required}
                className="border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        <ShowToggle
          checked={value.show_newcomer}
          onChange={(show_newcomer) => onChange({ ...value, show_newcomer })}
        />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700 mb-2">
          Small Business Owner or Freelancer Who Runs Their Own Business
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          {YES_NO_PREFER.map((option) => (
            <label key={option.value} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
              <input
                type="radio"
                name="business_owner_status"
                value={option.value}
                checked={value.business_owner_status === option.value}
                onChange={() => onChange({ ...value, business_owner_status: option.value })}
                required={required}
                className="border-slate-300 text-gold-600 focus:ring-gold-500"
              />
              {option.label}
            </label>
          ))}
        </div>
        <ShowToggle
          checked={value.show_business_owner}
          onChange={(show_business_owner) => onChange({ ...value, show_business_owner })}
        />
      </div>
    </fieldset>
  );
}
