import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useTranslation } from "react-i18next";

interface Props {
  tripId?: number | string;
  amount: number;
  onRetry: () => void;
  onClose: () => void;
  /** The retried payment is on its way. */
  retrying?: boolean;
  /** Button labels (untranslated); checkout uses "Cancel" / "Pay". */
  closeLabel?: string;
  retryLabel?: string;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

/**
 * Shown when the gateway returns from a security deposit payment with
 * `flag=fail|cancel`. The deposit stays unpaid and can be retried (API §10a);
 * the provider can't confirm the trip until it is paid.
 */
const RentalDepositFailedModal = ({
  tripId,
  amount,
  onRetry,
  onClose,
  retrying = false,
  closeLabel = "Pay Later",
  retryLabel = "Try Again",
}: Props) => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        position: "relative",
        width: { xs: "100%", sm: "420px" },
        maxWidth: "100%",
        px: { xs: 3, sm: 4 },
        py: 4,
      }}
    >
      <IconButton
        aria-label={t("Close")}
        onClick={onClose}
        size="small"
        sx={{ position: "absolute", top: 12, right: 12 }}
      >
        <i
          className="fi fi-rr-cross-circle"
          style={{ ...iconSx, fontSize: "20px" }}
        />
      </IconButton>

      <Stack alignItems="center" textAlign="center" gap="16px">
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: (theme) => theme.palette.error.danger,
            backgroundColor: (theme) => theme.palette.error.dangerTertiary,
          }}
        >
          <i
            className="fi fi-rr-triangle-warning"
            style={{ ...iconSx, fontSize: "28px" }}
          />
        </Box>

        <Stack gap="6px" alignItems="center">
          {tripId != null && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 500,
                color: (theme) => theme.palette.customColor.textSecondary,
              }}
            >
              {`${t("Trip")} #${tripId}`}
            </Typography>
          )}
          <Typography
            component="h2"
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: "-0.6px",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Security deposit payment failed!")}
          </Typography>
        </Stack>

        <Box
          sx={{
            width: "100%",
            py: "12px",
            borderRadius: "12px",
            backgroundColor: (theme) => theme.palette.background.default,
          }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {getAmountWithSign(amount)}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              color: (theme) => theme.palette.customColor.textSecondary,
            }}
          >
            {t("Security Deposit")}
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: "14px",
            lineHeight: 1.4,
            color: (theme) => theme.palette.customColor.textSecondary,
          }}
        >
          {t(
            "Your trip is booked, but the provider can't confirm it until the security deposit is paid."
          )}
        </Typography>

        <Stack direction={{ xs: "column", sm: "row" }} gap="12px" width="100%">
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              height: "44px",
              borderRadius: "8px",
              textTransform: "none",
              fontSize: "16px",
              fontWeight: 700,
            }}
          >
            {t(closeLabel)}
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={onRetry}
            disabled={retrying}
            sx={{
              height: "44px",
              borderRadius: "8px",
              textTransform: "none",
              fontSize: "16px",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {t(retryLabel)}
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export default RentalDepositFailedModal;
