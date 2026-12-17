import { Box, Typography } from "@mui/material";
import { t } from "i18next";

// Why the trip ended (API §9): a provider's deny (`canceled_by: vendor`) or a
// customer / admin cancel, with the chosen reason and the optional note.
const LABELS = {
  vendor: "Cancellation Note",
  customer: "Canceled by you",
  admin: "Canceled by admin",
};

const RentalTripDeniedBanner = ({ canceledBy, reason, note }) => {
  const text = [reason, note].filter(Boolean).join(" — ");
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "baseline",
        gap: "10px",
        backgroundColor: (theme) => theme.palette.error.dangerTertiary,
        borderRadius: "8px",
        px: 2,
        py: 1.5,
        // Figma 5506-119270: 20px from the header and from the cards (the
        // page stack already adds 10px on desktop).
        mt: { xs: 1, md: "10px" },
        mb: { xs: 2.5, md: "10px" },
      }}
    >
      <Typography
        sx={{
          flexShrink: 0,
          fontSize: "12px",
          fontWeight: 400,
          lineHeight: 1.3,
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {t(LABELS[canceledBy] ?? "Cancellation Reason")} :
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: "12px", md: "14px" },
          fontWeight: 400,
          lineHeight: 1.3,
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {text ||
          (canceledBy === "vendor"
            ? t("The provider couldn't accept this trip.")
            : t("No reason was given."))}
      </Typography>
    </Box>
  );
};

export default RentalTripDeniedBanner;
