import { Box, Radio, Stack, Typography, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import WeeklyOrder from "./WeeklyOrder";
import MonthlyOrder from "./MonthlyOrder";
import CustomOrder from "./CustomOrder";

const ORDER_TYPES = [
  {
    key: "weekly",
    label: "Weekly",
    description: "To select Multiple order weekly",
  },
  {
    key: "monthly",
    label: "Monthly",
    description: "To select Multiple order monthly",
  },
  {
    key: "custom",
    label: "Custom",
    description: "To select Multiple order as you want",
  },
];

export default function MultipleOrderType({
  schedules,
  onSelectionChange,
  initialType,
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [selected, setSelected] = useState(initialType ?? "weekly");

  const handleTypeChange = (key) => {
    setSelected(key);
    onSelectionChange?.(key, null);
  };

  useEffect(() => {
    onSelectionChange?.(selected, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box
      sx={{
        width: "100%",
        backgroundColor: theme.palette.background.paper,
        borderRadius: "16px",
        p: 2.5,
      }}
    >
      <Stack spacing={{ xs: 2, md: 2.5 }} width="100%">
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "18px",
            letterSpacing: "-0.54px",
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Delivery type")}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: { xs: 1.5, md: 2 },
            overflowX: { xs: "auto", md: "visible" },
            pb: { xs: 0.5, md: 0 },
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {ORDER_TYPES.map(({ key, label, description }) => {
            const isSelected = selected === key;
            return (
              <Box
                key={key}
                onClick={() => handleTypeChange(key)}
                sx={{
                  flex: { xs: "0 0 auto", md: "1 1 0" },
                  width: { xs: 220, md: "unset" },
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  // border: isSelected
                  //   ? `1.5px solid ${theme.palette.neutral[1050]}`
                  //   : `1.5px solid ${theme.palette.neutral[200]}`,

                  border: isSelected
                    ? `2px solid ${theme.palette.neutral[400]}`
                    : `1px solid ${theme.palette.divider}`,
                  borderRadius: "8px",
                  // px: { xs: 1.5, md: 2 },
                  // py: { xs: 1, md: 2 },
                  px: 2,
                  py: 1.5,
                  cursor: "pointer",
                  backgroundColor: theme.palette.background.paper,
                  transition: "border-color 0.2s",
                  "&:hover": {
                    borderColor: theme.palette.neutral[450],
                  },
                }}
              >
                <Stack spacing={0.25}>
                  <Typography
                    sx={{
                      fontWeight: isSelected ? 700 : 600,
                      fontSize: { xs: "14px", md: "16px" },
                      // color: theme.palette.neutral[1050],
                      color: theme.palette.neutral[1050],
                      lineHeight: 1.3,
                    }}
                  >
                    {t(label)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "13px" },
                      color: theme.palette.neutral[500],
                      lineHeight: 1.4,
                    }}
                  >
                    {t(description)}
                  </Typography>
                </Stack>

                <Radio
                  checked={isSelected}
                  onChange={() => handleTypeChange(key)}
                  size="small"
                  sx={{
                    p: 0,
                    flexShrink: 0,
                    color: theme.palette.neutral[400],
                    "&.Mui-checked": {
                      color: theme.palette.primary.main,
                    },
                  }}
                />
              </Box>
            );
          })}
        </Box>

        <Box
          sx={{
            width: "100%",
            height: "1px",
            backgroundColor: theme.palette.divider,
          }}
        />

        {selected === "weekly" && (
          <WeeklyOrder
            schedules={schedules}
            onDatesChange={(sel) => onSelectionChange?.("weekly", sel)}
          />
        )}
        {selected === "monthly" && (
          <MonthlyOrder
            schedules={schedules}
            onDatesChange={(sel) => onSelectionChange?.("monthly", sel)}
          />
        )}
        {selected === "custom" && (
          <CustomOrder
            schedules={schedules}
            onDatesChange={(sel) => onSelectionChange?.("custom", sel)}
          />
        )}
      </Stack>
    </Box>
  );
}
