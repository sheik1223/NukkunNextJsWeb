import { Box, Stack, Typography } from "@mui/material";
import { t } from "i18next";
import StatusBadge from "components/common/StatusBadge";
import { getAmountWithSign } from "helper-functions/CardHelpers";

// "unpaid" → "Unpaid", "partially_paid" → "Partially paid".
export const statusLabel = (status) =>
  status
    ? t(status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " "))
    : "";

const RentalPaymentInfoCard = ({ tripDetails }) => {
  // The fare is paid once the trip ends (API §10a): cash reads "Pay After Trip".
  const method = tripDetails?.payment_method;
  const isCash = !method || method === "cash_payment";
  const isPaid = tripDetails?.payment_status === "paid";
  const paymentMethodLabel = isCash
    ? isPaid
      ? t("Cash Payment")
      : t("Pay After Trip")
    : t(method.replace(/_/g, " "));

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
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
        <Typography
          sx={{
            fontSize: { xs: "16px", md: "18px" },
            fontWeight: 700,
            lineHeight: 1.1,
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {t("Payment Info")}
        </Typography>
        {tripDetails?.payment_status && (
          <StatusBadge
            status={tripDetails.payment_status}
            label={statusLabel(tripDetails.payment_status)}
          />
        )}
      </Stack>

      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Box
          component="i"
          className="fi fi-sr-money-bill-wave"
          sx={{
            display: "flex",
            lineHeight: 1,
            fontSize: "20px",
            color: (theme) => theme.palette.neutral[400],
          }}
        />
        <Typography
          sx={{
            flex: 1,
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: 500,
            lineHeight: 1.1,
            letterSpacing: "-0.48px",
            color: (theme) => theme.palette.neutral[1050],
            textTransform: "capitalize",
          }}
        >
          {paymentMethodLabel}
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "16px", md: "18px" },
            fontWeight: 400,
            letterSpacing: "-0.54px",
            fontVariantNumeric: "tabular-nums",
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {getAmountWithSign(tripDetails?.trip_amount)}
        </Typography>
      </Stack>
    </Box>
  );
};

export default RentalPaymentInfoCard;
