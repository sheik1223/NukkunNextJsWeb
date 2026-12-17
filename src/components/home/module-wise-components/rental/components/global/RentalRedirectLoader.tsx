import { CircularProgress, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

type Props = {
  /** Headline, in English; translated here. */
  title: string;
  /** Optional line under it saying where the customer is being taken. */
  subtitle?: string;
};

/**
 * "You are being taken somewhere" state for a page the customer only passes
 * through — a payment gateway returning to a page that immediately redirects.
 * Showing the destination's own content here would render it against data the
 * booking has already cleared, so the wait gets a screen of its own.
 */
const RentalRedirectLoader = ({ title, subtitle }: Props) => {
  const { t } = useTranslation();
  return (
    <Stack
      role="status"
      aria-live="polite"
      alignItems="center"
      justifyContent="center"
      gap="16px"
      sx={{
        width: "100%",
        minHeight: { xs: "60vh", md: "70vh" },
        px: "16px",
        textAlign: "center",
      }}
    >
      <CircularProgress
        size={48}
        thickness={4}
        sx={{ color: (theme) => theme.palette.primary.main }}
      />
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 600,
          lineHeight: 1.3,
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {t(title)}
      </Typography>
      {subtitle ? (
        <Typography
          sx={{
            fontSize: "14px",
            lineHeight: 1.3,
            color: (theme) => theme.palette.neutral[500],
          }}
        >
          {t(subtitle)}
        </Typography>
      ) : null}
    </Stack>
  );
};

export default RentalRedirectLoader;
