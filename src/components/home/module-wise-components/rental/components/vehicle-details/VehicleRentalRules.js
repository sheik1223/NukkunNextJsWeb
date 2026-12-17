import { Box, Stack, Typography } from "@mui/material";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import RentalCardWrapper from "../global/RentalCardWrapper";
import { buildRentalRules } from "./rentalRulesFromVehicle";

const HIGHLIGHT_VARIANTS = {
  fuel_included: {
    icon: "/static/rental/fuel-included.svg",
    iconSize: "30px",
    backgroundColor: "progressOffer.bg",
  },
  deposit_required: {
    icon: "/static/rental/deposit-required.svg",
    iconSize: "32px",
    backgroundColor: "customColor.statusPendingBg",
  },
};

// Rules and highlights come from the vehicle details API (`other_charges`,
// `trip_limits`, `round_way_stay_charge`, `pricing`); the section hides when
// the vehicle sends none of them (older backends).
const VehicleRentalRules = ({ vehicleDetails, driveType, sx }) => {
  const { t } = useTranslation();
  const { configData } = useSelector((state) => state.configData);
  const { rules, highlights } = useMemo(
    () => buildRentalRules(vehicleDetails, t, driveType, configData),
    [vehicleDetails, t, driveType, configData]
  );

  const visibleHighlights = (highlights ?? []).filter(
    (highlight) => HIGHLIGHT_VARIANTS[highlight?.type]
  );
  const hasRules = Boolean(rules?.length);

  if (!hasRules && !visibleHighlights.length) return null;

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
        {t("Rental Rules & Policies")}
      </Typography>
      {hasRules && (
        <Stack gap="16px" sx={{ width: "100%" }}>
          {rules.map(({ id, title, description }, index) => (
            <Stack
              key={id ?? index}
              direction="row"
              alignItems="flex-start"
              gap="8px"
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  width: { xs: "24px", md: "28px" },
                  height: { xs: "24px", md: "28px" },
                  p: "6px",
                  borderRadius: "4px",
                  backgroundColor: "background.default",
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    fontWeight: 400,
                    lineHeight: 1.2,
                    letterSpacing: "-0.03em",
                    color: "customColor.textDefaultSecondary",
                  }}
                >
                  {index + 1}
                </Typography>
              </Box>
              <Stack gap="2px" sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                  component="h3"
                  sx={{
                    fontSize: { xs: "14px", md: "16px" },
                    fontWeight: { xs: 700, md: 600 },
                    lineHeight: { xs: 1.1, md: 1.3 },
                    letterSpacing: { xs: "-0.03em", md: 0 },
                    textTransform: { xs: "capitalize", md: "none" },
                    color: "customColor.textNeutral",
                  }}
                >
                  {title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: { xs: "12px", md: "14px" },
                    fontWeight: 400,
                    lineHeight: 1.3,
                    color: "customColor.deliveryText",
                  }}
                >
                  {description}
                </Typography>
              </Stack>
            </Stack>
          ))}
        </Stack>
      )}
      {visibleHighlights.length > 0 && (
        <Stack gap="12px" sx={{ width: "100%" }}>
          {visibleHighlights.map(({ type, title, description }) => {
            const { icon, iconSize, backgroundColor } =
              HIGHLIGHT_VARIANTS[type];
            return (
              <Stack
                key={type}
                direction="row"
                alignItems="center"
                gap="12px"
                sx={{ p: "12px", borderRadius: "12px", backgroundColor }}
              >
                <Box
                  component="img"
                  src={icon}
                  alt=""
                  sx={{
                    flexShrink: 0,
                    width: { xs: "24px", md: iconSize },
                    height: { xs: "24px", md: iconSize },
                  }}
                />
                <Stack gap="2px" sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography
                    component="h3"
                    sx={{
                      fontSize: { xs: "14px", md: "16px" },
                      fontWeight: 700,
                      lineHeight: 1.1,
                      letterSpacing: "-0.03em",
                      textTransform: "capitalize",
                      color: "neutral.1050",
                    }}
                  >
                    {title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "14px" },
                      fontWeight: 400,
                      lineHeight: 1.2,
                      letterSpacing: "-0.03em",
                      color: "customColor.textDefaultSecondary",
                    }}
                  >
                    {description}
                  </Typography>
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      )}
    </RentalCardWrapper>
  );
};

export default VehicleRentalRules;
