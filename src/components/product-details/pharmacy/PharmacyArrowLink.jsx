import { Box, ButtonBase, Typography, useTheme } from "@mui/material";

export const PHARMACY_ARROW_LINK_GAP = "12px";

const PharmacyArrowLink = ({ label, onClick, sx, ...buttonProps }) => {
  const theme = useTheme();

  return (
    <ButtonBase
      onClick={onClick}
      {...buttonProps}
      sx={[
        {
          alignSelf: "flex-start",
          "&&": { mt: PHARMACY_ARROW_LINK_GAP },
          height: "36px",
          gap: "6px",
          borderRadius: "8px",
          color: "text.info",
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Typography
        component="span"
        sx={{
          fontSize: "14px",
          fontWeight: 600,
          lineHeight: 1.2,
          letterSpacing: "-0.03em",
        }}
      >
        {label}
      </Typography>
      <Box
        component="svg"
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        sx={{
          width: "16px",
          height: "16px",
          flexShrink: 0,
          transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
        }}
      >
        <path d="M5 12h14M12 5l7 7-7 7" />
      </Box>
    </ButtonBase>
  );
};

export default PharmacyArrowLink;
