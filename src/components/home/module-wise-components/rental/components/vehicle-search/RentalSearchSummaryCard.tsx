import React, { useEffect, useState } from "react";
import { alpha, Box, Button, Stack, Typography, useTheme } from "@mui/material";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { formatDistanceWithUnit } from "helper-functions/formatDistanceWithUnit";
import useGetDistance from "api-manage/hooks/react-query/google-api/useGetDistance";
import RentalModifySearchDrawer from "./RentalModifySearchDrawer";

// Figma 5506-59479 "Search Container": the search the user made on the home
// page, summarised above the results, with a way to change it in place
// (Figma 5506-59768 "Sidebar - Trip Info").

const DATE_FORMAT = "D MMM, hh:mm A";
const DAYS_PER_MONTH = 30;

type Translate = (key: string) => string;

interface StoredLocation {
  lat?: number | string;
  lng?: number | string;
  location_name?: string;
}

interface RentalSearchState {
  pickup_location?: StoredLocation;
  destination_location?: StoredLocation;
  tripType?: string;
  trip_direction?: "one_way" | "round_way" | null;
  duration?: number | string;
  duration_unit?: string;
  selectedDate?: unknown;
  return_date?: unknown;
  driver_type?: "driver" | "self";
  distanceData?: { distanceMeters?: number } | null;
}

const iconStyle = (size: number): React.CSSProperties => ({
  fontSize: `${size}px`,
  display: "flex",
  lineHeight: 1,
});

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

// "5 Hours Trip", "2 Days Trip", "1 Month Trip", "One Way Trip", "Round Way Trip".
export const describeTrip = (search: RentalSearchState | undefined, t: Translate) => {
  if (!search?.tripType && !search?.trip_direction) return "";
  if (search.trip_direction === "round_way") return t("Round Way Trip");
  if (search.trip_direction === "one_way") return t("One Way Trip");
  if (search.tripType === "distance_wise") return t("Distance Trip");
  const raw = Number(search.duration) || 0;
  if (search.duration_unit === "month") {
    const months = Math.max(1, Math.round(raw / DAYS_PER_MONTH));
    return `${months} ${t(plural(months, "Month Trip", "Months Trip"))}`;
  }
  if (search.tripType === "day_wise") {
    const days = Math.max(1, raw);
    return `${days} ${t(plural(days, "Day Trip", "Days Trip"))}`;
  }
  const hours = Math.max(1, raw);
  return `${hours} ${t(plural(hours, "Hour Trip", "Hours Trip"))}`;
};

const formatDate = (value: unknown) => {
  if (!value) return "";
  const date = dayjs(value as dayjs.ConfigType);
  return date.isValid() ? date.format(DATE_FORMAT) : "";
};

const readStoredLocationName = () => {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("location") || "";
};

// Opened from a vehicle category (or "see all"), not from a search: there is
// no search to summarise, and the store may still hold an old one.
export const useFromCategory = () => {
  const { query } = useRouter();
  return Boolean(query.categoryId || query.all_category);
};

// What the summary card and the mobile search header show for the search in
// the store.
export const useRentalSearchSummary = () => {
  const { t } = useTranslation();
  const search: RentalSearchState | undefined = useSelector(
    (state: any) => state?.rentalSearch?.rentalSearch
  );
  const { configData } = useSelector((state: any) => state.configData);

  const isDirectional =
    search?.trip_direction === "one_way" || search?.trip_direction === "round_way";
  const pickupName =
    search?.pickup_location?.location_name ||
    search?.destination_location?.location_name ||
    readStoredLocationName();
  const destinationName = isDirectional ? search?.destination_location?.location_name : "";

  const startText = formatDate(search?.selectedDate);
  const endText = search?.trip_direction === "round_way" ? formatDate(search?.return_date) : "";
  const dateText = endText ? `${startText} - ${endText}` : startText;
  // The store's distanceData can miss a fast search (it's fetched async and
  // may not resolve before commitSearch snapshots it, QA HS-RW-005) — fetch
  // it here too as a fallback, so the summary always has one to show.
  const hasRouteCoords =
    search?.pickup_location?.lat != null &&
    search?.pickup_location?.lng != null &&
    search?.destination_location?.lat != null &&
    search?.destination_location?.lng != null;
  const { data: fallbackDistanceData, refetch: refetchFallbackDistance } =
    useGetDistance(
      search?.pickup_location,
      search?.destination_location,
      "DRIVE"
    );
  useEffect(() => {
    if (!isDirectional || !hasRouteCoords || search?.distanceData?.distanceMeters) {
      return;
    }
    refetchFallbackDistance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDirectional, hasRouteCoords, search?.distanceData?.distanceMeters]);
  const routeKm =
    Number(
      search?.distanceData?.distanceMeters ?? fallbackDistanceData?.distanceMeters
    ) / 1000 || 0;
  const tripKm = search?.trip_direction === "round_way" ? routeKm * 2 : routeKm;
  const distanceText =
    isDirectional && tripKm > 0
      ? formatDistanceWithUnit(tripKm, configData) ?? ""
      : "";
  const tripText = [distanceText, describeTrip(search, t)]
    .filter(Boolean)
    .join(" ");
  const driverText = search?.driver_type
    ? t(search.driver_type === "self" ? "Self Driven" : "Driver Driven")
    : "";

  return { pickupName, destinationName, dateText, tripText, driverText };
};

