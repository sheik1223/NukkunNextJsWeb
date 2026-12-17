const CUSTOM_REPEAT_TYPE = "custom";

export const getCustomOrderSchedule = ({
  isBooking,
  booking,
  orderModuleType,
  multipleOrders,
}) => {
  if (isBooking) {
    const items = booking?.repeat_log ?? [];
    const isCustomBooking =
      booking?.multi_booking_type?.toLowerCase() === CUSTOM_REPEAT_TYPE;
    return isCustomBooking && items.length > 0
      ? { items, isMock: false }
      : null;
  }
  const isCustomOrder =
    orderModuleType === "pharmacy" &&
    multipleOrders?.repeatType?.toLowerCase() === CUSTOM_REPEAT_TYPE;
  return isCustomOrder && multipleOrders?.items?.length > 0
    ? { items: multipleOrders.items, isMock: false }
    : null;
};
