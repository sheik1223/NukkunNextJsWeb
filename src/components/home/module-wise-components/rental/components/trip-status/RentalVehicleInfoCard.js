import { Box, Stack, Typography } from "@mui/material";
import { t } from "i18next";
import { useSelector } from "react-redux";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { distanceUnitText } from "../utils/distanceUnit";
import {
  buildTripOptions,
  fromApiTripType,
  isDistanceTrip,
} from "../vehicle-details/vehicleTripOptions";

const UNIT_SUFFIX = {
  hourly: "/hr",
  day_wise: "/day",
  month_wise: "/month",
};

// How many hours, days or months a time-based line is charged for.
const timeUnits = (tripType, item, tripDetails) => {
  const duration = Number(item?.duration || tripDetails?.duration) || 0;
  const hours =
    Number(item?.estimated_hours || tripDetails?.estimated_hours) || 0;
  if (tripType === "hourly") return duration || hours;
  if (tripType === "day_wise") return duration || hours / 24;
  return tripType === "month_wise" ? duration : 0;
};

// The booked per-unit rate, from the `vehicle_details` rate snapshot (`prices`
// or `pricing`, API §9). A line's `price` is its total, like a cart line's, so
// it only gives a rate divided by the trip's length. With no way to get a rate
// no price is shown: this card never shows a total.
const lineRate = (item, tripDetails, configData) => {
  const apiType = item?.rental_type ?? tripDetails?.trip_type ?? "";
  const tripType = fromApiTripType(apiType);
  const suffix = isDistanceTrip(tripType)
    ? distanceUnitText(configData).rate
    : UNIT_SUFFIX[tripType] ?? null;
  const drivenBy = item?.driven_by ?? tripDetails?.driven_by ?? "driver";
  const snapshot = item?.vehicle_details?.prices?.find(
    (row) => row?.driven_by === drivenBy && row?.trip_type === apiType
  );
  const snapshotRate = Number(snapshot?.discounted_price ?? snapshot?.price);
  if (snapshotRate > 0) return { price: snapshotRate, suffix };
  const option = buildTripOptions(item?.vehicle_details, drivenBy).find(
    (row) => row.value === tripType
  );
  if (option) return { price: option.unitPrice, suffix };
  const total = Number(item?.calculated_price || item?.price) || 0;
  const units =
    timeUnits(tripType, item, tripDetails) * (Number(item?.quantity) || 1);
  return total > 0 && units > 0
    ? { price: total / units, suffix }
    : { price: null, suffix: null };
};

const RentalVehicleInfoCard = ({ tripDetails }) => {
  const { configData } = useSelector((state) => state.configData);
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
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          color: (theme) => theme.palette.neutral[1050],
          mb: 2,
        }}
      >
        {t("Vehicle Info")}
      </Typography>

      <Stack spacing={1.5}>
        {tripDetails?.trip_details?.map((item, index) => {
          const rate = lineRate(item, tripDetails, configData);
          return (
            <Stack
              key={index}
              direction="row"
              alignItems="flex-start"
              spacing={1.5}
            >
              <Box
                sx={{
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  borderRadius: "8px",
                  overflow: "hidden",
                  flexShrink: 0,
                  width: "67px",
                  height: "50px",
                }}
              >
                <CustomImageContainer
                  src={
                    // `||` not `??`: an empty-string URL must fall through to
                    // the assigned unit's full URL that some responses send.
                    item?.vehicle_details?.thumbnail_full_url ||
                    tripDetails?.vehicle_identity?.find(
                      (unit) => unit?.trip_details_id === item?.id
                    )?.vehicle_thumbnail ||
                    item?.vehicle?.thumbnail_full_url
                  }
                  width="67px"
                  height="50px"
                  objectfit="cover"
                />
              </Box>
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 400,
                    lineHeight: 1.1,
                    color: (theme) => theme.palette.neutral[1050],
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item?.vehicle_details?.name}
                </Typography>
                {rate.price != null && (
                <Stack direction="row" alignItems="baseline" spacing={0.5}>
                  <Typography
                    sx={{
                      fontSize: "18px",
                      fontWeight: 700,
                      lineHeight: 1.1,
                      fontVariantNumeric: "tabular-nums",
                      color: (theme) => theme.palette.neutral[1050],
                    }}
                  >
                    {getAmountWithSign(rate.price)}
                  </Typography>
                  {rate.suffix && (
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 400,
                        color: (theme) =>
                          theme.palette.customColor.textSecondary,
                      }}
                    >
                      {t(rate.suffix)}
                    </Typography>
                  )}
                </Stack>
                )}
                {item?.license_plate_number?.length ? (
                  <Stack spacing={0.5}>
                    {item.license_plate_number.map((plate, plateIndex) => (
                      <Stack
                        key={plateIndex}
                        direction="row"
                        alignItems="center"
                        spacing={0.5}
                      >
                        <Typography
                          sx={{
                            fontSize: { xs: "12px", md: "14px" },
                            fontWeight: 400,
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                            color: (theme) => theme.palette.neutral[1050],
                          }}
                        >
                          {t("License Number")} :
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: { xs: "12px", md: "14px" },
                            fontWeight: 600,
                            minWidth: 0,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            color: (theme) => theme.palette.neutral[1050],
                          }}
                        >
                          {plate}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                ) : null}
              </Box>
              <Box
                sx={{
                  px: 1,
                  py: 0.5,
                  borderRadius: "8px",
                  backgroundColor: (theme) =>
                    theme.palette.background.secondary,
                  flexShrink: 0,
                  alignSelf: "flex-start",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    color: (theme) => theme.palette.neutral[1050],
                  }}
                >
                  {item?.quantity || 1}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
};

export default RentalVehicleInfoCard;
