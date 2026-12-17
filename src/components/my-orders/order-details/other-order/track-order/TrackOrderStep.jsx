import { Box, Stack, SvgIcon, Typography } from "@mui/material";

const CheckIcon = () => (
  <SvgIcon
    viewBox="0 0 24 24"
    sx={{
      width: { xs: "14px", md: "16px" },
      height: { xs: "14px", md: "16px" },
    }}
  >
    <polyline
      points="20 6 9 17 4 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </SvgIcon>
);

const TrackOrderStep = ({ title, subtitle, reached, isLast, children }) => (
  <Stack
    direction="row"
    alignItems="flex-start"
    sx={{ gap: { xs: "10px", md: "12px" }, alignSelf: "stretch" }}
  >
    <Stack
      alignItems="center"
      sx={{
        gap: "2px",
        width: { xs: "24px", md: "28px" },
        flexShrink: 0,
        alignSelf: "stretch",
      }}
    >
      <Box
        sx={(theme) => ({
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
          flexShrink: 0,
          width: { xs: "24px", md: "28px" },
          height: { xs: "24px", md: "28px" },
          p: { xs: "5px", md: "6px" },
          borderRadius: "9999px",
          backgroundColor: reached
            ? theme.palette.primary.main
            : theme.palette.background.secondary,
          border: reached ? `1px solid ${theme.palette.primary.main}` : "none",
          color: reached
            ? theme.palette.whiteContainer.main
            : theme.palette.customColor.textDefaultSecondary,
        })}
      >
        <CheckIcon />
      </Box>
      {!isLast && (
        <Box
          sx={(theme) => ({
            flexGrow: 1,
            borderLeft: `2px dashed ${theme.palette.customColor.tagBg}`,
          })}
        />
      )}
    </Stack>
    <Stack
      sx={{
        flex: 1,
        minWidth: 0,
        gap: { xs: "6px", md: "8px" },
        pb: isLast ? 0 : { xs: "14px", md: "20px" },
      }}
    >
      <Stack
        sx={{ gap: { xs: "2px", md: "4px" }, justifyContent: "center" }}
      >
        <Typography
          sx={{
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: 700,
            lineHeight: { xs: "16px", md: "18px" },
            letterSpacing: "-0.03em",
            textTransform: "capitalize",
            color: "neutral.1050",
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            minHeight: { xs: "15px", md: "17px" },
            fontSize: { xs: "12px", md: "14px" },
            fontWeight: 400,
            lineHeight: { xs: "15px", md: "17px" },
            letterSpacing: "-0.03em",
            color: "customColor.textDefaultSecondary",
          }}
        >
          {subtitle}
        </Typography>
      </Stack>
      {children}
    </Stack>
  </Stack>
);

export default TrackOrderStep;
