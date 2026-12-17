const ORDER_STEP_DEFINITIONS = {
  delivered: {
    title: "Delivered",
    pendingText: {
      food: "Will enjoy your food",
      grocery: "Will receive your groceries",
      pharmacy: "Will receive your medicines",
      ecommerce: "Will receive your items",
      parcel: "Will receive your parcel",
      default: "Will receive your order",
    },
    getTime: (data) => data.delivered,
  },
  picked_up: {
    title: "Out For Delivery",
    pendingText: "After handover",
    getTime: (data) => data.picked_up,
    showMap: true,
  },
  handover: {
    title: "Order Handover",
    pendingText: "After preparation",
    getTime: (data) => data.handover,
  },
  processing: {
    title: "Preparing Item",
    pendingText: "Your items are being prepared",
    getTime: (data) => data.processing,
  },
  confirmed: {
    title: "Order Confirmed",
    getTime: (data) => data.confirmed,
  },
  accepted: {
    title: "Order Accepted",
    pendingText: "After order is placed",
    getTime: (data) => data.accepted,
  },
  pending: {
    title: "Order Placed",
    getTime: (data) => data.pending ?? data.created_at,
  },
};

const BOOKING_STEP_DEFINITIONS = {
  completed: { title: "Completed", pendingText: "Will enjoy your service" },
  ongoing: { title: "Ongoing", pendingText: "After confirmation" },
  confirmed: { title: "Booking Confirmed" },
  pending: { title: "Booking Placed" },
};

const BOOKING_STATUS_ORDER = ["pending", "confirmed", "ongoing", "completed"];

const STORE_ORDER_STEPS = [
  "delivered",
  "picked_up",
  "handover",
  "processing",
  "confirmed",
  "accepted",
  "pending",
];

const PARCEL_ORDER_STEPS = [
  "delivered",
  "picked_up",
  "confirmed",
  "accepted",
  "pending",
];

const SERVICE_BOOKING_STEPS = ["completed", "ongoing", "confirmed", "pending"];

export const MODULE_TRACK_STEPS = {
  food: STORE_ORDER_STEPS,
  grocery: STORE_ORDER_STEPS,
  pharmacy: STORE_ORDER_STEPS,
  ecommerce: STORE_ORDER_STEPS,
  parcel: PARCEL_ORDER_STEPS,
  service: SERVICE_BOOKING_STEPS,
};

const TAKE_AWAY_INVALID_STEPS = ["picked_up"];

const NO_CASCADE_STEPS = new Set(["accepted"]);

const MAP_VISIBLE_STATUSES = ["picked_up", "delivered"];

const resolvePendingText = (pendingText, moduleType) =>
  typeof pendingText === "object"
    ? pendingText[moduleType] ?? pendingText.default
    : pendingText;

const getOrderTrackSteps = (trackOrderData) => {
  const moduleType =
    trackOrderData.module_type ?? trackOrderData.module?.module_type;
  const invalidSteps =
    trackOrderData.order_type === "take_away" ? TAKE_AWAY_INVALID_STEPS : [];

  const stepKeys = MODULE_TRACK_STEPS[moduleType] ?? STORE_ORDER_STEPS;

  const steps = stepKeys
    .filter((key) => !invalidSteps.includes(key))
    .map((key) => {
      const definition = ORDER_STEP_DEFINITIONS[key];
      return {
        key,
        title: definition.title,
        pendingText: resolvePendingText(definition.pendingText, moduleType),
        showMap: definition.showMap,
        time: definition.getTime(trackOrderData),
      };
    });

  return steps
    .map((step, index) => {
      const reached = NO_CASCADE_STEPS.has(step.key)
        ? Boolean(step.time)
        : steps.slice(0, index + 1).some((laterStep) => laterStep.time);
      // The map (delivery man's route) only appears once the order is out for
      // delivery; on earlier statuses there is nothing to track yet.
      const outForDelivery =
        reached || MAP_VISIBLE_STATUSES.includes(trackOrderData.order_status);
      return {
        ...step,
        reached,
        showMap: Boolean(step.showMap) && outForDelivery,
      };
    })
    .filter((step) => step.reached);
};

const hasServiceLocation = (booking) =>
  Number.isFinite(parseFloat(booking.service_location?.lat)) &&
  Number.isFinite(parseFloat(booking.service_location?.lng));

const getBookingTrackSteps = (booking) => {
  const history = booking.status_history ?? {};
  const currentIndex = BOOKING_STATUS_ORDER.indexOf(booking.booking_status);

  return MODULE_TRACK_STEPS.service
    .map((key) => ({
      key,
      ...BOOKING_STEP_DEFINITIONS[key],
      showMap: key === "ongoing" && hasServiceLocation(booking),
      time: key === "pending" ? history.pending ?? booking.created_at : history[key],
      reached:
        key === "pending" ||
        Boolean(history[key]) ||
        currentIndex >= BOOKING_STATUS_ORDER.indexOf(key),
    }))
    .filter((step) => step.reached);
};

export const getTrackSteps = ({
  isBooking,
  trackOrderData,
  booking,
  isParentRepeatBooking,
}) => {
  if (isBooking) {
    return booking && !isParentRepeatBooking ? getBookingTrackSteps(booking) : [];
  }
  return trackOrderData ? getOrderTrackSteps(trackOrderData) : [];
};
