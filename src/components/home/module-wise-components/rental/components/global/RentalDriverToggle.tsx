import React from "react";
import { alpha, Box, Typography, useTheme, type SxProps, type Theme } from "@mui/material";
import { useTranslation } from "react-i18next";
import type { DriverType } from "../home/useRentalSearchForm";

export interface DriverToggleOption {
  value: DriverType;
  label: string;
  icon: string;
}

interface Props {
  options: DriverToggleOption[];
  value: DriverType;
  onChange: (value: DriverType) => void;
  optionSx?: SxProps<Theme>;
  iconSx?: SxProps<Theme>;
  labelSx?: SxProps<Theme>;
  sx?: SxProps<Theme>;
}

const TRANSITION = "0.2s ease";

// One dark thumb slides between the options. Fading a separate background on
// each button left both of them half dark, and the text unreadable, mid-switch.
const RentalDriverToggle = ({
  options,
  value,
  onChange,
  optionSx,
  iconSx,
  labelSx,
  sx,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const textNeutral =
    theme.palette.customColor?.textNeutral ?? theme.palette.neutral[1050];
  const activeText =
    theme.palette.mode === "dark"
      ? theme.palette.background.paper
      : theme.palette.common.white;
  const activeIndex = options.findIndex((option) => option.value === value);
  const direction = theme.direction === "rtl" ? -1 : 1;

  return (
    <Box
      sx={[
        {
          position: "relative",
          display: "grid",
          gridTemplateColumns: `repeat(${options.length || 1}, minmax(0, 1fr))`,
          backgroundColor: theme.palette.background.default,
          borderRadius: "8px",
          overflow: "hidden",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {activeIndex >= 0 && (
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: 0,
            bottom: 0,
            insetInlineStart: 0,
            width: `${100 / options.length}%`,
            backgroundColor: textNeutral,
            transform: `translateX(${activeIndex * 100 * direction}%)`,
            transition: `transform ${TRANSITION}`,
          }}
        />
      )}
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Box
            key={option.value}
            component="button"
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) onChange(option.value);
            }}
            sx={[
              {
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 0,
                border: 0,
                outline: "none",
                fontFamily: "inherit",
                backgroundColor: "transparent",
                cursor: active ? "default" : "pointer",
                color: active ? activeText : textNeutral,
                transition: `color ${TRANSITION}, background-color ${TRANSITION}`,
                "&:hover": {
                  backgroundColor: active ? "transparent" : alpha(textNeutral, 0.06),
                },
              },
              ...(Array.isArray(optionSx) ? optionSx : [optionSx]),
            ]}
          >
            <Box
              component="i"
              className={option.icon}
              sx={[
                { display: "flex", lineHeight: 1 },
                ...(Array.isArray(iconSx) ? iconSx : [iconSx]),
              ]}
            />
            <Typography
              component="span"
              sx={[
                {
                  textTransform: "capitalize",
                  whiteSpace: "nowrap",
                  color: "inherit",
                },
                ...(Array.isArray(labelSx) ? labelSx : [labelSx]),
                { fontWeight: active ? 700 : 500 },
              ]}
            >
              {t(option.label)}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default RentalDriverToggle;
