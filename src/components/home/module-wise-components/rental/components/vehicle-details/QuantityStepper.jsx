import { alpha, Box, ButtonBase, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const StepIcon = ({ plus = false }) => (
  <Box
    component="svg"
    viewBox="0 0 24 24"
    aria-hidden="true"
    sx={{ display: "block", width: "24px", height: "24px" }}
  >
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
    >
      <path d="M5 12h14" />
      {plus && <path d="M12 5v14" />}
    </g>
  </Box>
);

const StepButton = ({ plus, disabled, onClick, label }) => (
  <ButtonBase
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    sx={{
      flex: "none",
      width: "36px",
      height: "36px",
      p: "6px",
      borderRadius: "8px",
      color: (theme) =>
        disabled
          ? theme.palette.customColor.textDefaultSecondary
          : theme.palette.neutral[1050],
      "&:hover": {
        backgroundColor: (theme) =>
          disabled ? "transparent" : alpha(theme.palette.neutral[1050], 0.06),
      },
    }}
  >
    <StepIcon plus={plus} />
  </ButtonBase>
);

const QuantityStepper = ({
  value,
  defaultValue = 1,
  min = 1,
  max,
  step = 1,
  disabled = false,
  onChange,
  // Called when + is pressed at `max`; given, + stays enabled to explain why.
  onLimit,
  sx,
}) => {
  const { t } = useTranslation();
  const isControlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = isControlled ? value : innerValue;

  const canDecrement = !disabled && current - step >= min;
  const atMax = max !== undefined && current + step > max;
  const canIncrement = !disabled && (!atMax || Boolean(onLimit));

  const update = (next) => {
    if (!isControlled) setInnerValue(next);
    onChange?.(next);
  };

  return (
    <Box
      role="group"
      aria-label={t("Quantity")}
      sx={{
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        width: { xs: "136px", md:"191px" },
        height: "44px",
        p: { xs: "0 8px", md:"4px" },
        borderRadius: { xs: "12px", md:"8px" },
        backgroundColor: {
          xs: "background.default",
          md:"background.secondary",
        },
        opacity: disabled ? 0.6 : 1,
        ...sx,
      }}
    >
      <StepButton
        label={t("Decrease quantity")}
        disabled={!canDecrement}
        onClick={() => update(current - step)}
      />
      <Typography
        component="span"
        aria-live="polite"
        sx={{
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: { xs: "0 0 32px", md:"1 1 0" },
          minWidth: 0,
          height: "36px",
          p: "8px 4px",
          fontSize: "18px",
          fontWeight: 700,
          lineHeight: "110%",
          letterSpacing: "-0.03em",
          userSelect: "none",
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {current}
      </Typography>
      <StepButton
        plus
        label={t("Increase quantity")}
        disabled={!canIncrement}
        onClick={() => (atMax ? onLimit?.(max) : update(current + step))}
      />
    </Box>
  );
};

export default QuantityStepper;
