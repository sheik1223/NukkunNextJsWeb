import dayjs from "dayjs";

export const REPEAT_DATE_FORMAT = "YYYY-MM-DD HH:mm:ss";

export const toRepeatDateTime = (date, time) => {
  const base = dayjs(date);
  if (!base.isValid()) return null;
  const parsedTime = time ? dayjs(time, "hh:mm A") : null;
  const withTime =
    parsedTime && parsedTime.isValid()
      ? base
          .hour(parsedTime.hour())
          .minute(parsedTime.minute())
          .second(0)
      : base;
  return withTime.format(REPEAT_DATE_FORMAT);
};

export const checkStoreSchedule = (dateTimeStr, schedules) => {
  if (!schedules?.length) return { available: false, reason: "no_schedule" };
  const dt = dayjs(dateTimeStr, REPEAT_DATE_FORMAT);
  if (!dt.isValid()) return { available: false, reason: "invalid_date" };
  const daySlots = schedules.filter((s) => Number(s?.day) === dt.day());
  if (!daySlots.length) return { available: false, reason: "closed_day" };
  const minutes = dt.hour() * 60 + dt.minute();
  const inAnySlot = daySlots.some((slot) => {
    const open = dayjs(slot?.opening_time, "HH:mm:ss");
    const close = dayjs(slot?.closing_time, "HH:mm:ss");
    if (!open.isValid() || !close.isValid()) return false;
    const openMin = open.hour() * 60 + open.minute();
    const closeMin = close.hour() * 60 + close.minute();
    return minutes >= openMin && minutes <= closeMin;
  });
  return inAnySlot ? { available: true } : { available: false, reason: "closed_time" };
};

export const buildRepeatSelection = (rawDateTimes, schedules) => {
  const now = dayjs();
  const deduped = Array.from(new Set(rawDateTimes.filter(Boolean))).sort();
  const future = deduped.filter((dt) => dayjs(dt, REPEAT_DATE_FORMAT).isAfter(now));
  const pastFilteredCount = deduped.length - future.length;

  const invalidEntries = future.reduce((acc, dt) => {
    const check = checkStoreSchedule(dt, schedules);
    if (!check.available) {
      acc.push({ dateTime: dt, reason: check.reason });
    }
    return acc;
  }, []);

  return {
    dates: future,
    conflictCount: invalidEntries.length,
    invalidEntries,
    pastFilteredCount,
  };
};
