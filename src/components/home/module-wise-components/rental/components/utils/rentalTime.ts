import dayjs from "dayjs";

// A trip may start up to this long ago, so "now" stays valid while the customer
// goes from picking it to confirming the booking.
export const PAST_GRACE_MINUTES = 10;

/** True when a trip start is too far in the past to search or book with. */
export const isPastRentalTime = (value: unknown) => {
  if (!value) return false;
  const time = dayjs(value as dayjs.ConfigType);
  return (
    time.isValid() &&
    time.isBefore(dayjs().subtract(PAST_GRACE_MINUTES, "minute"))
  );
};
