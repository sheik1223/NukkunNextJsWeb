import React, { useEffect, useMemo, useRef, useState } from "react";
import { alpha, Box, Button, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import dayjs, { Dayjs } from "dayjs";
import { toast } from "react-hot-toast";
import CustomModal from "components/modal";
import { PAST_GRACE_MINUTES } from "../utils/rentalTime";

interface RentalDateTimeModalProps {
  open: boolean;
  value?: Dayjs | null;
  // Range mode (round trips): a second date/time is picked as the end.
  mode?: "single" | "range";
  endValue?: Dayjs | null;
  // The trip starts now (provider without scheduled booking): only the
  // return can be picked; the start date and time can't be changed.
  startLocked?: boolean;
  onClose: () => void;
  onConfirm: (start: Dayjs, end?: Dayjs) => void;
}

type Period = "AM" | "PM";
interface TimeDraft { hour12: number; minute: number; period: Period }

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const HOURS = ["12", ...Array.from({ length: 11 }, (_, i) => String(i + 1).padStart(2, "0"))];
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const PERIODS: Period[] = ["AM", "PM"];

const to24h = (hour12: number, period: Period) =>
  period === "AM" ? hour12 % 12 : (hour12 % 12) + 12;

const compose = (date: Dayjs, time: TimeDraft) =>
  date.hour(to24h(time.hour12, time.period)).minute(time.minute).second(0).millisecond(0);

const timeOf = (value: Dayjs): TimeDraft => ({
  hour12: value.hour() % 12 === 0 ? 12 : value.hour() % 12,
  minute: value.minute(),
  period: value.hour() >= 12 ? "PM" : "AM",
});

interface TimeColumnsProps {
  time: TimeDraft;
  onChange: (next: TimeDraft) => void;
  isDisabled: (candidate: TimeDraft) => boolean;
  height: { xs: string; md: string };
  active: boolean;
}

// Hour / minute / AM-PM lists (Figma "Time Picker"); the selected hour and
// minute are centred inside their own columns when the modal opens.
const TimeColumns = ({ time, onChange, isDisabled, height, active }: TimeColumnsProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const hourColumnRef = useRef<HTMLDivElement | null>(null);
  const minuteColumnRef = useRef<HTMLDivElement | null>(null);
  const hourRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const minuteRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!active) return;
    const centre = (column: HTMLDivElement | null, item: HTMLButtonElement | null) => {
      if (!column || !item) return;
      column.scrollTop = item.offsetTop - column.clientHeight / 2 + item.clientHeight / 2;
    };
    const timer = setTimeout(() => {
      centre(hourColumnRef.current, hourRefs.current[time.hour12]);
      centre(minuteColumnRef.current, minuteRefs.current[time.minute]);
    }, 50);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const textDefault = theme.palette.neutral[1050];
  const textTertiary = theme.palette.neutral[450];

  const buttonSx = (selected: boolean, disabled: boolean) => ({
    width: "100%",
    height: "36px",
    px: 2,
    py: 1,
    borderRadius: "4px",
    border: 0,
    flexShrink: 0,
    fontFamily: "inherit",
    fontSize: "14px",
    fontWeight: selected ? 600 : 400,
    lineHeight: 1.2,
    letterSpacing: "-0.42px",
    cursor: disabled ? "default" : "pointer",
    backgroundColor: selected ? theme.palette.primary.main : "transparent",
    color: selected ? theme.palette.common.white : disabled ? textTertiary : textDefault,
    transition: "background-color 0.15s ease",
    "&:hover": {
      backgroundColor: selected
        ? theme.palette.primary.main
        : disabled
        ? "transparent"
        : theme.palette.background.paper,
    },
  });

  const columnSx = (last: boolean) => ({
    position: "relative",
    flex: 1,
    minWidth: 0,
    p: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    overflowY: "auto",
    borderRight: last ? 0 : `1px solid ${theme.palette.divider}`,
    scrollbarWidth: "none",
    "&::-webkit-scrollbar": { display: "none" },
  });

  return (
    <Stack
      direction="row"
      sx={{
        height,
        flexShrink: 0,
        backgroundColor: theme.palette.background.secondary,
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      <Box ref={hourColumnRef} sx={columnSx(false)}>
        {HOURS.map((label, index) => {
          const hour12 = index === 0 ? 12 : index;
          const candidate = { ...time, hour12 };
          const disabled = isDisabled(candidate);
          return (
            <Box
              key={label}
              component="button"
              type="button"
              ref={(el: HTMLButtonElement | null) => {
                hourRefs.current[hour12] = el;
              }}
              disabled={disabled}
              onClick={() => onChange(candidate)}
              sx={buttonSx(time.hour12 === hour12, disabled)}
            >
              {label}
            </Box>
          );
        })}
      </Box>
      <Box ref={minuteColumnRef} sx={columnSx(false)}>
        {MINUTES.map((label, minute) => {
          const candidate = { ...time, minute };
          const disabled = isDisabled(candidate);
          return (
            <Box
              key={label}
              component="button"
              type="button"
              ref={(el: HTMLButtonElement | null) => {
                minuteRefs.current[minute] = el;
              }}
              disabled={disabled}
              onClick={() => onChange(candidate)}
              sx={buttonSx(time.minute === minute, disabled)}
            >
              {label}
            </Box>
          );
        })}
      </Box>
      <Box sx={columnSx(true)}>
        {PERIODS.map((period) => {
          const candidate = { ...time, period };
          const disabled = isDisabled(candidate);
          return (
            <Box
              key={period}
              component="button"
              type="button"
              disabled={disabled}
              onClick={() => onChange(candidate)}
              sx={buttonSx(time.period === period, disabled)}
            >
              {t(period)}
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
};

// Figma "Start Date & Time- Picker": month calendar on the left, time lists on
// the right (two of them in range mode), Cancel + Confirm Dates at the bottom.
const RentalDateTimeModal = ({
  open,
  value,
  mode = "single",
  endValue,
  startLocked = false,
  onClose,
  onConfirm,
}: RentalDateTimeModalProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const isRange = mode === "range";

  const [viewMonth, setViewMonth] = useState<Dayjs>(() => dayjs().startOf("month"));
  const [draftDate, setDraftDate] = useState<Dayjs>(() => dayjs().startOf("day"));
  const [draftEnd, setDraftEnd] = useState<Dayjs | null>(null);
  const [startTime, setStartTime] = useState<TimeDraft>(() => timeOf(dayjs()));
  const [endTime, setEndTime] = useState<TimeDraft>(() => timeOf(dayjs()));

  // Re-seed the drafts from the current values every time the modal opens.
  useEffect(() => {
    if (!open) return;
    const base =
      !startLocked && value && dayjs(value).isValid() ? dayjs(value) : dayjs();
    const end = isRange && endValue && dayjs(endValue).isValid() ? dayjs(endValue) : null;
    setViewMonth(base.startOf("month"));
    setDraftDate(base.startOf("day"));
    setStartTime(timeOf(base));
    setDraftEnd(end ? end.startOf("day") : null);
    setEndTime(timeOf(end ?? base));
  }, [open, value, endValue, isRange, startLocked]);

  const today = dayjs().startOf("day");
  const earliest = dayjs().subtract(PAST_GRACE_MINUTES, "minute");
  const canGoPrev = viewMonth.isAfter(today.startOf("month"));
  const startDateTime = compose(draftDate, startTime);

  // Six Monday-first rows so the calendar keeps a stable height.
  const cells = useMemo(() => {
    const first = viewMonth.startOf("month");
    const offset = (first.day() + 6) % 7;
    const start = first.subtract(offset, "day");
    return Array.from({ length: 42 }, (_, i) => start.add(i, "day"));
  }, [viewMonth]);

  // Past days never; with an instant-only provider a single-date trip starts
  // today, so later days are off too (a round way still picks its return day).
  const isDayDisabled = (cell: Dayjs) =>
    cell.isBefore(today, "day") ||
    (startLocked && !isRange && !cell.isSame(today, "day"));

  const isStartDisabled = (candidate: TimeDraft) =>
    startLocked || compose(draftDate, candidate).isBefore(earliest);
  const isEndDisabled = (candidate: TimeDraft) =>
    !draftEnd || !compose(draftEnd, candidate).isAfter(startDateTime);

  const handleDayClick = (cell: Dayjs) => {
    if (!isRange) {
      if (!startLocked) setDraftDate(cell);
      return;
    }
    // A fixed start: every day picked is the return day.
    if (startLocked) {
      if (!cell.isBefore(draftDate, "day")) setDraftEnd(cell);
      return;
    }
    // First click (or a click before the start) restarts the range.
    if (draftEnd || cell.isBefore(draftDate, "day")) {
      setDraftDate(cell);
      setDraftEnd(null);
      return;
    }
    setDraftEnd(cell);
  };

  const handleConfirm = () => {
    // A fixed start is "now" at the moment of confirming, so a picker left
    // open for a while can't fail on a start the user can't change.
    const start = startLocked ? dayjs() : startDateTime;
    if (start.isBefore(earliest)) {
      toast.error(t("Please select a future time"));
      return;
    }
    if (!isRange) {
      onConfirm(start);
      onClose();
      return;
    }
    if (!draftEnd) {
      toast.error(t("Please select an end date"));
      return;
    }
    const endDateTime = compose(draftEnd, endTime);
    if (!endDateTime.isAfter(start)) {
      toast.error(t("End time must be after start time"));
      return;
    }
    onConfirm(start, endDateTime);
    onClose();
  };

  const textDefault = theme.palette.neutral[1050];
  const textSecondary = theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500];
  const textTertiary = theme.palette.neutral[450];
  const borderDefault = theme.palette.customColor?.tagBg ?? theme.palette.divider;

  const dayCellSx = (cell: Dayjs) => {
    const disabled = isDayDisabled(cell);
    const isStart = cell.isSame(draftDate, "day");
    const isEnd = !!draftEnd && cell.isSame(draftEnd, "day");
    const inRange =
      isRange && !!draftEnd && cell.isAfter(draftDate, "day") && cell.isBefore(draftEnd, "day");
    const selected = isStart || isEnd;
    return {
      height: { xs: "40px", md: "42px" },
      minWidth: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "6px",
      border: 0,
      p: 0,
      fontFamily: "inherit",
      fontSize: "16px",
      fontWeight: 400,
      lineHeight: 1.1,
      letterSpacing: "-0.48px",
      cursor: disabled ? "default" : "pointer",
      backgroundColor: selected
        ? theme.palette.primary.main
        : inRange
        ? alpha(theme.palette.primary.main, 0.12)
        : disabled
        ? theme.palette.background.default
        : theme.palette.background.paper,
      color: selected
        ? theme.palette.common.white
        : inRange
        ? theme.palette.primary.main
        : disabled
        ? textTertiary
        : textDefault,
      transition: "background-color 0.15s ease",
      "&:hover": {
        backgroundColor: selected
          ? theme.palette.primary.main
          : disabled
          ? theme.palette.background.default
          : inRange
          ? alpha(theme.palette.primary.main, 0.2)
          : theme.palette.background.secondary,
      },
    };
  };

  const navButtonSx = (disabled: boolean) => ({
    p: 0.5,
    color: disabled ? textTertiary : textSecondary,
    "&.Mui-disabled": { color: textTertiary },
  });

  const timeHeadingSx = {
    textAlign: "center",
    fontSize: "16px",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.48px",
    color: textDefault,
    textTransform: "capitalize",
  };

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="712px">
      <Box
        sx={{
          position: "relative",
          backgroundColor: theme.palette.background.paper,
          borderRadius: { xs: "16px 16px 0 0", md: "20px" },
        }}
      >
        <IconButton
          aria-label={t("Close")}
          onClick={onClose}
          sx={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 44,
            height: 44,
            borderRadius: "16px",
            color: textDefault,
            zIndex: 1,
          }}
        >
          <i className="fi fi-rr-cross-circle" style={{ fontSize: "20px", lineHeight: 1, display: "flex" }} />
        </IconButton>

        <Stack sx={{ gap: "20px", px: { xs: 2, md: 3 }, pt: { xs: 2, md: 3 } }}>
          <Stack sx={{ gap: "4px", pr: 5 }}>
            <Typography
              component="h2"
              sx={{
                fontSize: "18px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.54px",
                color: textDefault,
              }}
            >
              {t(isRange ? "Select Start & Return Date & Time" : "Select Start Date & Time")}
            </Typography>
            <Typography
              sx={{ fontSize: "14px", fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.42px", color: textSecondary }}
            >
              {t("Choose your preferable date & time")}
            </Typography>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} sx={{ gap: "20px", alignItems: "stretch" }}>
            {/* Calendar */}
            <Box
              sx={{
                width: { xs: "100%", md: "402px" },
                flexShrink: 0,
                boxSizing: "border-box",
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${borderDefault}`,
                borderRadius: "12px",
                px: { xs: "12px", md: "15px" },
                py: "20px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="center" sx={{ gap: "32px" }}>
                <IconButton
                  aria-label={t("Previous month")}
                  disabled={!canGoPrev}
                  onClick={() => setViewMonth((m) => m.subtract(1, "month"))}
                  sx={navButtonSx(!canGoPrev)}
                >
                  <i
                    className={theme.direction === "rtl" ? "fi fi-rr-angle-small-right" : "fi fi-rr-angle-small-left"}
                    style={{ fontSize: "16px", lineHeight: 1, display: "flex" }}
                  />
                </IconButton>
                <Typography
                  sx={{
                    fontSize: "18px",
                    fontWeight: 700,
                    lineHeight: 1.1,
                    letterSpacing: "-0.54px",
                    color: textDefault,
                    minWidth: "120px",
                    textAlign: "center",
                  }}
                >
                  {viewMonth.format("MMMM YYYY")}
                </Typography>
                <IconButton
                  aria-label={t("Next month")}
                  onClick={() => setViewMonth((m) => m.add(1, "month"))}
                  sx={navButtonSx(false)}
                >
                  <i
                    className={theme.direction === "rtl" ? "fi fi-rr-angle-small-left" : "fi fi-rr-angle-small-right"}
                    style={{ fontSize: "16px", lineHeight: 1, display: "flex" }}
                  />
                </IconButton>
              </Stack>

              <Box
                sx={{
                  width: "100%",
                  maxWidth: "342px",
                  display: "grid",
                  gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                  columnGap: { xs: "4px", md: "8px" },
                  rowGap: "8px",
                }}
              >
                {WEEKDAYS.map((day, index) => (
                  <Typography
                    key={`${day}-${index}`}
                    sx={{
                      textAlign: "center",
                      py: "12px",
                      fontSize: "16px",
                      fontWeight: 400,
                      lineHeight: 1.1,
                      letterSpacing: "-0.48px",
                      color: textSecondary,
                      textTransform: "capitalize",
                    }}
                  >
                    {t(day)}
                  </Typography>
                ))}
                {cells.map((cell) => {
                  return (
                    <Box
                      key={cell.format("YYYY-MM-DD")}
                      component="button"
                      type="button"
                      disabled={isDayDisabled(cell)}
                      onClick={() => handleDayClick(cell)}
                      sx={dayCellSx(cell)}
                    >
                      {cell.date()}
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Time (Figma: bordered 242px box; the lists fill the calendar height) */}
            <Stack
              sx={{
                width: { xs: "100%", md: "242px" },
                flexShrink: 0,
                boxSizing: "border-box",
                border: `1px solid ${borderDefault}`,
                borderRadius: "12px",
                px: "20px",
                pt: "16px",
                pb: "20px",
                gap: "20px",
              }}
            >
              <Stack sx={{ gap: "8px" }}>
                <Typography sx={timeHeadingSx}>{t("Start Time")}</Typography>
                {startLocked && (
                  <Typography sx={{ fontSize: "12px", lineHeight: 1.3, color: textSecondary }}>
                    {t("This provider takes instant trips only. Your trip starts now.")}
                  </Typography>
                )}
                <TimeColumns
                  time={startTime}
                  onChange={setStartTime}
                  isDisabled={isStartDisabled}
                  height={isRange ? { xs: "160px", md: "124px" } : { xs: "240px", md: "297px" }}
                  active={open}
                />
              </Stack>
              {isRange && (
                <Stack sx={{ gap: "8px" }}>
                  <Typography sx={timeHeadingSx}>{t("Return Time")}</Typography>
                  <TimeColumns
                    time={endTime}
                    onChange={setEndTime}
                    isDisabled={isEndDisabled}
                    height={{ xs: "160px", md: "124px" }}
                    active={open && !!draftEnd}
                  />
                </Stack>
              )}
            </Stack>
          </Stack>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          sx={{ gap: "20px", px: { xs: 2, md: 3 }, py: "18px", mt: { xs: 0, md: "4px" } }}
        >
          <Button
            variant="contained"
            onClick={onClose}
            sx={{
              flex: 1,
              height: "40px",
              px: 2,
              borderRadius: "12px",
              backgroundColor: theme.palette.background.secondary,
              color: textDefault,
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              boxShadow: "none",
              "&:hover": { backgroundColor: theme.palette.background.secondary, boxShadow: "none" },
            }}
          >
            {t("Cancel")}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirm}
            sx={{
              flex: 1,
              height: "40px",
              px: 2.5,
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {/* One date confirms as "Confirm" (QA HS-RW-006). */}
            {t(isRange ? "Confirm Dates" : "Confirm")}
          </Button>
        </Stack>
      </Box>
    </CustomModal>
  );
};

export default RentalDateTimeModal;
