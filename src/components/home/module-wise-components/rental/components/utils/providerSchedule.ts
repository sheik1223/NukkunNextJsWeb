interface ProviderScheduleFields {
  schedule_order?: boolean | number | string | null;
}

const isOff = (value: boolean | number | string) =>
  value === false || value === 0 || value === "0" || value === "false";

/**
 * True when the provider takes trips for a later time, not only "now".
 * The provider's "Scheduled Trip" setting is saved as `schedule_order`;
 * `schedule_booking` is a service-module field that stays on for every
 * rental provider, so it is not read here. A missing flag allows scheduling.
 */
export const providerAllowsSchedule = (
  provider: ProviderScheduleFields | null | undefined
): boolean => {
  const flag = provider?.schedule_order;
  return flag == null || flag === "" || !isOff(flag);
};
