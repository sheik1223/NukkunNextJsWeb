import { Box, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import RentalCardWrapper from "../global/RentalCardWrapper";
import { vehicleSpecLabel } from "../utils/vehicleSpecLabel";

export const VEHICLE_FEATURE_ICONS = {
  seating_capacity: "fi fi-rr-users",
  type: "fi fi-rr-car-side",
  air_condition: "fi fi-rr-wind",
  bag_capacity: "fi fi-rr-briefcase",
  transmission_type: "fi fi-rr-command",
  fuel_type: "fi fi-rr-oil-can",
  engine_capacity: "fi fi-rr-car-side",
  engine_power: "fi fi-rr-bolt",
};

const getVehicleFeatures = (vehicle, t) =>
  [
    vehicle?.seating_capacity && {
      key: "seating_capacity",
      label: `${vehicle.seating_capacity} ${t("Seats")}`,
    },
    vehicle?.type && { key: "type", label: vehicleSpecLabel(vehicle.type, t) },
    Number(vehicle?.bag_capacity) > 0 && {
      key: "bag_capacity",
      label: `${vehicle.bag_capacity} ${t(
        Number(vehicle.bag_capacity) === 1 ? "Bag" : "Bags"
      )}`,
    },
    vehicle?.air_condition > 0 && {
      key: "air_condition",
      label: t("Air Conditioning"),
    },
    vehicle?.engine_capacity && {
      key: "engine_capacity",
      label: `${vehicle.engine_capacity} ${t("cc Engine")}`,
      keepCase: true,
    },
    vehicle?.transmission_type && {
      key: "transmission_type",
      label: vehicleSpecLabel(vehicle.transmission_type, t),
    },
    vehicle?.fuel_type && {
      key: "fuel_type",
      label: vehicleSpecLabel(vehicle.fuel_type, t),
    },
    vehicle?.engine_power && {
      key: "engine_power",
      label: `${vehicle.engine_power} ${t("hp Power")}`,
      keepCase: true,
    },
  ].filter(Boolean);

const VehicleFeatures = ({ vehicleDetails, sx }) => {
  const { t } = useTranslation();
  const features = getVehicleFeatures(vehicleDetails, t);

  if (!features.length) return null;

  return (
    <RentalCardWrapper
      borderRadius="12px"
      padding={{ xs: "16px", md: "20px" }}
      sx={{ boxShadow: "none", gap: "16px", ...sx }}
    >
      <Typography
        component="h2"
        sx={{
          fontSize: { xs: "18px", md: "24px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: { xs: "-0.03em", md: "-0.05em" },
          color: "neutral.1050",
        }}
      >
        {t("Vehicle Feature")}
      </Typography>
      <Box
        sx={{
          width: "100%",
          display: "grid",
          gap: "16px",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            sm: "repeat(3, minmax(0, 1fr))",
            md: "repeat(4, minmax(0, 1fr))",
            lg: "repeat(6, minmax(0, 1fr))",
          },
        }}
      >
        {features.map(({ key, label, keepCase }) => (
          <Stack
            key={key}
            direction="row"
            alignItems="center"
            justifyContent="center"
            gap="4px"
            sx={{
              p: "8px",
              borderRadius: "8px",
              backgroundColor: "background.default",
              minWidth: 0,
            }}
          >
            <Box
              component="i"
              className={VEHICLE_FEATURE_ICONS[key]}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                width: "16px",
                height: "16px",
                fontSize: "16px",
                lineHeight: 1,
                color: "customColor.ratingCount",
              }}
            />
            {/* Wraps instead of cutting the text off: a cell is only ~120px
                wide beside the booking panel at desktop widths. */}
            <Typography
              sx={{
                minWidth: 0,
                overflowWrap: "anywhere",
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
                textAlign: "center",
                textTransform: keepCase ? "none" : "capitalize",
                color: "customColor.textNeutral",
              }}
            >
              {label}
            </Typography>
          </Stack>
        ))}
      </Box>
    </RentalCardWrapper>
  );
};

export default VehicleFeatures;
