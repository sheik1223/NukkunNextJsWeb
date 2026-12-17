import React, { useState } from "react";
import { alpha, Box, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import RentalModifySearchDrawer from "./RentalModifySearchDrawer";
import { useFromCategory, useRentalSearchSummary } from "./RentalSearchSummaryCard";

// Figma 5506-126748 "Mobile nav bar": on phones the search summary is the page
// header — back, the searched place over "date | trip", and an edit button
// that opens the Modify Search panel. Replaces the summary card below md.

const iconStyle = (size: number): React.CSSProperties => ({
  fontSize: `${size}px`,
  display: "flex",
  lineHeight: 1,
});

const RentalSearchMobileHeader = () => {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [modifyOpen, setModifyOpen] = useState(false);
  const { pickupName, destinationName, dateText, tripText } = useRentalSearchSummary();
  // From a category there is no search to show or change: just a title.
  const fromCategory = useFromCategory();
  const details = [dateText, tripText].filter(Boolean);

  const handleBack = () => {
    const module = typeof router.query.module === "string" ? router.query.module : undefined;
    router.push(module ? `/home?module=${module}` : "/home");
  };

  const roundButtonSx = {
    width: "36px",
    height: "36px",
    p: 1,
    flexShrink: 0,
    borderRadius: "60px",
  };
  const textSecondary = theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500];

  return (
    <Box
      sx={{
        display: { xs: "block", md: "none" },
        position: "sticky",
        top: 0,
        zIndex: theme.zIndex.appBar,
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.5 }}>
        <IconButton
          aria-label={t("Back")}
          onClick={handleBack}
          sx={{
            ...roundButtonSx,
            color: theme.palette.neutral[1050],
            backgroundColor: theme.palette.background.secondary,
            "&:hover": { backgroundColor: alpha(theme.palette.neutral[1050], 0.08) },
          }}
        >
          <i className="fi fi-rr-arrow-small-left" style={iconStyle(20)} />
        </IconButton>

        {fromCategory ? (
          <Typography
            sx={{
              flex: 1,
              minWidth: 0,
              px: 1,
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: theme.palette.neutral[1050],
            }}
          >
            {t("Vehicles")}
          </Typography>
        ) : (
        <Stack sx={{ flex: 1, minWidth: 0, height: "40px", px: 1, gap: "4px", justifyContent: "center" }}>
          <Stack direction="row" alignItems="center" sx={{ gap: "4px", minWidth: 0 }}>
            <i
              className="fi fi-sr-marker"
              style={{ ...iconStyle(16), color: theme.palette.neutral[1050], flexShrink: 0 }}
            />
            <Typography
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: "16px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.48px",
                color: theme.palette.neutral[1050],
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {destinationName
                ? `${pickupName || t("Pickup")} → ${destinationName}`
                : pickupName || t("Pickup")}
            </Typography>
          </Stack>
          {details.length > 0 && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: 1.2,
                letterSpacing: "-0.42px",
                color: textSecondary,
                whiteSpace: "pre",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {details.map((text, index) => (
                <React.Fragment key={text}>
                  {index > 0 && "  |  "}
                  {/* bdi: digits next to Latin text keep their order in right-to-left pages. */}
                  <bdi>{text}</bdi>
                </React.Fragment>
              ))}
            </Typography>
          )}
        </Stack>
        )}

        {!fromCategory && (
        <IconButton
          aria-label={t("Modify Search")}
          onClick={() => setModifyOpen(true)}
          sx={{
            ...roundButtonSx,
            color: theme.palette.text.link,
            backgroundColor: theme.palette.info.tertiary,
            "&:hover": { backgroundColor: alpha(theme.palette.text.link, 0.12) },
          }}
        >
          <i className="fi fi-rr-pencil" style={iconStyle(16)} />
        </IconButton>
        )}
      </Stack>
      <RentalModifySearchDrawer open={modifyOpen} onClose={() => setModifyOpen(false)} />
    </Box>
  );
};

export default RentalSearchMobileHeader;