const RentalSearchSummaryCard = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [modifyOpen, setModifyOpen] = useState(false);
  const { pickupName, destinationName, dateText, tripText, driverText } =
    useRentalSearchSummary();
  const details = [dateText, tripText, driverText].filter(Boolean);

  const handleModifySearch = () => setModifyOpen(true);

  const detailSx = {
    fontSize: { xs: "14px", md: "16px" },
    fontWeight: 400,
    lineHeight: 1.2,
    letterSpacing: "-0.48px",
    color: theme.palette.customColor?.deliveryText ?? theme.palette.neutral[500],
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };
  const locationSx = {
    fontSize: { xs: "16px", md: "20px" },
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.6px",
    color: theme.palette.neutral[1050],
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    minWidth: 0,
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "center" },
        gap: { xs: 1.5, md: 3 },
        py: 2,
        pl: { xs: 2, md: 3 },
        pr: { xs: 2, md: 2.5 },
        borderRadius: "16px",
        backgroundColor: theme.palette.background.paper,
        boxShadow: `0px 1px 4px ${alpha(theme.palette.common.black, 0.1)}, 0px 1px 4px ${alpha(
          theme.palette.common.black,
          0.05
        )}`,
      }}
    >
      <Stack sx={{ flex: 1, minWidth: 0, gap: "6px" }}>
        <Stack direction="row" alignItems="center" sx={{ gap: "4px", minWidth: 0 }}>
          <i
            className="fi fi-sr-marker"
            style={{ ...iconStyle(16), color: theme.palette.neutral[1050], flexShrink: 0 }}
          />
          <Typography sx={{ ...locationSx, flex: destinationName ? "0 1 auto" : 1 }}>
            {pickupName || t("Pickup")}
          </Typography>
          {destinationName && (
            <>
              <i
                className="fi fi-rr-arrow-right"
                style={{
                  ...iconStyle(14),
                  color: theme.palette.customColor?.textSecondary,
                  flexShrink: 0,
                  marginInline: "4px",
                }}
              />
              <Typography sx={{ ...locationSx, flex: "0 1 auto" }}>{destinationName}</Typography>
            </>
          )}
        </Stack>
        {details.length > 0 && (
          <Stack direction="row" alignItems="center" sx={{ gap: 1, minWidth: 0 }}>
            {details.map((text, index) => (
              <React.Fragment key={text}>
                {index > 0 && (
                  <Box
                    sx={{
                      width: "1px",
                      alignSelf: "stretch",
                      borderRadius: "9999px",
                      backgroundColor: theme.palette.customColor?.tagBg ?? theme.palette.divider,
                      flexShrink: 0,
                    }}
                  />
                )}
                {/* bdi: digits next to Latin text keep their order in right-to-left pages. */}
                <Typography sx={detailSx}>
                  <bdi>{text}</bdi>
                </Typography>
              </React.Fragment>
            ))}
          </Stack>
        )}
      </Stack>
      <Button
        onClick={handleModifySearch}
        sx={{
          height: "44px",
          px: 2,
          borderRadius: "8px",
          flexShrink: 0,
          fontSize: "16px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.48px",
          textTransform: "capitalize",
          whiteSpace: "nowrap",
          color: theme.palette.text.link,
          backgroundColor: theme.palette.info.tertiary,
          "&:hover": { backgroundColor: alpha(theme.palette.text.link, 0.12) },
        }}
      >
        {t("Modify Search")}
      </Button>
      <RentalModifySearchDrawer open={modifyOpen} onClose={() => setModifyOpen(false)} />
    </Box>
  );
};

export default RentalSearchSummaryCard;
