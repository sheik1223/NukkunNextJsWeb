import {
  Box,
  CircularProgress,
  IconButton,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import NextImage from "components/NextImage";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { formatDistanceWithUnit } from "helper-functions/formatDistanceWithUnit";
import { rentalTripTypeLabel } from "../utils/tripTypeLabels";

interface RentalLastTripCardProps {
  trip: any;
  onReorder?: () => void;
  isReordering?: boolean;
  showReorder?: boolean;
}

const formatTripDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Figma "Card/Reorder" for rental trips: 280x124, vehicle thumb + names,
// date | provider, pickup line, trip label + amount and a reorder button.
const RentalLastTripCard = ({
  trip,
  onReorder,
  isReordering = false,
  showReorder = true,
}: RentalLastTripCardProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const { configData } = useSelector((state: any) => state.configData);

  const vehicles: any[] = Array.isArray(trip?.trip_details)
    ? trip.trip_details.map((td: any) => td?.vehicle).filter(Boolean)
    : [];
  const vehicleNames = vehicles.map((v) => v?.name).filter(Boolean);
  const title = vehicleNames.length
    ? vehicleNames.join(" & ")
    : trip?.provider?.name || t("Trip");
  const thumbnail = vehicles[0]?.thumbnail_full_url;
  const providerName = trip?.provider?.name || "";
  const pickup =
    trip?.pickup_location?.location_name ||
    trip?.destination_location?.location_name ||
    "";
  const tripType = trip?.trip_type || trip?.rental_type;
  const hours = Number(trip?.estimated_hours) || 0;

  const tripLabel = (() => {
    if (tripType === "day_wise") {
      const days = Math.max(1, Math.round(hours / 24));
      return `${t("Daily Trip")} (${days} ${t(days === 1 ? "Day" : "Days")})`;
    }
    if (tripType === "hourly") {
      return `${t("Hourly Trip")} (${hours} ${t("hrs")})`;
    }
    if (
      tripType === "distance_wise" ||
      tripType === "one_way" ||
      tripType === "round_way"
    ) {
      const distance = Number(trip?.distance) || 0;
      const label = t(`${rentalTripTypeLabel(tripType)} Trip`);
      return distance > 0
        ? `${label} (${formatDistanceWithUnit(distance, configData)})`
        : label;
    }
    if (tripType === "monthly") {
      const months = Number(trip?.duration) || 1;
      return `${t("Month Wise Trip")} (${months} ${t(
        months === 1 ? "Month" : "Months"
      )})`;
    }
    return t("Trip");
  })();

  const handleOpenTrip = () => {
    if (!trip?.id) return;
    router.push({
      pathname: `/rental/trip-status/${trip.id}`,
      query: router.query.module ? { module: router.query.module } : {},
    });
  };

  const mutedText = {
    fontSize: "12px",
    fontWeight: 400,
    color: theme.palette.neutral[500],
    lineHeight: 1.3,
  };

  return (
    <Box
      onClick={handleOpenTrip}
      sx={{
        width: { xs: "260px", md: "280px" },
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        p: "12px",
        borderRadius: "12px",
        backgroundColor: theme.palette.background.paper,
        cursor: "pointer",
        boxSizing: "border-box",
      }}
    >
      <Stack direction="row" alignItems="center" gap="6px">
        <Box
          sx={{
            width: 72,
            height: 36,
            borderRadius: "6px",
            overflow: "hidden",
            flexShrink: 0,
            backgroundColor: theme.palette.background.secondary,
            "& img": { width: "100%", height: "100%", objectFit: "cover" },
          }}
        >
          <NextImage
            src={thumbnail}
            alt={title}
            width={72}
            height={36}
            objectFit="cover"
            borderRadius="6px"
            aspectRatio="2 / 1"
          />
        </Box>
        <Stack sx={{ flex: 1, minWidth: 0, gap: "2px" }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 700,
              color: theme.palette.neutral[1050],
              lineHeight: 1.1,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </Typography>
          <Stack
            direction="row"
            alignItems="center"
            gap="4px"
            sx={{ minWidth: 0 }}
          >
            <Typography sx={{ ...mutedText, whiteSpace: "nowrap" }}>
              {formatTripDate(trip?.created_at)}
            </Typography>
            {providerName && (
              <>
                <Box
                  sx={{
                    width: "1px",
                    height: "14px",
                    borderRadius: "9999px",
                    backgroundColor: theme.palette.customColor.tagBg,
                    flexShrink: 0,
                  }}
                />
                <Typography
                  sx={{
                    ...mutedText,
                    lineHeight: 1.2,
                    letterSpacing: "-0.36px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {providerName}
                </Typography>
              </>
            )}
          </Stack>
        </Stack>
      </Stack>

      {pickup && (
        <Stack direction="row" alignItems="center" gap="2px" sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 14,
              height: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <i
              className="fi fi-rr-marker"
              style={{
                fontSize: "10px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[500],
              }}
            />
          </Box>
          <Typography
            sx={{
              ...mutedText,
              flex: 1,
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {pickup}
          </Typography>
        </Stack>
      )}

      <Stack direction="row" alignItems="center" gap="12px">
        <Stack
          direction="row"
          alignItems="center"
          gap="4px"
          sx={{
            flex: 1,
            minWidth: 0,
            height: "32px",
            pl: "4px",
            pr: "8px",
            borderRadius: "8px",
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Typography
            sx={{
              ...mutedText,
              lineHeight: 1.2,
              letterSpacing: "-0.36px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {tripLabel}
          </Typography>
          <Typography
            sx={{
              flex: 1,
              minWidth: 0,
              textAlign: "right",
              fontSize: "14px",
              fontWeight: 600,
              color: theme.palette.neutral[1050],
              lineHeight: 1.2,
              letterSpacing: "-0.42px",
              whiteSpace: "nowrap",
            }}
          >
            {getAmountWithSign(trip?.trip_amount)}
          </Typography>
        </Stack>
        {showReorder && (
          <IconButton
            aria-label={t("Reorder")}
            disabled={isReordering}
            onClick={(event) => {
              event.stopPropagation();
              if (isReordering) return;
              onReorder?.();
            }}
            sx={{
              width: 32,
              height: 32,
              p: 0,
              borderRadius: "8px",
              flexShrink: 0,
              backgroundColor: theme.palette.primary.main,
              "&:hover": { backgroundColor: theme.palette.primary.dark },
              "&.Mui-disabled": {
                backgroundColor: theme.palette.primary.main,
                opacity: 0.8,
              },
            }}
          >
            {isReordering ? (
              <CircularProgress
                size={16}
                thickness={5}
                sx={{ color: theme.palette.common.white }}
              />
            ) : (
              <i
                className="fi fi-rr-rotate-right"
                style={{
                  fontSize: "16px",
                  lineHeight: 1,
                  display: "flex",
                  color: theme.palette.common.white,
                }}
              />
            )}
          </IconButton>
        )}
      </Stack>
    </Box>
  );
};

export default RentalLastTripCard;
