import {
  Box,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import CustomImageContainerJs from "components/CustomImageContainer";
import dayjs from "dayjs";
import { Fragment, type FC } from "react";
import { formatDistanceWithUnit } from "helper-functions/formatDistanceWithUnit";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { roundWayStayDays } from "../checkoutHeplerFunction";
import RentalCheckoutCard from "./RentalCheckoutCard";
import { rentalTripTypeLabel } from "../../utils/tripTypeLabels";

const CustomImageContainer = CustomImageContainerJs as unknown as FC<any>;

interface Location {
  lat?: number | string;
  lng?: number | string;
  location_name?: string;
}

export interface RentalCartUserData {
  rental_type?: string;
  driven_by?: string;
  duration?: number | string | null;
  estimated_hours?: number | string | null;
  distance?: number | string | null;
  pickup_time?: string | null;
  return_at?: string | null;
  pickup_location?: Location | null;
  destination_location?: Location | null;
}

interface Props {
  userData?: RentalCartUserData | null;
  /** Self-driven: the provider's address, where the car is collected. */
  providerPickup?: Location | null;
  /** Self-driven: who the car is collected from. */
  provider?: { name?: string; logo?: string; address?: string } | null;
}

const DISTANCE_TYPES = ["one_way", "round_way", "distance_wise"];

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

// `duration` is the length in the trip's own unit (new API); older carts only
// send `estimated_hours`, which holds hours for day-wise trips too.
const tripLength = (userData: RentalCartUserData) => {
  const duration = toNumber(userData.duration);
  if (duration > 0) return duration;
  const hours = toNumber(userData.estimated_hours);
  return userData.rental_type === "day_wise" ? hours / 24 : hours;
};

const iconSx = { display: "flex", lineHeight: 1 } as const;

interface Place {
  icon: string;
  title: string;
  text?: string;
  /** Hour/day-wise design: a 20px icon in a 28px slot. */
  circled?: boolean;
  /** Shown after a divider, e.g. "2 Day Stay". */
  extra?: string;
}

const RentalCheckoutTripSummary = ({
  userData,
  providerPickup,
  provider,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { configData } = useSelector((state: any) => state.configData);
  if (!userData) return null;

  const tripType = userData.rental_type ?? "hourly";
  const isDistance = DISTANCE_TYPES.includes(tripType);
  const isSelf = userData.driven_by === "self";
  const length = Number(tripLength(userData).toFixed(2));

  const lengthText = (() => {
    // Stored in km; shown in the platform unit, as it is charged.
    if (isDistance)
      return (
        formatDistanceWithUnit(toNumber(userData.distance), configData) ?? ""
      );
    if (tripType === "hourly") return `${length} ${t("hr")}`;
    if (tripType === "day_wise")
      return `${length} ${t(length === 1 ? "day" : "days")}`;
    return `${length} ${t(length === 1 ? "month" : "months")}`;
  })();

  const formatTime = (value?: string | null) => {
    if (!value) return "";
    const date = dayjs(value);
    if (!date.isValid()) return "";
    const day = date.isSame(dayjs(), "day")
      ? t("Today")
      : date.format(date.isSame(dayjs(), "year") ? "DD MMM" : "DD MMM YYYY");
    return `${day}, ${date.format("hh:mm A")}`;
  };
  const schedule = [
    formatTime(userData.pickup_time),
    formatTime(userData.return_at),
  ]
    .filter(Boolean)
    .join(" - ");
  const isRoundWay = tripType === "round_way";
  const stayDays = roundWayStayDays(userData);

  const stats = [
    {
      label: t("Driver Option"),
      value: t(isSelf ? "Self Driven" : "Driver Driven"),
    },
    {
      label: t("Trip Type"),
      value: t(rentalTripTypeLabel(tripType)),
    },
    { label: t(isDistance ? "Distance" : "Duration"), value: lengthText },
  ];

  const start = isSelf
    ? providerPickup ?? userData.pickup_location
    : userData.pickup_location;
  // Time-based trips (Figma 5506-63207): a time card and a start card.
  // Distance trips (5506-63379): the start and destination share one card,
  // "Start From → Trip To".
  const startPlace: Place = {
    icon: "fi-rr-marker",
    title: isDistance
      ? t("Start From")
      : t(isSelf ? "Pickup At Provider" : "Start Location"),
    text: start?.location_name,
  };
  const cards: Place[][] = [
    [
      {
        icon: "fi-rr-calendar-clock",
        title: t("Date & Time"),
        text: schedule,
        circled: !isDistance,
        extra: isRoundWay ? `${stayDays} ${t("Day Stay")}` : undefined,
      },
    ],
    isDistance
      ? [
          startPlace,
          {
            icon: "fi-rr-location-arrow",
            title: t("Trip To"),
            text: userData.destination_location?.location_name,
          },
        ]
      : // Self-driven (5506-63907): the provider card takes this slot.
      isSelf
      ? []
      : [startPlace],
  ].filter((places) => places.length > 0);
  const pickupAddress = providerPickup?.location_name || provider?.address;
  const pickupMapUrl =
    providerPickup?.lat != null && providerPickup?.lng != null
      ? `https://www.google.com/maps/search/?api=1&query=${providerPickup.lat},${providerPickup.lng}`
      : null;
  // Phones (Figma 5506-128591) list the details as plain rows; wider
  // screens show them as shadowed cards.
  const cardSx = {
    p: { xs: 0, sm: "12px" },
    borderRadius: "8px",
    minWidth: 0,
    backgroundColor: theme.palette.background.paper,
    boxShadow: {
      xs: "none",
      sm: `0px 1px 2px ${alpha(
        theme.palette.common.black,
        0.1
      )}, 0px 1px 2px ${alpha(theme.palette.common.black, 0.05)}`,
    },
  };

  const textSecondary = theme.palette.customColor.textSecondary;
  const divider = theme.palette.customColor.tagBg;

  return (
    <RentalCheckoutCard
      title={t("Trip Summary")}
      gap={{ xs: "16px", md: "20px" }}
    >
      <Stack
        direction="row"
        sx={{
          p: "12px",
          borderRadius: "8px",
          border: `1px solid ${divider}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        {stats.map((stat, index) => (
          <Fragment key={stat.label}>
            {index > 0 && (
              <Box
                sx={{
                  width: "1px",
                  alignSelf: "stretch",
                  backgroundColor: divider,
                }}
              />
            )}
            <Stack
              gap="4px"
              alignItems="center"
              flex={1}
              minWidth={0}
              sx={{ px: "4px", textAlign: "center" }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "12px", md: "14px" },
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                  color: textSecondary,
                }}
              >
                {stat.label}
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: "14px", md: "16px" },
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.48px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {stat.value}
              </Typography>
            </Stack>
          </Fragment>
        ))}
      </Stack>

      <Box
        sx={{
          display: "grid",
          gap: { xs: "16px", sm: "20px" },
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))" },
        }}
      >
        {cards.map((places) => (
          <Stack
            key={places[0].title}
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "stretch", sm: "center" }}
            gap="16px"
            sx={cardSx}
          >
            {places.map((place, index) => (
              <Fragment key={place.title}>
                {index > 0 && (
                  <Box
                    component="i"
                    className={`fi ${
                      isRoundWay ? "fi-rr-exchange" : "fi-rr-arrow-small-right"
                    }`}
                    sx={{
                      ...iconSx,
                      display: { xs: "none", sm: "flex" },
                      flexShrink: 0,
                      fontSize: "16px",
                      color: theme.palette.neutral[1050],
                      // Pickup → destination reads right to left in RTL; the
                      // round-way exchange icon is symmetric.
                      transform:
                        !isRoundWay && theme.direction === "rtl"
                          ? "scaleX(-1)"
                          : "none",
                    }}
                  />
                )}
                <Stack
                  direction="row"
                  alignItems="flex-start"
                  gap={{ xs: "8px", sm: place.circled ? "12px" : "8px" }}
                  flex={1}
                  minWidth={0}
                >
                  <Box
                    component="i"
                    className={`fi ${place.icon}`}
                    sx={{
                      ...iconSx,
                      flexShrink: 0,
                      fontSize: {
                        xs: "20px",
                        sm: place.circled ? "20px" : "18px",
                      },
                      p: { xs: "4px", sm: place.circled ? "4px" : 0 },
                      color: textSecondary,
                    }}
                  />
                  <Stack gap="4px" minWidth={0} flex={1}>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: { xs: "14px", md: "16px" },
                        fontWeight: 700,
                        lineHeight: 1.1,
                        letterSpacing: "-0.42px",
                        color: theme.palette.neutral[1050],
                      }}
                    >
                      {place.title}
                    </Typography>
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap="4px"
                      minWidth={0}
                      flexWrap={{ xs: "wrap", sm: "nowrap" }}
                      sx={{
                        fontSize: { xs: "12px", md: "14px" },
                        lineHeight: 1.2,
                        letterSpacing: "-0.36px",
                        color: textSecondary,
                      }}
                    >
                      {/* Phones show the full address; wider cards truncate it. */}
                      <Typography
                        title={place.text || undefined}
                        sx={{
                          font: "inherit",
                          letterSpacing: "inherit",
                          minWidth: 0,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: { xs: "normal", sm: "nowrap" },
                        }}
                      >
                        {place.text || "—"}
                      </Typography>
                      {place.extra && (
                        <>
                          <Box
                            sx={{
                              width: "1px",
                              height: "14px",
                              flexShrink: 0,
                              backgroundColor: divider,
                            }}
                          />
                          <Typography
                            noWrap
                            sx={{
                              font: "inherit",
                              letterSpacing: "inherit",
                              flexShrink: 0,
                            }}
                          >
                            {place.extra}
                          </Typography>
                        </>
                      )}
                    </Stack>
                  </Stack>
                </Stack>
              </Fragment>
            ))}
          </Stack>
        ))}
        {isSelf && !isDistance && (
          <Stack direction="row" alignItems="center" gap="8px" sx={cardSx}>
            <Box
              sx={{
                width: 38,
                height: 38,
                flexShrink: 0,
                overflow: "hidden",
                borderRadius: "6px",
                border: `1px solid ${divider}`,
              }}
            >
              <CustomImageContainer
                src={provider?.logo}
                alt={provider?.name}
                width="38px"
                height="38px"
                objectfit="cover"
              />
            </Box>
            <Stack gap="4px" flex={1} minWidth={0}>
              <Stack direction="row" alignItems="center" gap="6px" minWidth={0}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: "16px",
                    fontWeight: 700,
                    lineHeight: 1.1,
                    letterSpacing: "-0.48px",
                    textTransform: "capitalize",
                    color: theme.palette.neutral[1050],
                  }}
                >
                  {provider?.name}
                </Typography>
                <Typography
                  sx={{
                    flexShrink: 0,
                    fontSize: "14px",
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                    color: textSecondary,
                  }}
                >
                  ({t("Provider")})
                </Typography>
              </Stack>
              <Typography
                noWrap
                title={pickupAddress || undefined}
                sx={{
                  fontSize: "14px",
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                  color: textSecondary,
                }}
              >
                {pickupAddress || "—"}
              </Typography>
            </Stack>
            {pickupMapUrl && (
              <IconButton
                component="a"
                href={pickupMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("Open in map")}
                sx={{
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  borderRadius: "8px",
                  color: theme.palette.text.info,
                }}
              >
                <i
                  className="fi fi-rr-arrow-up-right-from-square"
                  style={{ ...iconSx, fontSize: "16px" }}
                />
              </IconButton>
            )}
          </Stack>
        )}
      </Box>
      {isSelf && (
        <Typography
          sx={{
            px: "12px",
            py: "8px",
            borderRadius: "8px",
            fontSize: "14px",
            lineHeight: 1.3,
            color: theme.palette.neutral[1050],
            backgroundColor: theme.palette.info.tertiary,
          }}
        >
          <Box component="span" sx={{ fontWeight: 600 }}>
            {t("Note")} :
          </Box>{" "}
          {t(
            "The vehicle is picked up and returned at the provider’s location."
          )}
        </Typography>
      )}
    </RentalCheckoutCard>
  );
};

export default RentalCheckoutTripSummary;
