import { Box, Grid, Stack, Typography, useTheme } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import SelectTimePicker from "./SelectTimePicker";
import OrderDateSummary from "./OrderDateSummary";
import WeeklyScheduleModal from "./WeeklyScheduleModal";
import { buildRepeatSelection, toRepeatDateTime } from "./repeatOrderUtils";
import RepeatOrderWarningBanner from "./RepeatOrderWarningBanner";

const DAY_INDEX = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
};

function countOccurrences(selectedDays, startDate, endDate) {
  if (!startDate || !endDate || selectedDays.length === 0) return null;
  const indices = selectedDays.map((d) => DAY_INDEX[d]);
  let count = 0;
  let cur = dayjs(startDate);
  const end = dayjs(endDate);
  while (!cur.isAfter(end)) {
    if (indices.includes(cur.day())) count++;
    cur = cur.add(1, "day");
  }
  return count;
}

const datesForRange = (selectedDays, startDate, endDate, time) => {
  const indices = selectedDays.map((d) => DAY_INDEX[d]);
  const out = [];
  let cur = dayjs(startDate).startOf("day");
  const end = dayjs(endDate).startOf("day");
  while (!cur.isAfter(end)) {
    if (indices.includes(cur.day())) {
      out.push(toRepeatDateTime(cur, time));
    }
    cur = cur.add(1, "day");
  }
  return out;
};

const datesForNextOccurrence = (selectedDays, time) => {
  const indices = selectedDays.map((d) => DAY_INDEX[d]);
  const today = dayjs().startOf("day");
  return indices.map((dayIndex) => {
    let diff = (dayIndex - today.day() + 7) % 7;
    if (diff === 0) diff = 7;
    return toRepeatDateTime(today.add(diff, "day"), time);
  });
};

export default function WeeklyOrder({ schedules, onDatesChange }) {
  const theme = useTheme();
  const { t } = useTranslation();

  const [selectedDays, setSelectedDays] = useState([]);
  const [repeatEveryWeek, setRepeatEveryWeek] = useState(false);
  const [dateRange, setDateRange] = useState([
    { startDate: null, endDate: null, key: "selection" },
  ]);
  const [modalOpen, setModalOpen] = useState(false);
  const [time, setTime] = useState(null);
  const [selection, setSelection] = useState(null);

  const { startDate, endDate } = dateRange[0];
  const daysLabel = selectedDays.length > 0 ? selectedDays.join(", ") : null;
  const totalCount =
    selection?.dates?.length ?? countOccurrences(selectedDays, startDate, endDate);

  const handleConfirm = ({
    selectedDays: days,
    repeatEveryWeek: repeat,
    dateRange: range,
  }) => {
    setSelectedDays(days);
    setRepeatEveryWeek(repeat);
    setDateRange(range);
  };

  useEffect(() => {
    if (!selectedDays.length || !time) {
      setSelection(null);
      onDatesChange?.(null);
      return;
    }
    const raw =
      repeatEveryWeek && startDate && endDate
        ? datesForRange(selectedDays, startDate, endDate, time)
        : datesForNextOccurrence(selectedDays, time);
    const result = buildRepeatSelection(raw, schedules);
    setSelection(result);
    onDatesChange?.(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDays, repeatEveryWeek, startDate, endDate, time, schedules]);

  const fieldWrapSx = {
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "10px",
    px: 2,
    height: "48px",
    display: "flex",
    alignItems: "center",
    gap: 1,
    cursor: "pointer",
    transition: "border-color 0.2s",
    "&:hover": { borderColor: theme.palette.neutral[500] },
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Stack spacing={0.75} mb={2.5}>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: "15px", md: "16px" },
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Select Date & Time")}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            color: theme.palette.neutral[500],
          }}
        >
          {t("Select your suitable date & time to Multiple this order")}
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        <Grid item xs={12} md={6}>
          <Stack spacing={1}>
            <Typography
              sx={{
                fontSize: { xs: "13px", md: "14px" },
                fontWeight: 500,
                color: theme.palette.neutral[1050],
              }}
            >
              {t("Select Days")}{" "}
              <Box component="span" sx={{ color: theme.palette.error.main }}>
                *
              </Box>
            </Typography>

            <Box sx={fieldWrapSx} onClick={() => setModalOpen(true)}>
              <Typography
                sx={{
                  flex: 1,
                  fontSize: { xs: "14px", md: "16px" },
                  color: daysLabel
                    ? theme.palette.neutral[1050]
                    : theme.palette.neutral[450],
                }}
              >
                {daysLabel || t("Ex: 20 Jul 26 – 20 Aug 26")}
              </Typography>
              <CalendarMonthIcon
                sx={{
                  fontSize: "20px",
                  color: theme.palette.neutral[500],
                  flexShrink: 0,
                }}
              />
            </Box>

            <WeeklyScheduleModal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              value={{ selectedDays, repeatEveryWeek, dateRange }}
              onConfirm={handleConfirm}
            />
          </Stack>
        </Grid>

        <Grid item xs={12} md={6}>
          <SelectTimePicker value={time} onChange={setTime} />
        </Grid>
      </Grid>

      {repeatEveryWeek && (
        <OrderDateSummary
          startDate={startDate}
          endDate={endDate}
          time={time}
          totalCount={totalCount}
        />
      )}
      <RepeatOrderWarningBanner selection={selection} />
    </Box>
  );
}
