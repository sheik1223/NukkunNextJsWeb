// One name per trip type on every rental screen (QA HS-RW-001): the home
// card's "Hour Wise / Day Wise / Month Wise / One Way / Round Way".
// Keys cover the API values (`monthly`, legacy `distance_wise`) and the
// search form's `month_wise`.
export const RENTAL_TRIP_TYPE_LABELS: Record<string, string> = {
  hourly: "Hour Wise",
  day_wise: "Day Wise",
  monthly: "Month Wise",
  month_wise: "Month Wise",
  one_way: "One Way",
  round_way: "Round Way",
  distance_wise: "One Way",
};

/** Untranslated label for a trip type (pass it through `t`). */
export const rentalTripTypeLabel = (type?: string | null): string =>
  (type && RENTAL_TRIP_TYPE_LABELS[type]) || "Hour Wise";
