import { Box, IconButton, Stack, Typography } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { t } from "i18next";
import { useEffect, useMemo, useState } from "react";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import {
  WalletIllustrationIcon,
  OfflinePaymentIllustrationIcon,
} from "./DepositMethodIcons";

const OPTIONS = [
  {
    key: "wallet",
    Icon: WalletIllustrationIcon,
    title: "Wallet",
    description: "Receive the money directly in your wallet.",
  },
  {
    key: "offline",
    Icon: OfflinePaymentIllustrationIcon,
    title: "Offline",
    description: "Receive the money through your preferred payment method.",
  },
];

const OptionRow = ({ option, selected, onSelect }) => {
  const { Icon } = option;
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={2}
      role="radio"
      aria-checked={selected}
      tabIndex={0}
      onClick={() => onSelect(option.key)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(option.key);
        }
      }}
      sx={{
        cursor: "pointer",
        border: (theme) =>
          `1px solid ${
            selected ? theme.palette.primary.main : theme.palette.divider
          }`,
        borderRadius: "4px",
        p: 1.5,
        backgroundColor: (theme) => theme.palette.background.default,
      }}
    >
      <Box sx={{ flexShrink: 0, display: "flex" }}>
        <Icon size={30} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            lineHeight: 1.1,
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {t(option.title)}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            color: (theme) => theme.palette.neutral[500],
          }}
        >
          {t(option.description)}
        </Typography>
      </Box>
      <Box
        sx={{
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: (theme) =>
            `1px solid ${
              selected ? theme.palette.primary.main : theme.palette.neutral[400]
            }`,
        }}
      >
        {selected ? (
          <Box
            sx={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: (theme) => theme.palette.primary.main,
            }}
          />
        ) : null}
      </Box>
    </Stack>
  );
};

// `claimOptions` is the trip's `deposit.claim_options` ({ wallet, offline },
// API §9): only the options it allows are offered. Without the block (older
// responses) both are shown and the API decides.
const RentalClaimDepositModal = ({
  depositAmount,
  claimOptions,
  onConfirm,
  onClose,
  isLoading,
}) => {
  const options = useMemo(
    () =>
      claimOptions
        ? OPTIONS.filter((option) => claimOptions[option.key])
        : OPTIONS,
    [claimOptions]
  );
  const [method, setMethod] = useState(options[0]?.key ?? null);
  useEffect(() => {
    if (!options.some((option) => option.key === method)) {
      setMethod(options[0]?.key ?? null);
    }
  }, [options, method]);

  return (
    <Box
      sx={{
        width: { xs: "100%", md: "488px" },
        maxWidth: "100%",
        position: "relative",
      }}
    >
      {onClose ? (
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ position: "absolute", top: 12, right: 12, zIndex: 1 }}
        >
          <i
            className="fi fi-rr-cross-circle"
            style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
          />
        </IconButton>
      ) : null}

      <Stack spacing={1} sx={{ px: 3, pt: 2.5, pb: 2 }}>
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 700,
            lineHeight: 1.1,
            color: (theme) => theme.palette.neutral[1050],
            pr: 3,
          }}
        >
          {t("Claim Security Deposit")}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            color: (theme) => theme.palette.neutral[500],
          }}
        >
          {t("Choose how you'd like to receive your")}{" "}
          <Typography
            component="span"
            sx={{
              fontSize: "14px",
              fontWeight: 700,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {getAmountWithSign(depositAmount)}
          </Typography>{" "}
          {t("security deposit.")}
        </Typography>

        <Stack
          spacing={1.5}
          sx={{
            backgroundColor: (theme) => theme.palette.background.default,
            borderRadius: "8px",
            p: 2,
            mt: "12px !important",
          }}
        >
          {options.length ? (
            options.map((option) => (
              <OptionRow
                key={option.key}
                option={option}
                selected={method === option.key}
                onSelect={setMethod}
              />
            ))
          ) : (
            <Typography
              sx={{
                fontSize: "14px",
                textAlign: "center",
                color: (theme) => theme.palette.neutral[500],
              }}
            >
              {t(
                "No way to receive the deposit is available right now. Please contact support."
              )}
            </Typography>
          )}
        </Stack>
      </Stack>

      <Box
        sx={{
          px: 3,
          pt: 1.5,
          pb: 2,
          boxShadow: "0px -1px 2px 0px rgba(0,0,0,0.05)",
        }}
      >
        <LoadingButton
          fullWidth
          variant="contained"
          loading={isLoading}
          disabled={!method}
          onClick={() => onConfirm?.(method)}
          sx={{
            height: "40px",
            borderRadius: "8px",
            textTransform: "none",
            fontSize: "16px",
            fontWeight: 700,
            backgroundColor: (theme) => theme.palette.primary.main,
            boxShadow: "none",
            "&:hover": {
              backgroundColor: (theme) => theme.palette.primary.dark,
              boxShadow: "none",
            },
          }}
        >
          {t("Confirm & Continue")}
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default RentalClaimDepositModal;
