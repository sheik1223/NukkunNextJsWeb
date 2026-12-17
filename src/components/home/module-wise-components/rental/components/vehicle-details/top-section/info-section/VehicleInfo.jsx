import { Box, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

export default function VehicleInfo({ vehicleDetails, gapBelow = "20px" }) {
  const { t } = useTranslation();
  const rating = Number(vehicleDetails?.avg_rating);
  const similarCount = vehicleDetails?.total_vehicles;

  return (
    <Stack gap="12px" sx={{ width: "100%", mb: { xs: "16px", md: gapBelow } }}>
      <Typography
        component="h1"
        sx={{
          fontSize: { xs: "18px", md: "24px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: { xs: "-0.03em", md: "-0.05em" },
          color: "neutral.1050",
        }}
      >
        {vehicleDetails?.name}
      </Typography>

      {rating > 0 && (
        <Stack direction="row" alignItems="center" gap="6px">
          <Stack direction="row" alignItems="center" gap="2px">
            <Box
              component="i"
              className="fi fi-sr-star"
              sx={{
                display: "flex",
                fontSize: "14px",
                lineHeight: 1,
                color: "customColor.ratingStar",
              }}
            />
            <Typography
              sx={{
                fontSize: { xs: "14px", md: "16px" },
                fontWeight: { xs: 400, md: 500 },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                color: "neutral.1050",
              }}
            >
              {rating.toFixed(1)}
            </Typography>
          </Stack>
          {/* Opens the reviews below (QA HS-RW-043). */}
          <Typography
            component="button"
            type="button"
            onClick={() =>
              document
                .getElementById("vehicle-reviews")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            sx={{
              p: 0,
              border: 0,
              background: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              fontSize: { xs: "14px", md: "16px" },
              fontWeight: 400,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              textDecoration: "underline",
              textTransform: "capitalize",
              color: "customColor.textDefaultSecondary",
            }}
          >
            ({vehicleDetails?.total_reviews} {t("Reviews")})
          </Typography>
        </Stack>
      )}

      {Boolean(similarCount) && (
        <Stack
          direction="row"
          alignItems="center"
          gap="4px"
          sx={{
            alignSelf: "flex-start",
            px: "6px",
            py: "4px",
            borderRadius: "8px",
            backgroundColor: "background.default",
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: { xs: "14px", md: "16px" },
              fontWeight: { xs: 700, md: 500 },
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "neutral.1050",
            }}
          >
            {similarCount}
          </Typography>
          <Typography
            component="span"
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              fontWeight: 400,
              lineHeight: { xs: 1.2, md: 1.1 },
              letterSpacing: "-0.03em",
              textTransform: { xs: "none", md: "capitalize" },
              color: "customColor.textDefaultSecondary",
            }}
          >
            {t("Similar")} {t("Vehicle")}
          </Typography>
        </Stack>
      )}
    </Stack>
  );
}
