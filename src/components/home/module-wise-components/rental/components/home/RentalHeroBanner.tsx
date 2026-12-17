import { alpha, Box, Stack, Typography, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";

const DEFAULT_HERO_IMAGE = "/static/rental/rental-hero-bg.jpg";

interface RentalHeroBannerProps {
  title?: string;
  subtitle?: string;
  image?: string;
}

// Desktop: full-width image banner with a dark overlay; the search card below
// pulls up over its bottom edge (see RentalHomeSearchCard).
// Phones (Figma 5506-119485): no photo — a white title block on a white to
// page-grey gradient, with the bordered search card overlapping its bottom.
const RentalHeroBanner = ({
  title = "Rent the Perfect Car for Every Journey",
  subtitle = "Choose from a wide range of cars and enjoy a smooth, reliable rental experience.",
  image = DEFAULT_HERO_IMAGE,
}: RentalHeroBannerProps) => {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        px: { xs: 2, md: 0 },
        pt: { xs: 2, md: 0 },
        height: { md: "248px" },
        borderRadius: { xs: 0, md: "16px" },
        overflow: "hidden",
        background: {
          xs: `linear-gradient(180deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
          md: `center / cover no-repeat url(${image})`,
        },
        boxShadow: {
          xs: "none",
          md: "0px 1px 4px 0px rgba(0,0,0,0.10), 0px 1px 4px 0px rgba(0,0,0,0.05)",
        },
        "&::before": {
          content: '""',
          display: { xs: "none", md: "block" },
          position: "absolute",
          inset: 0,
          backgroundColor: alpha(theme.palette.common.black, 0.65),
        },
      }}
    >
      <Stack
        spacing={{ xs: 1, md: 1.5 }}
        alignItems="center"
        sx={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          maxWidth: "1200px",
          mx: "auto",
          px: { xs: 2, md: 4 },
          pt: { xs: 3, md: 4 },
          // The search card overlaps the last 60px of the block on phones.
          pb: { xs: "84px", md: 0 },
          borderRadius: { xs: "16px", md: 0 },
          backgroundColor: { xs: theme.palette.background.paper, md: "transparent" },
        }}
      >
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: "24px", md: "48px" },
            fontWeight: 700,
            lineHeight: { xs: 1.1, md: 1 },
            letterSpacing: { xs: "-1.2px", md: "-0.96px" },
            color: { xs: theme.palette.neutral[1050], md: theme.palette.common.white },
          }}
        >
          {t(title)}
        </Typography>
        <Typography
          sx={{
            fontSize: { xs: "14px", md: "18px" },
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: { xs: "-0.42px", md: "-0.54px" },
            color: {
              xs: theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500],
              md: alpha(theme.palette.common.white, 0.95),
            },
          }}
        >
          {t(subtitle)}
        </Typography>
      </Stack>
    </Box>
  );
};

export default RentalHeroBanner;
