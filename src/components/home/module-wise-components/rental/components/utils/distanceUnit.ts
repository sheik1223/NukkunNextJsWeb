interface DistanceUnitConfig {
  distance_unit?: string | null;
  distance_unit_label?: string | null;
}

// Translation keys for the platform's distance unit (`config.distance_unit`).
const KILOMETERS = {
  short: "km",
  plural: "Kilometers",
  rate: "/km",
  perUnit: "per km",
  fareTitle: "Fare Per Kilometer",
  fareSubtitle: "Fare per kilometer",
  fareHint: "Your trip fare will be calculated based on per kilometer",
};

const MILES: typeof KILOMETERS = {
  short: "mi",
  plural: "Miles",
  rate: "/mi",
  perUnit: "per mi",
  fareTitle: "Fare Per Mile",
  fareSubtitle: "Fare per mile",
  fareHint: "Your trip fare will be calculated based on per mile",
};

export const distanceUnitText = (config?: DistanceUnitConfig | null) => {
  const keys = config?.distance_unit === "mi" ? MILES : KILOMETERS;
  return { ...keys, short: config?.distance_unit_label || keys.short };
};
