import CheckIcon from "@mui/icons-material/Check";
import {
  alpha,
  Box,
  Button,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import CustomModal from "components/modal";
import { useTranslation } from "react-i18next";

// Building blocks shared by the drive and trip selection components

// Pencil on a summary card
export function EditButton({ onClick }) {
  const { t } = useTranslation();

  return (
    <IconButton
      aria-label={t("Edit")}
      onClick={onClick}
      sx={{
        flexShrink: 0,
        width: "36px",
        height: "36px",
        p: "8px",
        borderRadius: "8px",
      }}
    >
      <Box
        component="i"
        className="fi fi-rr-pencil"
        sx={{
          display: "flex",
          fontSize: "20px",
          lineHeight: 1,
          color: "text.info",
        }}
      />
    </IconButton>
  );
}

// Green check on the selected row / card
export function SelectedCheck() {
  return (
    <Box
      component="span"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        width: "22px",
        height: "22px",
        borderRadius: "9999px",
        border: "1px solid",
        borderColor: "primary.main",
        backgroundColor: "primary.main",
      }}
    >
      <CheckIcon sx={{ fontSize: "16px", color: "primary.contrastText" }} />
    </Box>
  );
}

export function SelectionModal({ open, onClose, title, subtitle, children }) {
  const { t } = useTranslation();

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="500px">
      <Box sx={{ position: "relative" }}>
        <IconButton
          aria-label={t("Close")}
          onClick={onClose}
          sx={{
            position: "absolute",
            top: 0,
            insetInlineEnd: 0,
            zIndex: 1,
            width: { xs: "36px", md: "44px" },
            height: { xs: "36px", md: "44px" },
            borderRadius: { xs: "8px", md: "16px" },
          }}
        >
          <Box
            component="i"
            className="fi fi-rr-cross-circle"
            sx={{
              display: "flex",
              fontSize: "20px",
              lineHeight: 1,
              color: "customColor.textDefaultSecondary",
            }}
          />
        </IconButton>

        <Stack
          gap="4px"
          sx={{
            padding: { xs: "20px 20px 0", md: "24px 24px 0" },
            paddingInlineEnd: { xs: "52px", md: "56px" },
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "neutral.1050",
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: 1.2,
                letterSpacing: "-0.03em",
                color: "customColor.textDefaultSecondary",
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Stack>

        {children}
      </Box>
    </CustomModal>
  );
}

// Content area under the modal header
export function SelectionBody({ children }) {
  return (
    <Box sx={{ padding: { xs: "20px 20px 4px", md: "32px 24px 20px" } }}>
      {children}
    </Box>
  );
}

// "Confirm & Continue" bar at the bottom of the modal
export function SelectionFooter({ onConfirm }) {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        padding: { xs: "16px 20px 20px", md: "16px 24px 20px" },
        boxShadow: (theme) =>
          `0px -1px 4px ${alpha(theme.palette.text.primary, 0.05)}`,
      }}
    >
      <Button
        fullWidth
        variant="contained"
        onClick={onConfirm}
        sx={{
          height: "40px",
          px: "20px",
          borderRadius: "8px",
          fontSize: "16px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          textTransform: "capitalize",
          color: "whiteContainer.main",
        }}
      >
        {t("Confirm & Continue")}
      </Button>
    </Box>
  );
}
