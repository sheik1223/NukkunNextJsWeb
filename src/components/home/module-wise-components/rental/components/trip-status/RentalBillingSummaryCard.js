import { Box, Stack, Tooltip, Typography } from "@mui/material";
import { t } from "i18next";
import { getAmountWithSign } from "helper-functions/CardHelpers";

const Row = ({ label, value, isDiscount, isAddition, isTotal, info }) => (
  <Stack direction="row" justifyContent="space-between" alignItems="center">
    <Stack direction="row" alignItems="center" spacing={0.5}>
      <Typography
        sx={{
          fontSize: isTotal ? "16px" : "14px",
          fontWeight: isTotal ? 700 : 400,
          lineHeight: 1.3,
          letterSpacing: isTotal ? "-0.48px" : 0,
          color: (theme) =>
            isTotal
              ? theme.palette.customColor.deliveryText
              : theme.palette.customColor.textSecondary,
        }}
      >
        {label}
      </Typography>
      {info && (
        <Tooltip title={info} arrow placement="top">
          <Box
            component="i"
            tabIndex={0}
            aria-label={info}
            className="fi fi-rr-info"
            sx={{
              display: "flex",
              lineHeight: 1,
              fontSize: "16px",
              cursor: "pointer",
              color: (theme) => theme.palette.customColor.textSecondary,
            }}
          />
        </Tooltip>
      )}
    </Stack>
    <Typography
      sx={{
        fontSize: isTotal ? "16px" : "14px",
        fontWeight: isTotal ? 700 : 400,
        lineHeight: 1.3,
        fontVariantNumeric: "tabular-nums",
        color: (theme) => theme.palette.neutral[1050],
      }}
    >
      {isDiscount ? "- " : isAddition ? "+ " : ""}
      {getAmountWithSign(value)}
    </Typography>
  </Stack>
);

const RentalBillingSummaryCard = ({ tripCost, tripDetails }) => {
  const proDiscountActive =
    tripDetails?.benefit_type !== "coupon" &&
    Number(tripDetails?.pro_discount) > 0;
  const couponDiscountActive = Number(tripDetails?.coupon_discount_amount) > 0;
  // Completion charges (API §9): added to trip_amount when the trip completes;
  // the extra-time tax is already inside tax_amount.
  const charges = tripDetails?.charges;
  const extraTime = Number(charges?.extra_time_charge) || 0;
  const extraMinutes = Number(charges?.extra_time_minutes) || 0;
  const fuelCost = Number(charges?.fuel_cost) || 0;
  const tollCost = Number(charges?.toll_cost) || 0;
  // Round way stay charge, part of the trip cost.
  const stayDays = Number(tripDetails?.stay_days) || 0;
  const stayCharge = (tripDetails?.trip_details ?? []).reduce(
    (sum, line) => sum + (Number(line?.stay_charge) || 0),
    0
  );

  return (
    <Box
      sx={(theme) => ({
        backgroundColor: theme.palette.background.default,
        borderRadius: "8px",
        p: "16px 20px",
        mb: 2.5,
      })}
    >
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: 1.5,
        }}
      >
        {t("Billing Summary")}
      </Typography>

      <Stack spacing={1.5}>
        <Row label={t("Trip Cost")} value={tripCost} />
        {stayCharge > 0 && (
          <Row
            label={`${t("Incl. Stay Charge")} (${stayDays} ${t(
              stayDays === 1 ? "Day" : "Days"
            )})`}
            value={stayCharge}
          />
        )}
        {Number(tripDetails?.discount_on_trip) > 0 && (
          <Row
            label={t("Trip Discount")}
            value={tripDetails?.discount_on_trip}
            isDiscount
          />
        )}
        {proDiscountActive && (
          <Row
            label={`${t("Pro Discount")} (${t("Pro")})`}
            value={tripDetails?.pro_discount}
            isDiscount
          />
        )}
        {couponDiscountActive && (
          <Row
            label={t("Coupon Discount")}
            value={tripDetails?.coupon_discount_amount}
            isDiscount
          />
        )}
        <Row label={t("VAT/TAX")} value={tripDetails?.tax_amount} isAddition />
        <Row
          label={t("Additional Charges")}
          value={tripDetails?.additional_charge}
          isAddition
        />
        {extraTime > 0 && (
          <Row
            label={
              extraMinutes > 0
                ? `${t("Extra Time")} (${extraMinutes} ${t("min")})`
                : t("Extra Time")
            }
            value={extraTime}
            isAddition
          />
        )}
        {fuelCost > 0 && (
          <Row label={t("Fuel Cost")} value={fuelCost} isAddition />
        )}
        {tollCost > 0 && (
          <Row label={t("Toll Cost")} value={tollCost} isAddition />
        )}
        {/* Paid and claimed separately: never part of the total (API §9),
            so no "+" (QA HS-RW-078). */}
        {Number(tripDetails?.security_deposit) > 0 && (
          <Row
            label={t("Security Deposit")}
            value={tripDetails.security_deposit}
            info={t(
              "The security deposit is paid separately and is not included in the total. You can claim it back once the trip is completed and paid, or cancelled."
            )}
          />
        )}
      </Stack>

      <Box
        sx={{
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          mt: 1.5,
          pt: 1.5,
        }}
      >
        <Row label={t("Total")} value={tripDetails?.trip_amount} isTotal />
      </Box>
    </Box>
  );
};

export default RentalBillingSummaryCard;
