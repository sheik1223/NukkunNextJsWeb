import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  Box,
  Button,
  Drawer,
  IconButton,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { dmSans } from "theme/base-theme-options";
import ReviewCard from "./partials/ReviewCard";
import { REVIEW_VARIANTS } from "./reviewVariants";
import useReviewFlow from "./useReviewFlow";

const SHEET_WIDTH = 492;

const footerButtonSx = {
  flex: 1,
  height: "40px",
  p: "12px 20px",
  borderRadius: "8px",
  fontSize: "16px",
  fontWeight: 700,
  lineHeight: "110%",
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
};

const ReviewSheetContent = ({
  steps,
  open,
  onClose,
  onSkip,
  onSubmit,
  onComplete,
}) => {
  const { t } = useTranslation();
  const {
    variant,
    subject,
    position,
    total,
    pendingCount,
    isLastStep,
    draft,
    updateDraft,
    move,
    markDone,
    markSkipped,
    nextStep,
  } = useReviewFlow(steps, open);
  const { title, ...cardConfig } = REVIEW_VARIANTS[variant] ?? {};
  const [isSubmitting, setIsSubmitting] = useState(false);

  const advance = () => {
    if (pendingCount > 1) return;
    if (isLastStep) onComplete();
    else nextStep();
  };

  const finish = () => {
    markDone(subject.id);
    advance();
  };

  const handleSkip = () => {
    onSkip?.(subject, variant);
    markSkipped(subject.id);
    advance();
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          id: subject.id,
          rating: draft.rating,
          comment: draft.comment.trim(),
        },
        variant,
      );
    } catch {
      // the caller reports the failure; stay on this item
      return;
    } finally {
      setIsSubmitting(false);
    }
    finish();
  };

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          height: { xs: "56px", md: "64px" },
          flexShrink: 0,
          gap: { xs: "8px", md: "12px" },
          p: { xs: "6px 4px 6px 12px", md: "8px 0 12px 12px" },
          backgroundColor: "background.paper",
        }}
      >
        <Typography
          sx={{
            flex: 1,
            px: { xs: "8px", md: "16px" },
            fontSize: { xs: "18px", md: "20px" },
            fontWeight: 700,
            lineHeight: "110%",
            letterSpacing: "-0.03em",
            color: "neutral.1050",
          }}
        >
          {t(title)}
        </Typography>
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{
            width: "44px",
            height: "44px",
            p: "12px",
            borderRadius: "16px",
            color: "customColor.textDefaultSecondary",
          }}
        >
          <HighlightOffIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Stack>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: { xs: "12px 16px 16px", md: "16px 24px" },
          backgroundColor: "background.paper",
        }}
      >
        {subject && (
          <ReviewCard
            {...cardConfig}
            {...{ subject, position, draft }}
            total={total}
            canNavigate={pendingCount > 1}
            onDraftChange={updateDraft}
            onMove={move}
          />
        )}
      </Box>
      <Stack
        direction="row"
        sx={(theme) => ({
          flexShrink: 0,
          gap: "20px",
          p: "16px 16px 20px",
          backgroundColor: "background.paper",
          boxShadow: `0px -1px 4px ${alpha(theme.palette.neutral[900], 0.1)}, 0px -1px 4px ${alpha(theme.palette.neutral[900], 0.05)}`,
        })}
      >
        <Button
          onClick={handleSkip}
          disabled={!subject || isSubmitting}
          sx={{
            ...footerButtonSx,
            color: "neutral.1050",
            backgroundColor: "background.secondary",
            "&:hover": { backgroundColor: "background.secondary" },
          }}
        >
          {t("Skip For Now")}
        </Button>
        <LoadingButton
          variant="contained"
          loading={isSubmitting}
          disabled={!draft.rating}
          onClick={handleSubmit}
          sx={footerButtonSx}
        >
          {t("Submit")}
        </LoadingButton>
      </Stack>
    </>
  );
};

const ReviewSheet = ({
  open,
  onClose,
  steps,
  onSubmit,
  onSkip,
  onComplete = onClose,
}) => {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Drawer
      anchor={isSmall ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{ zIndex: theme.zIndex.modal + 10 }}
      PaperProps={{
        sx: {
          fontFamily: dmSans.style.fontFamily,
          boxShadow: `0px 16px 32px -8px ${alpha(theme.palette.neutral[900], 0.3)}`,
          ...(isSmall
            ? {
                borderRadius: "16px 16px 0 0",
                minHeight: "50vh",
                maxHeight: "92vh",
              }
            : { width: SHEET_WIDTH, maxWidth: "100%" }),
        },
      }}
    >
      <ReviewSheetContent
        {...{ steps, open, onClose, onSkip, onSubmit, onComplete }}
      />
    </Drawer>
  );
};

export default ReviewSheet;
