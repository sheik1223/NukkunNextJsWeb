import React from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import dayjs from "dayjs";
import { data_limit } from "api-manage/ApiRoutes";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import CustomEmptyResult from "components/custom-empty-result";
import CustomPagination from "components/custom-pagination";
import Trip, { CustomPaper } from "./Trip";
import nodata from "../../../rental/components/my-trips/assets/nodata.png";

// ── Tab values ────────────────────────────────────────────────────────────────
const TAB_ALL = "all";
const TAB_RUNNING = "running";
const TAB_HISTORY = "previous";

// ── Shimmer ───────────────────────────────────────────────────────────────────
const Shimmer = () => {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  if (isSmall) {
    return (
      <Stack spacing="20px" divider={<Divider sx={{ borderColor: "customColor.tagBg" }} />}>
        {[...Array(4)].map((_, i) => (
          <Stack key={i} gap="8px">
            <Stack direction="row" alignItems="center" gap="8px">
              <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: "8px" }} />
              <Stack gap="4px" sx={{ flex: 1, minWidth: 0 }}>
                <Skeleton variant="text" width="60%" height={18} />
                <Skeleton variant="text" width="50%" height={18} />
              </Stack>
            </Stack>
            <Stack gap="4px">
              <Skeleton variant="text" width="80px" height={14} />
              <Skeleton variant="text" width="130px" height={14} />
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Skeleton variant="text" width="80px" height={20} />
                <Skeleton variant="rounded" width={76} height={36} sx={{ borderRadius: "8px" }} />
              </Stack>
            </Stack>
          </Stack>
        ))}
      </Stack>
    );
  }
  return (
    <CustomBoxFullWidth>
      <Grid container spacing={3}>
        {[...Array(4)].map((_, i) => (
          <Grid item xs={12} key={i}>
            <CustomPaper>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  width="100%"
                >
                  <Skeleton
                    variant="rectangular"
                    width={isSmall ? 100 : 90}
                    height={isSmall ? 100 : 72}
                  />
                  <Stack width="100%" spacing={0.5}>
                    <Skeleton variant="text" width="200px" height={20} />
                    <Skeleton variant="text" width="130px" height={20} />
                    <Skeleton variant="text" width="130px" height={20} />
                  </Stack>
                </Stack>
                {!isSmall && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Skeleton variant="text" width="130px" height={40} />
                    <Skeleton variant="text" width="130px" height={60} />
                  </Stack>
                )}
              </Stack>
            </CustomPaper>
          </Grid>
        ))}
      </Grid>
    </CustomBoxFullWidth>
  );
};

// ── Main component ────────────────────────────────────────────────────────────

