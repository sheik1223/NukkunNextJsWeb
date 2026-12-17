import { Box, Stack, Typography, useTheme } from "@mui/material";
import type { ReactNode } from "react";

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children?: ReactNode;
  /** Space between the heading and the content. */
  gap?: string | Record<string, string>;
}

/** White card of the rental checkout (Figma 5506-63207 "Actions Container"). */
const RentalCheckoutCard = ({
  title,
  subtitle,
  action,
  children,
  gap = "20px",
}: Props) => {
  const theme = useTheme();
  return (
    <Stack
      gap={gap}
      sx={{
        width: "100%",
        p: { xs: "16px", md: "20px" },
        borderRadius: "16px",
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Stack direction="row" alignItems="center" gap="16px">
        <Stack gap="4px" flex={1} minWidth={0}>
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: theme.palette.neutral[1050],
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              sx={{
                fontSize: { xs: "12px", md: "14px" },
                lineHeight: 1.2,
                letterSpacing: "-0.42px",
                color: theme.palette.customColor.textSecondary,
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Stack>
        {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
      </Stack>
      {children}
    </Stack>
  );
};

export default RentalCheckoutCard;
