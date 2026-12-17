import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import CustomModal from "components/modal";
import { useTranslation } from "react-i18next";

const CancelRequestConfirmModal = ({ open, onClose, onConfirm, isLoading }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  if (!open) return null;

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="380px">
      <Box sx={{ p: { xs: "24px 20px 24px", md: "28px 28px 28px" } }}>
        <Stack alignItems="center" justifyContent="center" sx={{ mb: 2 }}>
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              backgroundColor: theme.palette.error.dangerTertiary,
            }}
          >
            <i
              className="fi fi-rr-cross-circle"
              style={{
                display: "flex",
                lineHeight: 1,
                fontSize: "22px",
                color: theme.palette.error.main,
              }}
            />
          </Stack>
        </Stack>

        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: 700,
            textAlign: "center",
            color: theme.palette.neutral[1050],
            mb: 0.75,
          }}
        >
          {t("Cancel this request?")}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            textAlign: "center",
            color: theme.palette.neutral[500],
            mb: 3,
          }}
        >
          {t("This prescription request and its offers will be cancelled. This cannot be undone.")}
        </Typography>

        <Stack direction="row" sx={{ gap: 1.5 }}>
          <Button
            fullWidth
            disabled={isLoading}
            onClick={onClose}
            sx={{
              height: "46px",
              borderRadius: "10px",
              textTransform: "none",
              fontSize: "15px",
              fontWeight: 600,
              color: theme.palette.neutral[1050],
              backgroundColor: theme.palette.background.secondary,
              "&:hover": { backgroundColor: theme.palette.background.secondary },
            }}
          >
            {t("No, Keep this")}
          </Button>
          <Button
            fullWidth
            disabled={isLoading}
            onClick={onConfirm}
            sx={{
              height: "46px",
              borderRadius: "10px",
              textTransform: "none",
              fontSize: "15px",
              fontWeight: 600,
              color: "#fff",
              backgroundColor: theme.palette.error.main,
              "&:hover": { backgroundColor: theme.palette.error.dark },
            }}
          >
            {isLoading ? t("Cancelling...") : t("Yes, Cancel")}
          </Button>
        </Stack>
      </Box>
    </CustomModal>
  );
};

export default CancelRequestConfirmModal;
