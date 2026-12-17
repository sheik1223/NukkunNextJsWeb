import { Box, Stack, Typography, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import { getLanguage } from "helper-functions/getLanguage";

type Responsive = string | number | Record<string, string | number>;

interface RentalViewAllSlideProps {
  onClick: () => void;
  label?: string;
  width?: Responsive;
  // When set, the arrow button is centred inside a box of this height (for
  // rows whose cards have an image area), otherwise in the full slide height.
  buttonBoxHeight?: Responsive;
}

// Last slide of the rental home sliders (Figma "list" item): a 44px round
// arrow button with a "View All" label underneath.
const RentalViewAllSlide = ({
  onClick,
  label = "View All",
  width = { xs: "80px", md: "80px" },
  buttonBoxHeight,
}: RentalViewAllSlideProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const isRtl = getLanguage() === "rtl";

  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1.5}
      onClick={onClick}
      sx={{
        width,
        height: "100%",
        minHeight: "100%",
        cursor: "pointer",
        "&:hover .rental-view-all-button": {
          transform: isRtl ? "translateX(-2px)" : "translateX(2px)",
        },
      }}
    >
      <Box
        sx={{
          width: "100%",
          height: buttonBoxHeight ?? "auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box
          className="rental-view-all-button"
          sx={{
            width: "44px",
            height: "44px",
            borderRadius: "9999px",
            backgroundColor: theme.palette.background.paper,
            boxShadow:
              "0px 1px 4px 0px rgba(0,0,0,0.10), 0px 1px 4px 0px rgba(0,0,0,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "transform 0.2s ease",
          }}
        >
          <Box
            component="i"
            className="fi fi-rr-arrow-small-right"
            sx={{
              fontSize: "20px",
              lineHeight: 1,
              display: "flex",
              color: theme.palette.neutral[1050],
              transform: isRtl ? "scaleX(-1)" : "none",
            }}
          />
        </Box>
      </Box>
      <Typography
        sx={{
          fontSize: { xs: "14px", md: "16px" },
          fontWeight: 500,
          lineHeight: 1.1,
          letterSpacing: "-0.48px",
          color: theme.palette.text.info,
          textTransform: "capitalize",
          whiteSpace: "nowrap",
        }}
      >
        {t(label)}
      </Typography>
    </Stack>
  );
};

export default RentalViewAllSlide;
