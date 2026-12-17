import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

// TEMP: remove once the item API returns `short_description`

// Text size and line height, shared with the toggle so it can sit at the end
// of the second line in `em`.
const TEXT_FONT_SIZE = { xs: "14px", md: "16px" };
const TEXT_LINE_HEIGHT = 1.3;
const COLLAPSED_LINES = 2;
const TOGGLE_SIZE = 24;

const PharmacyShortDescription = ({ description }) => {
  const { t } = useTranslation();
  const textRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  // TEMP: remove with `isMock` once short_description comes from the API
  const isMock = false;
  const text = description || "";

  // Measure only while collapsed — once expanded the toggle must stay so the
  // text can be collapsed again.
  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    const measure = () => setIsClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <Stack direction="row" alignItems="flex-start" gap="2px">
      <Typography
        ref={textRef}
        sx={{
          flex: 1,
          minWidth: 0,
          fontSize: TEXT_FONT_SIZE,
          fontWeight: 400,
          lineHeight: TEXT_LINE_HEIGHT,
          color: "customColor.deliveryText",
          ...(!expanded && {
            display: "-webkit-box",
            WebkitLineClamp: COLLAPSED_LINES,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }),
        }}
      >
        {/* TEMP: remove once short_description is wired to the real API */}
        {text}
      </Typography>
      {(isClamped || expanded) && (
        <ButtonBase
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? t("Show less") : t("Show more")}
          sx={{
            flexShrink: 0,
            // Pinned to the end of the collapsed second line, open or closed,
            // so the toggle never jumps when the text expands.
            fontSize: TEXT_FONT_SIZE,
            mt: `calc(${COLLAPSED_LINES * TEXT_LINE_HEIGHT}em - ${TOGGLE_SIZE}px)`,
            width: TOGGLE_SIZE,
            height: TOGGLE_SIZE,
            padding: "2px",
            borderRadius: "9999px",
            backgroundColor: "customColor.iconButtonBg",
            color: "neutral.1050",
          }}
        >
          <Box
            component="i"
            className="fi fi-rs-angle-small-down"
            sx={{
              fontSize: "20px",
              display: "flex",
              lineHeight: 1,
              transform: expanded ? "rotate(180deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
        </ButtonBase>
      )}
    </Stack>
  );
};

export default PharmacyShortDescription;
