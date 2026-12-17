import {
  Box,
  Collapse,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import CustomScheduleModal from "./CustomScheduleModal";
import { buildRepeatSelection, toRepeatDateTime } from "./repeatOrderUtils";
import RepeatOrderWarningBanner from "./RepeatOrderWarningBanner";

export default function CustomOrder({ schedules, onDatesChange }) {
  const theme = useTheme();
  const { t } = useTranslation();

  const [confirmedDates, setConfirmedDates] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [scrollToIndex, setScrollToIndex] = useState(null);
  const [tableExpanded, setTableExpanded] = useState(false);
  const [selection, setSelection] = useState(null);

  const hasDates = confirmedDates.length > 0;

  const formatDate = (d) => (d ? dayjs(d).format("D MMM YY") : null);
  const dateRangeLabel = hasDates
    ? `${formatDate(confirmedDates[0].date)} – ${formatDate(
        confirmedDates[confirmedDates.length - 1].date
      )}`
    : null;
  const timesCount = confirmedDates.filter((e) => e.time).length;

  const handleEdit = () => {
    setScrollToIndex(null);
    setModalOpen(true);
  };

  const handleEditEntry = (index) => {
    setScrollToIndex(index);
    setModalOpen(true);
  };

  const handleDeleteEntry = (index) => {
    setConfirmedDates((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirm = ({ dates }) => {
    const merged = dates.map((d) => {
      const existing = confirmedDates.find((e) =>
        dayjs(e.date).isSame(dayjs(d.date), "day")
      );
      return { date: d.date, time: d.time ?? existing?.time ?? null };
    });
    setConfirmedDates(merged);
  };

  useEffect(() => {
    const complete = confirmedDates.filter((e) => e.date && e.time);
    if (!complete.length) {
      setSelection(null);
      onDatesChange?.(null);
      return;
    }
    const raw = complete.map((e) => toRepeatDateTime(e.date, e.time));
    const result = buildRepeatSelection(raw, schedules);
    setSelection(result);
    onDatesChange?.(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmedDates, schedules]);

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
          {t("Select your suitable date & time to Multipled this order")}
        </Typography>
      </Stack>

      <Stack spacing={1}>
        <Typography
          sx={{
            fontSize: { xs: "13px", md: "14px" },
            fontWeight: 500,
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Date & Time Select")}{" "}
          <Box component="span" sx={{ color: theme.palette.error.main }}>
            *
          </Box>
        </Typography>

        <Box sx={fieldWrapSx} onClick={handleEdit}>
          <Typography
            sx={{
              flex: 1,
              fontSize: { xs: "14px", md: "16px" },
              color: dateRangeLabel
                ? theme.palette.neutral[1050]
                : theme.palette.neutral[450],
            }}
          >
            {dateRangeLabel || t("Ex: 20 Jul 26 – 20 Aug 26")}
          </Typography>
          <CalendarMonthIcon
            sx={{
              fontSize: "20px",
              color: theme.palette.neutral[500],
              flexShrink: 0,
            }}
          />
        </Box>
      </Stack>

      {hasDates && (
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
              {confirmedDates.length}
            </Box>{" "}
            {t("Days selected for Multiple this order.")}{" "}
            {t("You will receive this order total")}{" "}
            <Box component="span" sx={{ fontWeight: 700 }}>
              {timesCount} {t("times")}.
            </Box>
          </Typography>
        </Box>
      )}

      {hasDates && (
        <Box
          sx={{
            mt: 2,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: "12px",
            overflow: "hidden",
            backgroundColor: tableExpanded
              ? `${theme.palette.background.default}`
              : "none",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            onClick={() => setTableExpanded((v) => !v)}
            sx={{
              px: 2,
              py: 1.5,
              cursor: "pointer",
              userSelect: "none",
              borderBottom: tableExpanded
                ? `1px solid ${theme.palette.divider}`
                : "none",
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: { xs: "14px", md: "15px" },
                color: theme.palette.neutral[1050],
              }}
            >
              {t("Selected Days & Time")} ({confirmedDates.length})
            </Typography>
            {tableExpanded ? (
              <KeyboardArrowUpIcon sx={{ color: theme.palette.neutral[500] }} />
            ) : (
              <KeyboardArrowDownIcon
                sx={{ color: theme.palette.neutral[500] }}
              />
            )}
          </Stack>

          <Collapse in={tableExpanded}>
            {confirmedDates.map((entry, index) => (
              <Stack
                key={index}
                direction="row"
                alignItems="center"
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom:
                    index < confirmedDates.length - 1
                      ? `1px solid ${theme.palette.divider}`
                      : "none",
                }}
              >
                <Typography
                  sx={{
                    flex: 1,
                    fontSize: "14px",
                    color: theme.palette.neutral[1050],
                  }}
                >
                  {dayjs(entry.date).format("ddd, MMM D")}
                </Typography>
                <Typography
                  sx={{
                    flex: 1,
                    fontSize: "14px",
                    color: theme.palette.neutral[1050],
                    textAlign: "center",
                  }}
                >
                  {entry.time || "—"}
                </Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
                  <IconButton
                    size="small"
                    onClick={() => handleEditEntry(index)}
                    sx={{ color: theme.palette.info.main }}
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteEntry(index)}
                    sx={{ color: theme.palette.error.red }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Stack>
              </Stack>
            ))}
          </Collapse>
        </Box>
      )}

      <RepeatOrderWarningBanner selection={selection} />

      <CustomScheduleModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        value={{ dates: confirmedDates }}
        onConfirm={handleConfirm}
        scrollToIndex={scrollToIndex}
      />
    </Box>
  );
}
