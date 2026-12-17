import { Box, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useTranslation } from "react-i18next";
import RentalCheckoutCard from "./RentalCheckoutCard";

interface Props {
  totalPrice: number;
  /** Self-driven trips use the "Payment Info" layout (Figma 5506-63982). */
  selfDriven?: boolean;
  /** Self-driven deposit due before the trip starts (`charges.security_deposit`); 0 when the vehicle takes none. */
  securityDeposit?: number;
  /** How the deposit will be paid, e.g. "Wallet" or a gateway's title. */
  depositMethodTitle?: string;
  depositMethodIcon?: string;
  onEditDepositMethod?: () => void;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

/**
 * Booking takes no payment: the fare is paid once the trip ends (API §10a).
 * A self-driven trip (Figma 5506-63982) also needs its security deposit,
 * paid right after booking by the method picked here.
 */
const RentalCheckoutPaymentMethod = ({
  totalPrice,
  selfDriven = false,
  securityDeposit = 0,
  depositMethodTitle,
  depositMethodIcon = "fi-sr-wallet",
  onEditDepositMethod,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const textDefault = theme.palette.neutral[1050];
  const hasDeposit = securityDeposit > 0;
  // "Label : amount" rows inside boxes with headings.
  const infoLayout = selfDriven || hasDeposit;

  const method = ({
    icon,
    label,
    amount,
    heading,
    onEdit,
  }: {
    icon: string;
    label: string;
    amount: number;
    heading?: string;
    onEdit?: () => void;
  }) => (
    <Stack
      direction="row"
      alignItems="center"
      gap="16px"
      sx={{
        px: infoLayout ? "16px" : { xs: "8px", md: "12px" },
        py: infoLayout ? "12px" : { xs: "8px", md: "12px" },
        borderRadius: "8px",
        backgroundColor: theme.palette.background.default,
      }}
    >
      <Stack gap="8px" flex={1} minWidth={0}>
        {heading && (
          <Typography
            sx={{
              fontSize: { xs: "14px", md: "16px" },
              lineHeight: 1.1,
              letterSpacing: "-0.48px",
              color: theme.palette.customColor.textSecondary,
            }}
          >
            {heading}
          </Typography>
        )}
        <Stack
          direction="row"
          alignItems="center"
          gap={{ xs: "8px", md: "12px" }}
        >
          <i
            className={`fi ${icon}`}
            style={{
              ...iconSx,
              flexShrink: 0,
              fontSize: "20px",
              color: theme.palette.neutral[400],
            }}
          />
          {/* Self-driven reads "Label : amount"; otherwise the amount sits at the end. */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent={infoLayout ? "flex-start" : "space-between"}
            gap="4px"
            flex={1}
            minWidth={0}
          >
            <Typography
              noWrap
              sx={{
                minWidth: 0,
                fontSize: { xs: "14px", md: "16px" },
                fontWeight: 500,
                lineHeight: 1.1,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                color: textDefault,
              }}
            >
              {infoLayout ? `${label} :` : label}
            </Typography>
            <Typography
              sx={{
                flexShrink: 0,
                fontSize: { xs: "16px", md: "18px" },
                fontWeight: infoLayout ? 700 : 400,
                lineHeight: infoLayout ? 1.1 : 1.2,
                letterSpacing: "-0.54px",
                color: textDefault,
              }}
            >
              {getAmountWithSign(amount)}
            </Typography>
          </Stack>
        </Stack>
      </Stack>
      {onEdit && (
        <IconButton
          aria-label={t("Edit")}
          onClick={onEdit}
          sx={{
            width: 36,
            height: 36,
            flexShrink: 0,
            borderRadius: "8px",
            color: theme.palette.text.info,
          }}
        >
          <i
            className="fi fi-rr-pencil"
            style={{ ...iconSx, fontSize: "16px" }}
          />
        </IconButton>
      )}
    </Stack>
  );

  if (!infoLayout) {
    return (
      <RentalCheckoutCard
        title={t("Payment Method")}
        subtitle={t("Add at least one option to pay for your trip.")}
      >
        {method({
          icon: "fi-sr-money-bill-wave",
          label: t("Pay After Trip"),
          amount: totalPrice,
        })}
      </RentalCheckoutCard>
    );
  }

  return (
    <RentalCheckoutCard
      title={t("Payment Info")}
      subtitle={t("Add at least one option to pay for your trip.")}
    >
      <Stack gap="12px">
        {method({
          icon: "fi-sr-money-bill-wave",
          // One name for the after-trip cash payment (QA HS-RW-059).
          label: t("Pay After Trip"),
          amount: totalPrice,
          heading: t("Trip Cost"),
        })}
        {hasDeposit && (
          <>
            {method({
              icon: depositMethodIcon,
              label: depositMethodTitle || t("Digital Gateway"),
              amount: securityDeposit,
              heading: t("Security Deposit"),
              onEdit: onEditDepositMethod,
            })}
            <Typography
              sx={{
                px: "12px",
                py: "8px",
                borderRadius: "8px",
                fontSize: { xs: "12px", md: "14px" },
                lineHeight: 1.3,
                color: theme.palette.text.info,
                backgroundColor: theme.palette.info.tertiary,
              }}
            >
              {t("Must pay")}{" "}
              <Box component="span" sx={{ fontWeight: 600 }}>
                {getAmountWithSign(securityDeposit)}
              </Box>{" "}
              {t("Security Deposit for self driven")}
            </Typography>
          </>
        )}
      </Stack>
    </RentalCheckoutCard>
  );
};

export default RentalCheckoutPaymentMethod;
