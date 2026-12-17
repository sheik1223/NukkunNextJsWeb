import {
  Box,
  ButtonBase,
  Drawer,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/** How the self-driven security deposit is paid (RENTAL_API_CHANGES §10a). */
export interface DepositMethod {
  method: "wallet" | "digital_payment";
  /** `active_payment_method_list[*].gateway` for a digital payment. */
  gateway?: string;
  title: string;
}

export interface DepositGateway {
  gateway: string;
  gateway_title?: string;
  gateway_image_full_url?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  value: DepositMethod | null;
  onChange: (method: DepositMethod) => void;
  gateways: DepositGateway[];
  /** Signed-in customers with the wallet on. */
  walletAvailable: boolean;
  walletBalance?: number;
  amount: number;
  /** Confirm button text (untranslated); "Pay" when picking pays at once. */
  confirmLabel?: string;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

const sameMethod = (a: DepositMethod | null, b: DepositMethod) =>
  a?.method === b.method && (a?.gateway ?? "") === (b.gateway ?? "");

/** "Security Deposit Payment Methods" sidebar (Figma 5506-63844). */
const RentalDepositMethodDrawer = ({
  open,
  onClose,
  value,
  onChange,
  gateways,
  walletAvailable,
  walletBalance,
  amount,
  confirmLabel = "Confirm Payment Method",
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [selected, setSelected] = useState<DepositMethod | null>(value);
  useEffect(() => {
    if (open) setSelected(value);
  }, [open, value]);

  const textDefault = theme.palette.neutral[1050];
  const options: Array<
    DepositMethod & { image?: string; note?: string; disabled?: boolean }
  > = [
    ...(walletAvailable
      ? [
          {
            method: "wallet" as const,
            title: t("Wallet"),
            note:
              walletBalance != null
                ? `${t("Balance")}: ${getAmountWithSign(walletBalance)}`
                : undefined,
            // The wallet must cover the whole deposit.
            disabled: walletBalance != null && walletBalance < amount,
          },
        ]
      : []),
    ...gateways.map((item) => ({
      method: "digital_payment" as const,
      gateway: item.gateway,
      title: item.gateway_title || item.gateway,
      image: item.gateway_image_full_url,
    })),
  ];

  return (
    <Drawer
      anchor={theme.direction === "rtl" ? "left" : "right"}
      open={open}
      onClose={onClose}
      sx={{ zIndex: theme.zIndex.modal + 1 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 500 },
          maxWidth: "100%",
          backgroundColor: theme.palette.background.paper,
          boxShadow: `0px 16px 16px ${alpha(theme.palette.common.black, 0.3)}`,
        },
      }}
    >
      <Stack sx={{ height: "100%" }}>
        <Stack
          direction="row"
          alignItems="center"
          gap="12px"
          sx={{ pl: "12px", pr: "6px", pt: "8px", pb: "6px" }}
        >
          <Typography
            sx={{
              flex: 1,
              px: "8px",
              pt: "8px",
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.6px",
              color: textDefault,
            }}
          >
            {t("Security Deposit Payment Methods")}
          </Typography>
          <IconButton
            aria-label={t("Close")}
            onClick={onClose}
            sx={{
              p: "12px",
              borderRadius: "16px",
              color: theme.palette.customColor.textSecondary,
            }}
          >
            <i
              className="fi fi-rr-cross-circle"
              style={{ ...iconSx, fontSize: "20px" }}
            />
          </IconButton>
        </Stack>

        <Stack
          role="radiogroup"
          aria-label={t("Security Deposit Payment Methods")}
          gap="20px"
          sx={{ flex: 1, overflowY: "auto", px: "24px", py: "16px" }}
        >
          {options.map((option, index) => {
            const active = sameMethod(selected, option);
            return (
              <Fragment key={`${option.method}-${option.gateway ?? ""}`}>
                {index > 0 && (
                  <Box
                    sx={{
                      height: "1px",
                      flexShrink: 0,
                      backgroundColor: theme.palette.background.secondary,
                    }}
                  />
                )}
                <ButtonBase
                  role="radio"
                  aria-checked={active}
                  disabled={option.disabled}
                  onClick={() =>
                    setSelected({
                      method: option.method,
                      gateway: option.gateway,
                      title: option.title,
                    })
                  }
                  sx={{
                    justifyContent: "flex-start",
                    gap: "2px",
                    textAlign: "left",
                    borderRadius: "8px",
                    opacity: option.disabled ? 0.5 : 1,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    gap="6px"
                    flex={1}
                    minWidth={0}
                  >
                    {option.image ? (
                      <Box
                        component="img"
                        src={option.image}
                        alt=""
                        sx={{
                          height: 24,
                          maxWidth: 118,
                          objectFit: "contain",
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <i
                        className="fi fi-sr-wallet"
                        style={{
                          ...iconSx,
                          fontSize: "18px",
                          color: theme.palette.neutral[400],
                        }}
                      />
                    )}
                    <Stack minWidth={0}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: "16px",
                          fontWeight: active ? 700 : 400,
                          lineHeight: 1.1,
                          letterSpacing: "-0.48px",
                          textTransform: "capitalize",
                          color: textDefault,
                        }}
                      >
                        {option.title}
                      </Typography>
                      {option.note && (
                        <Typography
                          sx={{
                            mt: "4px",
                            fontSize: "12px",
                            color: theme.palette.customColor.textSecondary,
                          }}
                        >
                          {option.note}
                        </Typography>
                      )}
                    </Stack>
                  </Stack>
                  <Box
                    sx={{
                      position: "relative",
                      width: 24,
                      height: 24,
                      flexShrink: 0,
                      borderRadius: "50%",
                      border: `1.2px solid ${
                        active
                          ? theme.palette.customColor.radioSelected
                          : theme.palette.neutral[450]
                      }`,
                      "&::after": active
                        ? {
                            content: '""',
                            position: "absolute",
                            inset: "25%",
                            borderRadius: "50%",
                            backgroundColor:
                              theme.palette.customColor.radioSelected,
                          }
                        : undefined,
                    }}
                  />
                </ButtonBase>
              </Fragment>
            );
          })}
        </Stack>

        <Box sx={{ px: "24px", py: "20px" }}>
          <ButtonBase
            disabled={!selected}
            onClick={() => {
              if (selected) onChange(selected);
              onClose();
            }}
            sx={{
              width: "100%",
              height: 44,
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              color: theme.palette.primary.contrastText,
              backgroundColor: theme.palette.primary.main,
              "&:hover": { backgroundColor: theme.palette.primary.dark },
              "&.Mui-disabled": { opacity: 0.5 },
            }}
          >
            {t(confirmLabel)}
          </ButtonBase>
        </Box>
      </Stack>
    </Drawer>
  );
};

export default RentalDepositMethodDrawer;
