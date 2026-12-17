import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import CustomModal from "components/modal";

const PrescriptionDeleteConfirmModal = ({ open, onClose, onConfirm, title, subTitle }) => {
  const theme = useTheme();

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
            <i className="fi fi-rr-trash" style={{ display: "flex", lineHeight: 1, fontSize: "22px", color: theme.palette.error.main }} />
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
          {title}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            textAlign: "center",
            color: theme.palette.neutral[500],
            mb: 3,
          }}
        >
          {subTitle}
        </Typography>

        <Stack direction="row" sx={{ gap: 1.5 }}>
          <Button
            fullWidth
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
            {t("Yes, Delete")}
          </Button>
        </Stack>
      </Box>
    </CustomModal>
  );
};

export default PrescriptionDeleteConfirmModal;
