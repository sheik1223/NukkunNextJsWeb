import { Box, Grid, Stack, Typography, alpha, useTheme } from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import SelectTimePicker from "./SelectTimePicker";
import MonthlyScheduleModal from "./MonthlyScheduleModal";
import { buildRepeatSelection, toRepeatDateTime } from "./repeatOrderUtils";
import RepeatOrderWarningBanner from "./RepeatOrderWarningBanner";

const MONTH_INDEX = {
  January: 0,
  February: 1,
  March: 2,
  April: 3,
  May: 4,
  June: 5,
  July: 6,
  August: 7,
  September: 8,
  October: 9,
  November: 10,
  December: 11,
};

const datesForMonths = (selectedMonths, dayOfMonth, time) => {
  if (!dayOfMonth) return [];
  const now = dayjs();
  const out = [];
  selectedMonths.forEach((monthName) => {
    const monthIndex = MONTH_INDEX[monthName];
    for (const year of [now.year(), now.year() + 1]) {
      const candidateMonth = dayjs(new Date(year, monthIndex, 1));
      const effectiveDay = Math.min(dayOfMonth, candidateMonth.daysInMonth());
      const dt = toRepeatDateTime(candidateMonth.date(effectiveDay), time);
      if (dayjs(dt).isAfter(now)) {
        out.push(dt);
        break;
      }
    }
  });
  return out;
};

export default function MonthlyOrder({ schedules, onDatesChange }) {
  const theme = useTheme();
  const { t } = useTranslation();

  const [months, setMonths] = useState([]);
  const [dayOfMonth, setDayOfMonth] = useState(null);
  const [time, setTime] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selection, setSelection] = useState(null);

  const monthsLabel = months.length > 0 ? months.join(", ") : null;
  const validMonthCount = selection?.dates?.length || 0;
  const dayOrdinal = (day) => {
    if (!day) return "";
    const suffix =
      day % 10 === 1 && day !== 11
        ? "st"
        : day % 10 === 2 && day !== 12
          ? "nd"
          : day % 10 === 3 && day !== 13
            ? "rd"
            : "th";
    return `${day}${suffix}`;
  };

  const handleConfirm = ({ months: selectedMonths, dayOfMonth: day }) => {
    setMonths(selectedMonths);
    setDayOfMonth(day);
  };

  useEffect(() => {
    if (!months.length || !dayOfMonth || !time) {
      setSelection(null);
      onDatesChange?.(null);
      return;
    }
    const raw = datesForMonths(months, dayOfMonth, time);
    const result = buildRepeatSelection(raw, schedules);
    setSelection(result);
    onDatesChange?.(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [months, dayOfMonth, time, schedules]);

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
          {t("Select Month & Time")}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            color: theme.palette.neutral[500],
          }}
        >
          {t("Select your suitable date & time to Multipled this order")}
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
              {t("Select Month")}{" "}
              <Box component="span" sx={{ color: theme.palette.error.main }}>
                *
              </Box>
            </Typography>

            <Box sx={fieldWrapSx} onClick={() => setModalOpen(true)}>
              <Typography
                sx={{
                  flex: 1,
                  fontSize: { xs: "14px", md: "16px" },
                  color: monthsLabel
                    ? theme.palette.neutral[1050]
                    : theme.palette.neutral[450],
                }}
              >
                {monthsLabel || t("Ex: January, February, May")}
              </Typography>
              <CalendarMonthIcon
                sx={{
                  fontSize: "20px",
                  color: theme.palette.neutral[500],
                  flexShrink: 0,
                }}
              />
            </Box>

            <MonthlyScheduleModal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              value={{ months, dayOfMonth }}
              onConfirm={handleConfirm}
            />
          </Stack>
        </Grid>

        <Grid item xs={12} md={6}>
          <SelectTimePicker value={time} onChange={setTime} />
        </Grid>
      </Grid>

      {validMonthCount > 0 && (
        <Box
          sx={{
            mt: 2,
            px: 2,
            py: 1.25,
            backgroundColor: alpha(theme.palette.warning.main, 0.08),
            borderRadius: "8px",
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "13px" },
              color: theme.palette.neutral[1050],
            }}
          >
            <Box component="span" sx={{ fontWeight: 700 }}>
              {dayOrdinal(dayOfMonth)} {t("of each selected month at")} {time}
            </Box>{" "}
            {t("You will receive this order total")}{" "}
            <Box component="span" sx={{ fontWeight: 700 }}>
              {validMonthCount} {t("times")}.
            </Box>
          </Typography>
        </Box>
      )}
      <RepeatOrderWarningBanner selection={selection} />
    </Box>
  );
}
