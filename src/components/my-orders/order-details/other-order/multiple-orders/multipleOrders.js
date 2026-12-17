import dayjs from "dayjs";

const FINISHED_STATUSES =["completed", "canceled", "cancelled"];
const ONGOING_STATUS = "ongoing";
const ON_HOLD_STATUS = "on_hold";
const PENDING_STATUS = "pending";

const statusOf = (item) => (item.booking_status ?? "").toLowerCase();

const isFinished = (item) => FINISHED_STATUSES.includes(statusOf(item));

export const isCanceled = (item) =>
  isFinished(item) && statusOf(item) !== "completed";

export const isCompleted = (item) => statusOf(item) === "completed";

export const isCancelable = (item) => statusOf(item) === PENDING_STATUS;

export const canViewDetails = (item) => statusOf(item) !== PENDING_STATUS;

const bySchedule = (a, b) =>
  dayjs(a.schedule_at).valueOf() - dayjs(b.schedule_at).valueOf() ||
  a.id - b.id;

const groupOrders = (items, { next: providedNext } = {}) => {
  const open = items.filter((item) => !isFinished(item)).sort(bySchedule);
  const ongoing = open.find((item) => statusOf(item) === ONGOING_STATUS) ?? null;
  const upcoming = open.filter((item) => item !== ongoing);
  const hasNextOverride = providedNext !== undefined;
  const next = hasNextOverride
    ? providedNext
    : upcoming.find((item) => statusOf(item) !== ON_HOLD_STATUS) ?? null;
  const following = upcoming.filter(
    (item) => item !== next && !(next && item.id === next.id)
  );
  return {
    ongoing,
    next,
    following,
    completed: items.filter(isCompleted).sort(bySchedule),
    canceled: items.filter(isCanceled).sort(bySchedule),
  };
};

export const getOrderSlides = ({
  ongoing,
  next,
  following,
  completed,
  canceled,
}) =>
  [
    ongoing && { item: ongoing, tone: "ongoing", label: "Ongoing Order" },
    next && { item: next, tone: "next", label: "Next Order" },
    ...following.map((item) => ({
      item,
      tone: "following",
      label: "Following Order",
    })),
    ...completed.map((item) => ({
      item,
      tone: "completed",
      label: "Completed Order",
    })),
    ...canceled.map((item) => ({
      item,
      tone: "canceled",
      label: "Canceled Order",
    })),
  ].filter(Boolean);

const REPEAT_LOG_GROUP_TO_BOOKING_STATUS = {
  ongoing: "ongoing",
  upcoming: "pending",
  completed: "completed",
  canceled: "canceled",
};

const normalizePharmacyRepeatOrder = (order, repeatLog) => ({
  id: order.id,
  display_id: order.display_id,
  booking_status:
    REPEAT_LOG_GROUP_TO_BOOKING_STATUS[order.group] ?? order.group,
  schedule_at: order.schedule_at,
  order_status: order.order_status,
  order_amount: order.order_amount,
  payment_status: order.payment_status,
  delivery_man: order.delivery_man,
  isSeriesRoot: order.id === repeatLog?.repeat_order_id,
  module_type: "pharmacy",
  order_attachment_full_url: order.order_attachment_full_url,
  delivery_instruction: order.delivery_instruction,
});

const normalizePharmacyRepeatOrders = (repeatLog) =>
  (repeatLog?.orders ?? []).map((order) =>
    normalizePharmacyRepeatOrder(order, repeatLog)
  );

const resolveNextUpcoming = (repeatLog, normalizedItems) => {
  const nextUpcoming = repeatLog?.next_upcoming;
  if (!nextUpcoming) return null;
  const matched = normalizedItems.find((item) => item.id === nextUpcoming.id);
  return matched ?? normalizePharmacyRepeatOrder(nextUpcoming, repeatLog);
};

export const getMultipleOrders = ({ isBooking, booking, repeatLog }) => {
  const items = isBooking
    ? booking?.repeat_log ?? []
    : normalizePharmacyRepeatOrders(repeatLog);

  let groups;
  if (isBooking) {
    groups = groupOrders(items);
  } else {
    const resolvedNext = resolveNextUpcoming(repeatLog, items);
    const open = items.filter((item) => !isFinished(item)).sort(bySchedule);
    const ongoing =
      open.find((item) => statusOf(item) === ONGOING_STATUS) ?? null;
    const next =
      resolvedNext && ongoing && resolvedNext.id === ongoing.id
        ? null
        : resolvedNext;
    groups = groupOrders(items, { next });
  }
  const hasOrders =
    groups.ongoing ||
    groups.next ||
    groups.following.length > 0 ||
    groups.completed.length > 0 ||
    groups.canceled.length > 0;
  return hasOrders
    ? {
        groups,
        items,
        isMock: false,
        count: isBooking ? items.length : (repeatLog?.total_orders ?? items.length),
        repeatType: isBooking ? null : (repeatLog?.repeat_type ?? null),
        canCancel: isBooking ? null : (repeatLog?.can_cancel ?? null),
      }
    : null;
};
