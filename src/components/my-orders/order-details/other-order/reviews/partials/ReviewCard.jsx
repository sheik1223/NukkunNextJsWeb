import {
  Box,
  CircularProgress,
  InputBase,
  Stack,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import ReviewSubject from "./ReviewSubject";
import StarRating from "./StarRating";

const RING_SIZE = 50;
const RING_THICKNESS = 3;

const inputSx = {
  height: "72px",
  boxSizing: "border-box",
  alignItems: "flex-start",
  p: "9px 13px",
  borderRadius: "6px",
  border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
  backgroundColor: "background.paper",
  fontSize: "16px",
  lineHeight: "130%",
  color: "neutral.1050",
  transition: "border-color 0.2s",
  "&.Mui-focused": { borderColor: "primary.main" },
  "& textarea": { height: "100%", overflowY: "auto" },
  "& textarea::placeholder": { color: "neutral.450", opacity: 1 },
};

const ReviewCard = ({
  heading,
  description,
  imageRadius,
  strongCaption,
  subject,
  position,
  total,
  canNavigate,
  draft,
  onDraftChange,
  onMove,
}) => {
  const { t } = useTranslation();

  return (
    <Stack
      sx={{
        gap: "16px",
        p: "16px",
        borderRadius: "16px",
        border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
      }}
    >
      <Stack direction="row" alignItems="center" sx={{ gap: "4px" }}>
        <Stack sx={{ flex: 1, minWidth: 0, gap: "4px" }}>
          <Typography
            sx={{
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 700,
              lineHeight: "110%",
              letterSpacing: "-0.03em",
              color: "neutral.1050",
            }}
          >
            {t(heading)}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              lineHeight: "120%",
              letterSpacing: "-0.03em",
              color: "customColor.textDefaultSecondary",
            }}
          >
            {t(description)}
          </Typography>
        </Stack>
        {total > 1 && (
          <Box
            sx={{
              position: "relative",
              width: `${RING_SIZE}px`,
              height: `${RING_SIZE}px`,
              flexShrink: 0,
            }}
          >
            <CircularProgress
              variant="determinate"
              value={100}
              size={RING_SIZE}
              thickness={RING_THICKNESS}
              sx={{ position: "absolute", color: "customColor.tagBg" }}
            />
            <CircularProgress
              variant="determinate"
              value={(position / total) * 100}
              size={RING_SIZE}
              thickness={RING_THICKNESS}
              sx={{
                position: "absolute",
                color: "primary.main",
                "& .MuiCircularProgress-circle": { strokeLinecap: "round" },
              }}
            />
            <Stack
              alignItems="center"
              justifyContent="center"
              sx={{
                position: "absolute",
                inset: "7px",
                borderRadius: "50%",
                backgroundColor: "primary.main",
              }}
            >
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 500,
                  lineHeight: "110%",
                  letterSpacing: "-0.03em",
                  color: "primary.contrastText",
                }}
              >
                {`${position}/${total}`}
              </Typography>
            </Stack>
          </Box>
        )}
      </Stack>
      <ReviewSubject
        {...{ subject, imageRadius, strongCaption, onMove }}
        isPaged={canNavigate}
      />
      <Stack
        sx={{
          gap: "12px",
          p: "20px",
          borderRadius: "12px",
          backgroundColor: "background.default",
        }}
      >
        <StarRating
          value={draft.rating}
          onChange={(rating) => onDraftChange({ rating })}
        />
        <Stack sx={{ gap: "4px" }}>
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 400,
              lineHeight: "110%",
              letterSpacing: "-0.03em",
              textTransform: "capitalize",
              color: "customColor.textNeutral",
            }}
          >
            {t("Review")}
          </Typography>
          <InputBase
            multiline
            fullWidth
            inputComponent="textarea"
            value={draft.comment}
            onChange={(event) => onDraftChange({ comment: event.target.value })}
            placeholder={t("Enter a description...")}
            inputProps={{ "aria-label": t("Review") }}
            sx={inputSx}
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

export default ReviewCard;
