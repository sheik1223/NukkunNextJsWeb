import React from "react";
import PropTypes from "prop-types";
import { Stack, Typography, useTheme } from "@mui/material";
import { CustomStackFullWidth } from "../../../styled-components/CustomStyles.style";
import { t } from "i18next";
import {
  getAmountWithSign,
  getDiscountedAmount,
} from "../../../helper-functions/CardHelpers";
import { Box } from "@mui/system";

// Total label / amount type styles, shared with the pharmacy card layout.
export const totalLabelSx = {
  fontSize: { xs: "13px", md: "16px" },
  fontWeight: 500,
  lineHeight: 1.1,
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  color: "neutral.1050",
};
export const totalAmountSx = {
  fontWeight: 700,
  fontSize: { xs: "16px", md: "20px" },
  lineHeight: 1.1,
  letterSpacing: "-0.03em",
  color: "neutral.1050",
};

const QuantityButton = ({ onClick, disabled, icon, ariaLabel, theme }) => (
  <Box
    role="button"
    aria-label={ariaLabel}
    aria-disabled={disabled}
    onClick={disabled ? undefined : onClick}
    sx={{
      width: 36,
      height: 36,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "8px",
      cursor: disabled ? "not-allowed" : "pointer",
      color: disabled
        ? theme.palette.customColor.textDefaultSecondary
        : theme.palette.neutral?.[1050] ?? theme.palette.text.primary,
      transition: "color 0.15s ease",
      flexShrink: 0,
      "&:hover": disabled
        ? undefined
        : { backgroundColor: theme.palette.action.hover },
    }}
  >
    <i
      className={icon}
      style={{ fontSize: "16px", display: "flex", lineHeight: 1 }}
    />
  </Box>
);

const IncrementDecrementManager = (props) => {
  const { decrementQuantity, incrementQuantity, modalData, productUpdate } =
    props;
  const theme = useTheme();

  const totalAmount = modalData
    ? getAmountWithSign(
        getDiscountedAmount(
          modalData?.totalPrice,
          modalData?.discount,
          modalData?.discount_type,
          modalData?.store_discount,
          modalData?.quantity
        )
      )
    : "";

  return (
    <CustomStackFullWidth>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          borderRadius: "10px",
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="baseline">
          <Typography sx={totalLabelSx}>{t("Total")}</Typography>
          <Typography sx={totalAmountSx}>{totalAmount}</Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          gap="8px"
          sx={{
            height: 44,
            px: "12px",
            backgroundColor: theme.palette.background.default,
            borderRadius: "8px",
            flexShrink: 0,
          }}
        >
          <QuantityButton
            onClick={decrementQuantity}
            disabled={modalData?.totalPrice === 0 || modalData?.quantity <= 1}
            icon="fi fi-rr-minus-small"
            ariaLabel="decrease quantity"
            theme={theme}
          />
          <Box
            sx={{
              width: 32,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "18px",
                letterSpacing: "-0.03em",
                lineHeight: 1.1,
                fontVariantNumeric: "tabular-nums",
                color: "neutral.1050",
                userSelect: "none",
              }}
            >
              {modalData?.quantity}
            </Typography>
          </Box>
          <QuantityButton
            onClick={incrementQuantity}
            icon="fi fi-rr-plus-small"
            ariaLabel="increase quantity"
            theme={theme}
          />
        </Stack>
      </Stack>
    </CustomStackFullWidth>
  );
};

IncrementDecrementManager.propTypes = {};

export default IncrementDecrementManager;