const MyTrips = ({
  configData,
  ordersData,
  isLoadingOrder,
  activeFilterTab,
  onFilterTabChange,
  offset,
  setOffset,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));

  const allCount = ordersData?.total_size ?? 0;
  const displayTrips = ordersData?.orders ?? [];
  const totalSize = ordersData?.total_size;

  const groupByDay = (trips) => {
    const groups = [];
    const map = new Map();
    (trips ?? []).forEach((trip) => {
      const day = trip?.created_at
        ? new Date(trip.created_at).toDateString()
        : "Unknown";
      if (!map.has(day)) {
        map.set(day, []);
        groups.push({ day, trips: map.get(day) });
      }
      map.get(day).push(trip);
    });
    return groups;
  };

  const formatDayLabel = (dayString) => {
    if (!dayString || dayString === "Unknown") return dayString;
    const date = new Date(dayString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return t("Today");
    if (date.toDateString() === yesterday.toDateString()) return t("Yesterday");
    if (isSmall) return dayjs(date).format("DD MMM YYYY");
    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const tabs = [
    {
      key: TAB_ALL,
      label: `${t("All")} (${ordersData?.all_count || allCount || 0})`,
    },
    {
      key: TAB_RUNNING,
      label: `${t("Running")} (${ordersData?.running_count || 0})`,
    },
    {
      key: TAB_HISTORY,
      label: `${t("History")} (${ordersData?.previous_count || 0})`,
    },
  ];

  return (
    <Box
      sx={{
        p: { xs: "8px 16px 0", md: "24px" },
        backgroundColor: { xs: "background.default", md: "background.paper" },
      }}
    >
      {/* ── Tab bar ── */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          backgroundColor: { xs: "background.default", md: "background.paper" },
          zIndex: 1,
        }}
      >
        <Stack direction="row" alignItems="center" gap={{ xs: "16px", md: "8px" }}>
          {tabs.map((tab) => {
            const isActive = activeFilterTab === tab.key;
            return (
              <Box
                key={tab.key}
                onClick={() => onFilterTabChange(tab)}
                sx={{
                  px: { xs: "4px", md: "16px" },
                  height: { xs: "36px", md: "40px" },
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  userSelect: "none",
                  borderBottom: isActive
                    ? "2px solid"
                    : "2px solid transparent",
                  borderColor: isActive ? "primary.main" : "transparent",
                  transition: "border-color 0.15s ease",
                }}
              >
                <Typography
                  sx={{
                    fontSize: { xs: "16px", md: "18px" },
                    fontWeight: isActive ? 700 : { xs: 500, md: 400 },
                    color: isActive
                      ? "primary.main"
                      : { xs: "customColor.textDefaultSecondary", md: "neutral.500" },
                    lineHeight: { xs: 1.1, md: 1.2 },
                    letterSpacing: { xs: "-0.48px", md: "-0.54px" },
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {tab.label}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      </Box>

      {/* ── Trip list ── */}
      <CustomStackFullWidth spacing={3} sx={{ pt: { xs: "20px", md: "16px" } }}>
        {isLoadingOrder ? (
          <Shimmer />
        ) : displayTrips.length === 0 ? (
          <CustomEmptyResult
            image={nodata}
            label="No Trips Found"
            width="128px"
            height="128px"
          />
        ) : (
          <Stack spacing="32px">
            {groupByDay(displayTrips).map(({ day, trips: dayTrips }) => (
              <Stack key={day} spacing={2}>
                {/* Date divider */}
                <Stack direction="row" alignItems="center" gap="16px">
                  <Box
                    sx={{
                      flex: 1,
                      height: { xs: "2px", md: "1px" },
                      backgroundColor: {
                        xs: "background.paper",
                        md: "divider",
                      },
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: { xs: "16px", md: "18px" },
                      fontWeight: 700,
                      color: { xs: "customColor.textDefaultSecondary", md: "neutral.500" },
                      lineHeight: 1.1,
                      letterSpacing: { xs: "-0.48px", md: "-0.54px" },
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatDayLabel(day)}
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      height: { xs: "2px", md: "1px" },
                      backgroundColor: {
                        xs: "background.paper",
                        md: "divider",
                      },
                    }}
                  />
                </Stack>

                {/* Trips in this day */}
                <Stack
                  divider={
                    <Divider
                      sx={{
                        borderColor: {
                          xs: "customColor.tagBg",
                          md: "background.secondary",
                        },
                      }}
                    />
                  }
                  spacing={{ xs: "20px", md: 0 }}
                >
                  {dayTrips.map((trip) => (
                    <Box
                      key={trip?.id}
                      sx={{
                        py: { xs: 0, md: "16px" },
                        backgroundColor: {
                          xs: "background.default",
                          md: "background.paper",
                        },
                      }}
                    >
                      <Trip order={trip} t={t} configData={configData} />
                    </Box>
                  ))}
                </Stack>
              </Stack>
            ))}
          </Stack>
        )}

        {totalSize > data_limit && (
          <CustomPagination
            total_size={totalSize}
            page_limit={data_limit}
            offset={offset}
            setOffset={setOffset}
          />
        )}
      </CustomStackFullWidth>
    </Box>
  );
};

export default MyTrips;
