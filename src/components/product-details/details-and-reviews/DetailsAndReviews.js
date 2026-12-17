import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const COLLAPSED_LENGTH = 220;
const COLLAPSED_LENGTH_MOBILE = 174;
const EXPAND_DURATION_MS = 300;

const stripHtml = (html = "") =>
  typeof html === "string" ? html.replace(/<[^>]*>/g, "") : "";

const DetailsAndReviews = ({ description, title = "Product Details" }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [expanded, setExpanded] = useState(false);
  // The text box's height follows its content, so See More / See Less
  // slides open and closed instead of jumping.
  const contentRef = useRef(null);
  const [contentHeight, setContentHeight] = useState();

  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setContentHeight(entry.target.offsetHeight)
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [description]);

  const collapsedLength = isMobile ? COLLAPSED_LENGTH_MOBILE : COLLAPSED_LENGTH;
  const text = useMemo(() => stripHtml(description || ""), [description]);
  const isLong = text.length > collapsedLength;
  const shownText =
    expanded || !isLong ? text : text.slice(0, collapsedLength).trimEnd();

  if (!text) return null;

  return (
    <Box
      sx={{
        width: "100%",
        backgroundColor: theme.palette.background.paper,
        borderRadius: "12px",
        //border: `1px solid ${theme.palette.divider}`,
        p: { xs: 2, md: 2.5 },
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: { xs: "18px", md: "24px" },
          lineHeight: 1.1,
          letterSpacing: { xs: "-0.03em", md: "-0.05em" },
          color: theme.palette.neutral[1050],
          mb: 2,
        }}
      >
        {t(title)}
      </Typography>

      <Box
        sx={{
          height: contentHeight ?? "auto",
          overflow: "hidden",
          transition: theme.transitions.create("height", {
            duration: EXPAND_DURATION_MS,
            easing: theme.transitions.easing.easeInOut,
          }),
          "@media (prefers-reduced-motion: reduce)": { transition: "none" },
        }}
      >
        <Typography
          ref={contentRef}
          sx={{
            fontWeight: 400,
            fontSize: { xs: "14px", md: "16px" },
            lineHeight: 1.3,
            color: theme.palette.customColor.deliveryText,
            whiteSpace: "pre-wrap",
          }}
        >
          {shownText}
          {isLong && (
            <>
              {!expanded && "… "}
              <Box
                component="span"
                role="button"
                tabIndex={0}
                onClick={() => setExpanded((v) => !v)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setExpanded((v) => !v);
                  }
                }}
                sx={{
                  color: theme.palette.text.info,
                  fontWeight: 600,
                  cursor: "pointer",
                  ml: 0.5,
                  "&:hover": { textDecoration: "underline" },
                }}
              >
                {expanded ? t("See Less") : t("See More")}
              </Box>
            </>
          )}
        </Typography>
      </Box>
    </Box>
  );
};

export default DetailsAndReviews;
