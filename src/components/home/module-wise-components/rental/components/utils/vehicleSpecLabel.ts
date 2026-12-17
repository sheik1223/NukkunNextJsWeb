// Translation keys for vehicle spec values the API sends raw (`type`,
// `transmission_type`, `fuel_type`), e.g. `full_size` → "Full Size".
const SPEC_LABELS: Record<string, string> = {
  affordable: "Affordable",
  compact: "Compact",
  executives: "Executives",
  family: "Family",
  full_size: "Full Size",
  luxury: "Luxury",
  automatic: "Automatic",
  semi_automatic: "Semi-automatic",
  manual: "Manual",
  dual_clutch: "Dual Clutch",
  continuously_variable: "Continuously Variable",
  cng: "CNG",
  diesel: "Diesel",
  electric: "Electric",
  jet_fuel: "Jet Fuel",
  octan: "Octan",
  petrol: "Petrol",
};

// A value the list doesn't know yet still reads as words: "new_value" →
// "New Value" (all underscores, not just the first).
const humanize = (value: string) =>
  value
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/** The translated label for a raw vehicle spec value. */
export const vehicleSpecLabel = (
  value: string | null | undefined,
  t: (key: string) => string
): string => {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  return t(SPEC_LABELS[raw.toLowerCase()] ?? humanize(raw));
};
