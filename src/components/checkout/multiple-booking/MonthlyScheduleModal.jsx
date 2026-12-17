import {
  Box,
  Button,
  Checkbox,
  Grid,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import CustomModal from "components/modal";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS_IN_MONTH = Array.from({ length: 31 }, (_, i) => i + 1);

export default function MonthlyScheduleModal({ open, onClose, value, onConfirm }) {
  const theme = useTheme();
  const { t } = useTranslation();

  const [localMonths, setLocalMonths] = useState(value?.months ?? []);
  const [localDay, setLocalDay] = useState(value?.dayOfMonth ?? null);

  useEffect(() => {
    if (open) {
      setLocalMonths(value?.months ?? []);
      setLocalDay(value?.dayOfMonth ?? null);
    }
  }, [open]);

  const toggleMonth = (month) => {
    setLocalMonths((prev) =>
      prev.includes(month)
        ? prev.filter((m) => m !== month)
        : [...prev, month].sort(
            (a, b) => MONTHS.indexOf(a) - MONTHS.indexOf(b)
          )
    );
  };

  const handleConfirm = () => {
    if (localMonths.length === 0 || !localDay) {
      toast.error(t("Please select at least one month and a repeat day"));
      return;
    }
    onConfirm({ months: localMonths, dayOfMonth: localDay });
    onClose();
  };

  const handleCancel = () => {
    setLocalMonths(value?.months ?? []);
    setLocalDay(value?.dayOfMonth ?? null);
    onClose();
  };

  const checkboxSx = {
    p: 0.5,
    color: theme.palette.neutral[400],
    "&.Mui-checked": { color: theme.palette.primary.main },
  };

  return (
    <CustomModal openModal={open} handleClose={handleCancel} closeButton maxWidth="452px">
      <Box sx={{ display: "flex", flexDirection: "column", maxHeight: "85vh" }}>
        <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 2, md: 3 }, pb: 2 }}>
          <Typography
            sx={{
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 700,
              color: theme.palette.neutral[1050],
              mb: 0.25,
            }}
          >
            {t("Schedule Days For Multiple Order")}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              color: theme.palette.neutral[500],
              mb: 2,
            }}
          >
            {t("Select your preferable date")}
          </Typography>

          <Box
            sx={{
              borderRadius: "12px",
              backgroundColor: theme.palette.background.default,
              p: 2,
              mb: 2,
            }}
          >
            <Grid container spacing={1}>
              {MONTHS.map((month) => (
                <Grid item xs={4} key={month}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ cursor: "pointer", userSelect: "none" }}
                    onClick={() => toggleMonth(month)}
                  >
                    <Checkbox
                      checked={localMonths.includes(month)}
                      size="small"
                      sx={checkboxSx}
                    />
                    <Typography
                      sx={{
                        fontSize: { xs: "13px", md: "14px" },
                        color: localMonths.includes(month)
                          ? theme.palette.neutral[1050]
                          : theme.palette.neutral[500],
                      }}
                    >
                      {t(month)}
                    </Typography>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Box
            sx={{
              borderRadius: "12px",
              backgroundColor: theme.palette.background.default,
              p: 2,
              mb: 2,
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: "13px", md: "14px" },
                fontWeight: 700,
                color: theme.palette.neutral[1050],
              }}
            >
              {t("Set Repeat Order Schedule")}
            </Typography>
            <Typography
              sx={{
                fontSize: { xs: "11px", md: "12px" },
                color: theme.palette.neutral[500],
                mb: 1.5,
              }}
            >
              {t("Choose a delivery day of month you want this order to repeat.")}
            </Typography>

            <Box
              sx={{
                backgroundColor: theme.palette.background.paper,
                borderRadius: "10px",
                p: { xs: 1.5, md: 2 },
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 1,
                }}
              >
                {DAYS_IN_MONTH.map((day) => {
                  const isSelected = localDay === day;
                  return (
                    <Box
                      key={day}
                      onClick={() => setLocalDay(day)}
                      sx={{
                        width: "100%",
                        height: "36px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "8px",
                        cursor: "pointer",
                        userSelect: "none",
                        fontSize: { xs: "13px", md: "14px" },
                        fontWeight: isSelected ? 700 : 400,
                        backgroundColor: isSelected
                          ? theme.palette.primary.main
                          : "transparent",
                        color: isSelected
                          ? theme.palette.whiteContainer.main
                          : theme.palette.neutral[1050],
                        transition: "background-color 0.2s",
                        "&:hover": {
                          backgroundColor: isSelected
                            ? theme.palette.primary.main
                            : alpha(theme.palette.primary.main, 0.08),
                        },
                      }}
                    >
                      {day}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>

          <Box
            sx={{
              backgroundColor: alpha(theme.palette.warning.main, 0.1),
              borderRadius: "8px",
              px: 2,
              py: 1.5,
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: "12px", md: "13px" },
                color: theme.palette.neutral[1050],
                textAlign: "center",
              }}
            >
              {t("Your order will be delivered")}{" "}
              <Box component="span" sx={{ fontWeight: 700 }}>
                {t("monthly")}
              </Box>{" "}
              {t("on your chosen date.")}
            </Typography>
          </Box>

          {localDay > 28 && (
            <Box
              sx={{
                mt: 1.5,
                backgroundColor: theme.palette.info.tertiary,
                borderRadius: "8px",
                px: 2,
                py: 1.25,
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "12px", md: "13px" },
                  color: theme.palette.neutral[1050],
                  textAlign: "center",
                }}
              >
                {t(
                  "If your selected date isn't available in a month, you'll receive your order on"
                )}{" "}
                <Box component="span" sx={{ fontWeight: 700 }}>
                  {t("last day of that month")}
                </Box>
                .
              </Typography>
            </Box>
          )}
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            px: { xs: 2, md: 3 },
            py: 2,
            backgroundColor: theme.palette.background.paper,
            flexShrink: 0,
          }}
        >
          <Button
            fullWidth
            variant="contained"
            onClick={handleCancel}
            sx={{
              height: "48px",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "15px",
              backgroundColor: theme.palette.background.secondary,
              color: theme.palette.neutral[1050],
              boxShadow: "none",
              "&:hover": {
                backgroundColor: theme.palette.background.custom,
                boxShadow: "none",
              },
            }}
          >
            {t("Cancel")}
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={handleConfirm}
            sx={{
              height: "48px",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "15px",
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.whiteContainer.main,
              "&:hover": { backgroundColor: theme.palette.primary.dark },
            }}
          >
            {t("Save")}
          </Button>
        </Stack>
      </Box>
    </CustomModal>
  );
}
