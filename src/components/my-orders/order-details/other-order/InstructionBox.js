import React from "react";
import { CustomStackFullWidth } from "../../../../styled-components/CustomStyles.style";
import { Stack, Box } from "@mui/system";
import styled from "@emotion/styled";
import { alpha, Typography } from "@mui/material";
import { t } from "i18next";
import { useTheme } from "@emotion/react";
export const NoteStyledBox = styled(Stack)(({ theme }) => ({
  padding: "20px",
  backgroundColor: alpha(theme.palette.neutral[400], 0.2),
  borderRadius: "5px",
}));

const InstructionBox = ({ title, note, variant = "default" }) => {
  const theme = useTheme();

  if (variant === "card") {
    return (
      <Box
        sx={{
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: "8px",
          p: "15px",
          mb: { xs: 2, md: 2.5 },
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Stack spacing={2}>
          <Typography
            sx={{
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: theme.palette.neutral[1050],
            }}
          >
            {t(title)}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              color: theme.palette.text.primary,
              wordBreak: "break-word",
            }}
          >
            {note}
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <CustomStackFullWidth spacing={2}>
      <Typography textTransform="capitalize" fontSize="16px" fontWeight="500">
        {t(title)}
      </Typography>
      <NoteStyledBox>
        <Typography fontSize="14px" color={theme.palette.neutral[600]}>
          {note}
        </Typography>
      </NoteStyledBox>
    </CustomStackFullWidth>
  );
};

export default InstructionBox;
