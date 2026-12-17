import { Box, Stack, Typography } from "@mui/material";
import { t } from "i18next";
import StatusBadge from "components/common/StatusBadge";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { statusLabel } from "./RentalPaymentInfoCard";

// How the deposit was paid (`deposit.payment_method`): wallet or a gateway key,
// named and pictured from the config's active gateways.
const depositMethod = (tripDetails, gateways = []) => {
  const key = tripDetails?.deposit?.payment_method;
  if (!key) return { title: t("Security Deposit") };
  if (key === "wallet") return { title: t("Wallet"), icon: "fi-sr-wallet" };
  const gateway = gateways.find((item) => item?.gateway === key);
  return {
    title: gateway?.gateway_title || t(key.replace(/_/g, " ")),
    image: gateway?.gateway_image_full_url,
  };
};

// Claim progress from the trip's `deposit` block (API §9): `claimed` = under
// review; `settled` / `claim.status: approved` = approved, with an optional
// deduction. The method reads "Wallet" or the offline method's name.
export const DEPOSIT_CARD_ID = "rental-security-deposit";

const getClaimDisplayState = (tripDetails) => {
  const deposit = tripDetails?.deposit;
  const claim = deposit?.claim;
  const status = deposit?.status ?? tripDetails?.deposit_status;
  const deductionAmount = Number(claim?.deduction_amount) || 0;
  const methodLabel =
    claim?.method === "wallet"
      ? t("Wallet")
      : claim?.method_name ||
        claim?.info?.method_name ||
        t("your preferred method");

  if (claim?.status === "approved" || status === "settled") {
    return deductionAmount > 0
      ? {
          key: "approved_damage",
          badgeStatus: "approved",
          badgeLabel: t("Approved"),
          deductionAmount,
          deductionReason: claim?.deduction_reason,
          methodLabel,
        }
      : {
          key: "approved",
          badgeStatus: "approved",
          badgeLabel: t("Approved"),
          methodLabel,
        };
  }
  if (status === "claimed" || claim?.status === "under_review") {
    return {
      key: "under_review",
      badgeStatus: "claimed",
      badgeLabel: t("Under Review"),
    };
  }
  return null;
};

const PREVIEW_STATES = {
  under_review: {
    key: "under_review",
    badgeStatus: "claimed",
    badgeLabel: "Under Review",
  },
  approved_request: {
    key: "approved_request",
    badgeStatus: "approved_request",
    badgeLabel: "Approved Request",
  },
  approved: {
    key: "approved",
    badgeStatus: "approved",
    badgeLabel: "Approved",
    methodLabel: t("Bkash"),
  },
  approved_damage: {
    key: "approved_damage",
    badgeStatus: "approved",
    badgeLabel: "Approved",
    deductionAmount: 20,
    deductionReason: "The vehicle's side mirror was damaged",
    methodLabel: t("Bkash"),
  },
};

const RentalSecurityDepositCard = ({
  tripDetails,
  claimable,
  previewStatus,
  gateways,
}) => {
  const depositAmount = previewStatus ? 100 : tripDetails?.security_deposit;
  const depositStatus =
    tripDetails?.deposit?.status ?? tripDetails?.deposit_status;
  const method = depositMethod(tripDetails, gateways);

  if (
    !previewStatus &&
    (!(Number(depositAmount) > 0) || depositStatus === "none")
  )
    return null;

  const claimState = previewStatus
    ? PREVIEW_STATES[previewStatus]
    : getClaimDisplayState(tripDetails);

  return (
    <Box
      id={DEPOSIT_CARD_ID}
      sx={{
        scrollMarginTop: "90px",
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
          {t("Security Deposit Payment")}
        </Typography>
        {claimable ? (
          <StatusBadge status="not_claimed" label={t("Not Claimed")} />
        ) : claimState ? (
          <StatusBadge
            status={claimState.badgeStatus}
            label={t(claimState.badgeLabel)}
          />
        ) : depositStatus ? (
          <StatusBadge
            status={depositStatus}
            label={statusLabel(depositStatus)}
          />
        ) : null}
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ mb: claimState ? 1.5 : 0 }}
      >
        {method.image ? (
          <Box
            sx={{
              width: 32,
              height: 24,
              flexShrink: 0,
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            <CustomImageContainer
              src={method.image}
              width="32px"
              height="24px"
              objectfit="contain"
            />
          </Box>
        ) : (
          <Box
            component="i"
            className={`fi ${method.icon ?? "fi-sr-money-bill-wave"}`}
            sx={{
              display: "flex",
              lineHeight: 1,
              fontSize: "20px",
              color: (theme) => theme.palette.neutral[400],
            }}
          />
        )}
        <Typography
          sx={{
            flex: 1,
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: 500,
            lineHeight: 1.1,
            color: (theme) => theme.palette.neutral[1050],
            textTransform: "capitalize",
          }}
        >
          {method.title}
        </Typography>
        {claimState?.deductionAmount > 0 ? (
          <Box
            sx={{
              backgroundColor: (theme) => theme.palette.error.dangerTertiary,
              borderRadius: "8px",
              px: 1,
              py: 0.25,
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: "12px", md: "14px" },
                color: (theme) => theme.palette.error.danger,
              }}
            >
              {t("Deduct")} {getAmountWithSign(claimState.deductionAmount)}
            </Typography>
          </Box>
        ) : null}
        <Typography
          sx={{
            fontSize: claimState ? "16px" : { xs: "16px", md: "18px" },
            fontWeight: claimState ? 500 : 400,
            letterSpacing: "-0.54px",
            fontVariantNumeric: "tabular-nums",
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {getAmountWithSign(depositAmount)}
        </Typography>
      </Stack>

      {claimState?.deductionAmount > 0 ? (
        <Box
          sx={{
            border: (theme) => `1px solid ${theme.palette.error.dangerBorder}`,
            borderRadius: "8px",
            px: 2,
            py: 1.5,
            mt: 1.5,
            display: "flex",
            gap: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              fontWeight: 400,
              color: (theme) => theme.palette.error.danger,
              flexShrink: 0,
            }}
          >
            {t("Deduct Reason")} :
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {claimState.deductionReason}
          </Typography>
        </Box>
      ) : null}

      {claimState?.key === "approved" ||
      claimState?.key === "approved_damage" ? (
        <Box
          sx={{
            backgroundColor: (theme) => theme.palette.background.default,
            borderRadius: "8px",
            px: 1.5,
            py: 1,
            mt: 1.5,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Your security deposit received to")}{" "}
            <Typography
              component="span"
              sx={{ fontSize: { xs: "12px", md: "14px" }, fontWeight: 600 }}
            >
              {claimState.methodLabel}
            </Typography>
            . {t("Please check.")}
          </Typography>
        </Box>
      ) : null}

      {depositStatus === "paid" && !claimable && !claimState ? (
        <Box
          sx={{
            backgroundColor: (theme) => theme.palette.info.tertiary,
            borderRadius: "8px",
            px: 1.5,
            py: 1,
            mt: 1.5,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              color: (theme) => theme.palette.text.info,
            }}
          >
            {t("Your")}{" "}
            <Typography
              component="span"
              sx={{ fontSize: { xs: "12px", md: "14px" }, fontWeight: 600 }}
            >
              {getAmountWithSign(depositAmount)}
            </Typography>{" "}
            {/* Nothing is refunded automatically: the customer claims it (QA remark, API §9). */}
            {t(
              "deposit is held. You can claim it back once the trip is completed and paid, or cancelled."
            )}
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
};

export default RentalSecurityDepositCard;
