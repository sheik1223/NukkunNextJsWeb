import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import { useTranslation } from "react-i18next";

const IMAGE_SIZE = "80px";
const PAGER_BUTTON_SIZE = "34px";
const PAGER_GUTTER = "42px";

const nameSx = {
  fontSize: { xs: "14px", md: "16px" },
  fontWeight: 500,
  lineHeight: "110%",
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  color: "neutral.1050",
};

const captionSx = {
  regular: {
    fontSize: { xs: "12px", md: "14px" },
    fontWeight: 400,
    lineHeight: "120%",
    letterSpacing: "-0.03em",
    color: "customColor.textDefaultSecondary",
  },
  strong: {
    fontSize: { xs: "16px", md: "18px" },
    fontWeight: 700,
    lineHeight: "110%",
    letterSpacing: "-0.03em",
    color: "neutral.1050",
  },
};

const pagerButtonSx = (side) => ({
  position: "absolute",
  top: "calc(50% - 1px)",
  transform: "translateY(-50%)",
  [side]: 0,
  width: PAGER_BUTTON_SIZE,
  height: PAGER_BUTTON_SIZE,
  p: "4px",
  backgroundColor: "background.default",
  color: "neutral.1050",
  "&:hover": { backgroundColor: "background.secondary" },
});

const ReviewSubject = ({
  subject,
  imageRadius,
  strongCaption,
  isPaged,
  onMove,
}) => {
  const { t } = useTranslation();
  const { name, caption, image } = subject;
console.log({image})
  const details = (
    <Stack
      alignItems="center"
      sx={{ gap: strongCaption ? "12px" : "8px", minWidth: 0 }}
    >
      <Box
        sx={{
          width: IMAGE_SIZE,
          height: IMAGE_SIZE,
          flexShrink: 0,
          boxSizing: "border-box",
          overflow: "hidden",
          borderRadius: imageRadius,
          border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
          backgroundColor: "background.paper",
        }}
      >
        <CustomImageContainer
          key={subject.id}
          src={image}
          width="100%"
          height="100%"
          objectfit="cover"
        />
      </Box>
      <Stack
        alignItems="center"
        sx={{
          gap: strongCaption ? "4px" : "2px",
          maxWidth: "100%",
          textAlign: "center",
          overflowWrap: "anywhere",
        }}
      >
        <Typography sx={nameSx}>{name}</Typography>
        {caption && (
          <Typography sx={captionSx[strongCaption ? "strong" : "regular"]}>
            {caption}
          </Typography>
        )}
      </Stack>
    </Stack>
  );

  if (!isPaged) return details;

  return (
    <Box sx={{ position: "relative", px: PAGER_GUTTER, pb: "8px" }}>
      <IconButton
        onClick={() => onMove(-1)}
        aria-label={t("Previous")}
        sx={pagerButtonSx("left")}
      >
        <ArrowBackIcon sx={{ fontSize: "20px" }} />
      </IconButton>
      {details}
      <IconButton
        onClick={() => onMove(1)}
        aria-label={t("Next")}
        sx={pagerButtonSx("right")}
      >
        <ArrowForwardIcon sx={{ fontSize: "20px" }} />
      </IconButton>
    </Box>
  );
};

export default ReviewSubject;
