import {
  Box,
  ButtonBase,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import { t } from "i18next";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import Link from "next/link";
import { useSelector } from "react-redux";
import { formatNumber } from "helper-functions/CardHelpers";
import { formatDistanceWithUnit } from "helper-functions/formatDistanceWithUnit";
import CustomImageContainer from "components/CustomImageContainer";
import { rentalTripTypeLabel } from "../utils/tripTypeLabels";
import { DEPOSIT_CARD_ID } from "./RentalSecurityDepositCard";

dayjs.extend(customParseFormat);

// Figma 5506-104017: while the deposit claim is under review, a note on top
// of the summary; its arrow brings the Security Deposit card into view.
const ClaimUnderReviewBanner = () => (
  <ButtonBase
    onClick={() =>
      document
        .getElementById(DEPOSIT_CARD_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    sx={{
      width: "100%",
      justifyContent: "space-between",
      gap: "10px",
      px: "12px",
      py: "8px",
      mb: "20px",
      borderRadius: "8px",
      textAlign: "left",
      backgroundColor: (theme) => theme.palette.info.tertiary,
    }}
  >
    <Typography
      component="span"
      sx={{
        flex: 1,
        minWidth: 0,
        fontSize: { xs: "12px", md: "14px" },
        lineHeight: 1.3,
        color: (theme) => theme.palette.neutral[1050],
      }}
    >
      {t("Your security deposit claim request is under review")}
    </Typography>
    <Box
      component="i"
      aria-hidden
      className="fi fi-rr-arrow-right"
      sx={{
        display: "flex",
        lineHeight: 1,
        fontSize: "18px",
        flexShrink: 0,
        color: (theme) => theme.palette.text.info,
      }}
    />
  </ButtonBase>
);

const SummaryColumn = ({ value, label, strong = true, plain = false }) => (
  <Stack
    spacing={0.5}
    alignItems="center"
    justifyContent="center"
    sx={{ flex: 1, py: 1.5, px: 1 }}
  >
    <Typography
      sx={{
        fontSize: "14px",
        fontWeight: strong ? 700 : 400,
        letterSpacing: "-0.42px",
        textAlign: "center",
        color: (theme) => theme.palette.neutral[1050],
        // Distances keep their unit as sent ("1000km", Figma 5506-69996).
        textTransform: plain ? "none" : "capitalize",
        lineHeight: 1.1,
      }}
    >
      {value}
    </Typography>
    <Typography
      sx={{
        fontSize: "12px",
        fontWeight: 400,
        lineHeight: 1.2,
        color: (theme) => theme.palette.neutral[500],
      }}
    >
      {label}
    </Typography>
  </Stack>
);

const IconChip = ({ icon }) => (
  <Box
    sx={{
      width: { xs: "24px", md: "28px" },
      height: { xs: "24px", md: "28px" },
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: (theme) => theme.palette.background.secondary,
      color: (theme) => theme.palette.neutral[500],
      flexShrink: 0,
    }}
  >
    {icon}
  </Box>
);

// "3 Hours", "1 Day", "2 Months": `duration` is the length in the trip's own
// unit (API §9); older trips only carry `estimated_hours`.
const durationText = (amount, one, many) => {
  const value = Number(formatNumber(amount));
  return `${value} ${t(value === 1 ? one : many)}`;
};

const getDurationColumn = (tripDetails, configData) => {
  const duration = Number(tripDetails?.duration) || 0;
  const hours = Number(tripDetails?.estimated_hours) || 0;
  if (tripDetails?.trip_type === "hourly" && (duration || hours) > 0) {
    return {
      value: durationText(duration || hours, "Hour", "Hours"),
      label: t("Duration"),
    };
  }
  if (tripDetails?.trip_type === "day_wise" && (duration || hours) > 0) {
    return {
      value: durationText(duration || hours / 24, "Day", "Days"),
      label: t("Duration"),
    };
  }
  if (tripDetails?.trip_type === "monthly" && duration > 0) {
    return {
      value: durationText(duration, "Month", "Months"),
      label: t("Duration"),
    };
  }
  if (tripDetails?.distance > 0) {
    return {
      value:
        tripDetails?.distance_label ??
        formatDistanceWithUnit(tripDetails?.distance, configData),
      label: t("Est. Distance"),
      plain: true,
    };
  }
  return { value: "-", label: t("Duration") };
};

const RentalTripSummaryCard = ({ tripDetails }) => {
  const { configData } = useSelector((state) => state.configData);
  const hasDriver = (tripDetails?.driven_by ?? "driver") !== "self";

  const pickupAddress = tripDetails?.pickup_location?.location_name;
  const destinationAddress = tripDetails?.destination_location?.location_name;
  // Only distance trips have a destination; hourly/day/month trips may still
  // carry one from the search.
  const isDistanceTrip = ["one_way", "round_way", "distance_wise"].includes(
    tripDetails?.trip_type
  );
  const isOneWay = ["one_way", "distance_wise"].includes(
    tripDetails?.trip_type
  );
  const hasDestination = Boolean(
    isDistanceTrip && destinationAddress && destinationAddress !== pickupAddress
  );

  const customerName = tripDetails?.user_info?.contact_person_name;
  const customerPhone = tripDetails?.user_info?.contact_person_number;

  const providerAddress =
    tripDetails?.provider?.address ??
    tripDetails?.provider?.translations?.find((row) => row?.key === "address")
      ?.value;

  // "Today, 02:30 PM", "03 Sep, 02:30 PM" this year, else with the year.
  const scheduleAt = tripDetails?.schedule_at
    ? dayjs(tripDetails.schedule_at, "YYYY-MM-DD HH:mm:ss")
    : null;
  const scheduleAtFormatted = scheduleAt?.isValid()
    ? `${
        scheduleAt.isSame(dayjs(), "day")
          ? t("Today")
          : scheduleAt.format(
              scheduleAt.isSame(dayjs(), "year") ? "DD MMM" : "DD MMM, YYYY"
            )
      }, ${scheduleAt.format("hh:mm A")}`
    : "-";

  // When the trip ends: the return / drop-off time the API sends, else the
  // pickup plus the booked hours (hourly, day wise, monthly).
  const endAt = (() => {
    const explicit =
      tripDetails?.return_at ??
      tripDetails?.destination_time ??
      tripDetails?.estimated_trip_end_time;
    if (explicit) return dayjs(explicit, "YYYY-MM-DD HH:mm:ss");
    const hours = Number(tripDetails?.estimated_hours) || 0;
    return scheduleAt?.isValid() && hours > 0 && !hasDestination
      ? scheduleAt.add(hours, "hours")
      : null;
  })();
  const formatTripTime = (time) =>
    `${
      time.isSame(dayjs(), "day")
        ? t("Today")
        : time.format(time.isSame(dayjs(), "year") ? "D MMM" : "D MMM, YYYY")
    }, ${time.format("hh:mm A")}`;

  const durationColumn = getDurationColumn(tripDetails, configData);
  const claimUnderReview =
    tripDetails?.deposit?.status === "claimed" ||
    tripDetails?.deposit?.claim?.status === "under_review" ||
    (!tripDetails?.deposit && tripDetails?.deposit_status === "claimed");

  return (
    <Box
      sx={{
        border: (theme) => `1px solid ${theme.palette.divider}`,
        borderRadius: "8px",
        p: "15px",
        mb: 2.5,
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      {claimUnderReview ? <ClaimUnderReviewBanner /> : null}
      <Typography
        sx={{
          fontSize: "18px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: "20px",
        }}
      >
        {/* One name on every trip (QA HS-RW-071), as on checkout. */}
        {t("Trip Summary")}
      </Typography>

      <Stack
        direction="row"
        divider={
          <Divider
            orientation="vertical"
            flexItem
            sx={{ borderColor: (theme) => theme.palette.divider }}
          />
        }
        sx={{
          backgroundColor: (theme) => theme.palette.background.default,
          borderRadius: "8px",
          mb: 1.5,
        }}
      >
        <SummaryColumn
          strong={!hasDriver}
          value={hasDriver ? t("Driver Driven") : t("Self Driven")}
          label={t("Driver Option")}
        />
        <SummaryColumn
          strong={!hasDriver}
          value={t(rentalTripTypeLabel(tripDetails?.trip_type))}
          label={t("Trip Type")}
        />
        <SummaryColumn
          strong={!hasDriver}
          value={durationColumn.value}
          label={durationColumn.label}
          plain={durationColumn.plain}
        />
      </Stack>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          mt: "20px",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <IconChip
            icon={
              <i
                className="fi fi-rr-calendar-clock"
                style={{ display: "flex", lineHeight: 1, fontSize: "12px" }}
              />
            }
          />
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              gap: "4px",
            }}
          >
            {hasDriver ? (
              <>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 400,
                    lineHeight: 1.1,
                    letterSpacing: "-0.42px",
                    color: (theme) => theme.palette.customColor.textSecondary,
                  }}
                >
                  {t("Date & Time")}
                </Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  flexWrap="wrap"
                  gap="6px"
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                    color: (theme) => theme.palette.neutral[1050],
                  }}
                >
                  <span>{scheduleAtFormatted}</span>
                  {endAt?.isValid() && !isOneWay ? (
                    <>
                      <Box
                        sx={{
                          width: "1px",
                          height: "14px",
                          borderRadius: "9999px",
                          backgroundColor: (theme) => theme.palette.divider,
                        }}
                      />
                      <span>{formatTripTime(endAt)}</span>
                    </>
                  ) : null}
                  {/* Round way stays (API §9): calendar days, same day = 0. */}
                  {tripDetails?.trip_type === "round_way" &&
                  Number(tripDetails?.stay_days) > 0 ? (
                    <>
                      <Box
                        sx={{
                          width: "1px",
                          height: "14px",
                          borderRadius: "9999px",
                          backgroundColor: (theme) => theme.palette.divider,
                        }}
                      />
                      <span>
                        {tripDetails.stay_days} {t("Day Stay")}
                      </span>
                    </>
                  ) : null}
                </Stack>
              </>
            ) : (
              <>
                <Typography
                  sx={{
                    fontSize: { xs: "14px", md: "16px" },
                    fontWeight: 400,
                    lineHeight: 1.1,
                    letterSpacing: "-0.48px",
                    color: (theme) => theme.palette.neutral[1050],
                  }}
                >
                  {t("Date & Time")}
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    fontWeight: 400,
                    lineHeight: 1.1,
                    letterSpacing: "-0.42px",
                    color: (theme) => theme.palette.customColor.textSecondary,
                  }}
                >
                  {scheduleAtFormatted}
                </Typography>
              </>
            )}
          </Box>
        </Stack>

        {hasDriver ? (
          <Box sx={{ position: "relative" }}>
            {hasDestination ? (
              <Box
                sx={{
                  position: "absolute",
                  left: { xs: "11px", md: "13px" },
                  top: "32px",
                  bottom: "32px",
                  width: 0,
                  borderLeft: (theme) => `1px dashed ${theme.palette.divider}`,
                }}
              />
            ) : null}
            <Stack direction="row" alignItems="flex-start" spacing={1.5}>
              <IconChip
                icon={
                  <i
                    className="fi fi-rr-marker"
                    style={{ display: "flex", lineHeight: 1, fontSize: "13px" }}
                  />
                }
              />
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                {customerName ? (
                  <Stack
                    direction="row"
                    alignItems="baseline"
                    spacing={0.5}
                    flexWrap="wrap"
                  >
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 500,
                        lineHeight: 1.1,
                        letterSpacing: "-0.42px",
                        textTransform: "capitalize",
                        color: (theme) => theme.palette.neutral[1050],
                      }}
                    >
                      {customerName}
                    </Typography>
                    {customerPhone ? (
                      <Typography
                        sx={{
                          fontSize: "14px",
                          fontWeight: 400,
                          lineHeight: 1.2,
                          letterSpacing: "-0.42px",
                          color: (theme) =>
                            theme.palette.customColor.textSecondary,
                        }}
                      >
                        ({customerPhone})
                      </Typography>
                    ) : null}
                  </Stack>
                ) : null}
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  spacing={1}
                >
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: 400,
                      lineHeight: 1.2,
                      letterSpacing: "-0.42px",
                      color: (theme) => theme.palette.customColor.textSecondary,
                    }}
                  >
                    {pickupAddress}
                  </Typography>
                </Stack>
              </Box>
            </Stack>

            {hasDestination ? (
              <Stack
                direction="row"
                alignItems="flex-start"
                spacing={1.5}
                sx={{ mt: "12px" }}
              >
                <IconChip
                  icon={
                    <i
                      className="fi fi-rr-location-arrow"
                      style={{
                        display: "flex",
                        lineHeight: 1,
                        fontSize: "13px",
                      }}
                    />
                  }
                />
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    spacing={1}
                  >
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 500,
                        lineHeight: 1.1,
                        letterSpacing: "-0.42px",
                        color: (theme) => theme.palette.neutral[1050],
                      }}
                    >
                      {t("Destination To")}
                    </Typography>
                  </Stack>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: 400,
                      lineHeight: 1.2,
                      letterSpacing: "-0.42px",
                      color: (theme) => theme.palette.customColor.textSecondary,
                    }}
                  >
                    {destinationAddress}
                  </Typography>
                </Box>
              </Stack>
            ) : null}
          </Box>
        ) : (
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                border: (theme) => `1px solid ${theme.palette.divider}`,
                borderRadius: "50%",
                overflow: "hidden",
                flexShrink: 0,
                width: "32px",
                height: "32px",
              }}
            >
              <CustomImageContainer
                src={tripDetails?.provider?.logo_full_url}
                width="32px"
                height="32px"
                objectfit="cover"
              />
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" alignItems="baseline" spacing={0.75}>
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 400,
                    color: (theme) => theme.palette.neutral[1050],
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {tripDetails?.provider?.name}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 400,
                    color: (theme) => theme.palette.neutral[500],
                    flexShrink: 0,
                  }}
                >
                  ({t("Provider")})
                </Typography>
              </Stack>
              {providerAddress ? (
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 400,
                    color: (theme) => theme.palette.neutral[500],
                  }}
                >
                  {providerAddress}
                </Typography>
              ) : null}
            </Box>
            {tripDetails?.provider?.id ? (
              <Link
                href={`/rental/provider/${tripDetails.provider.id}`}
                target="_blank"
              >
                <IconButton
                  size="small"
                  sx={{
                    width: "36px",
                    height: "36px",
                    color: (theme) => theme.palette.info.main,
                  }}
                >
                  <i
                    className="fi fi-rr-arrow-up-right-from-square"
                    style={{ display: "flex", lineHeight: 1, fontSize: "16px" }}
                  />
                </IconButton>
              </Link>
            ) : null}
          </Stack>
        )}

        {!hasDriver && (
          <Box
            sx={{
              backgroundColor: (theme) => theme.palette.info.tertiary,
              borderRadius: "8px",
              px: 1.5,
              py: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: "14px",
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              <Typography
                component="span"
                sx={{ fontSize: "14px", fontWeight: 600 }}
              >
                {t("Note")} :
              </Typography>{" "}
              {t("Pick up your vehicle at the provider's location.")}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default RentalTripSummaryCard;
