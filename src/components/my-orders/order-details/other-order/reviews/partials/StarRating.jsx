import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { RATING_LABELS } from "../reviewVariants";

const STAR_SIZE = "30px";
const CELL_WIDTH = "36px";
const GLYPH_OFFSET = "-1px";

const Star = ({ filled }) => (
  <Box
    component="i"
    className={filled ? "fi fi-sr-star" : "fi fi-rr-star"}
    sx={{
      position: "relative",
      top: GLYPH_OFFSET,
      display: "flex",
      fontSize: STAR_SIZE,
      lineHeight: 1,
      color: "customColor.newBadge",
    }}
  />
);

const StarRating = ({ value, onChange }) => {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      role="radiogroup"
      aria-label={t("Rating")}
      justifyContent="center"
      alignItems="flex-start"
      sx={{ gap: "4px", minHeight: "52px" }}
    >
      {RATING_LABELS.map((label, index) => {
        const rating = index + 1;
        return (
          <Stack
            key={label}
            alignItems="center"
            sx={{ width: CELL_WIDTH, gap: "5px" }}
          >
            <ButtonBase
              role="radio"
              aria-checked={rating === value}
              aria-label={t(label)}
              onClick={() => onChange(rating)}
              sx={{ width: STAR_SIZE, height: STAR_SIZE, borderRadius: "50%" }}
            >
              <Star filled={rating <= value} />
            </ButtonBase>
            {rating === value && (
              <Typography
                sx={{
                  width: CELL_WIDTH,
                  display: "flex",
                  justifyContent: "center",
                  whiteSpace: "nowrap",
                  fontSize: "14px",
                  fontWeight: 600,
                  lineHeight: "120%",
                  letterSpacing: "-0.03em",
                  color: "text.info",
                }}
              >
                {t(label)}
              </Typography>
            )}
          </Stack>
        );
      })}
    </Stack>
  );
};

export default StarRating;
