import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import CustomModal from "components/modal";
import CustomImageContainer from "components/CustomImageContainer";
import { CustomButtonPrimary } from "styled-components/CustomButtons.style";
import { useTranslation } from "react-i18next";
import successGif from "../../assets/GIF 1.gif";

const ABOVE_COOKIES_CONSENT_Z_INDEX = 10000;

const VendorRegistrationSuccessModal = ({ open, onClose }) => {
  const { t } = useTranslation();

  return (
    <CustomModal
      openModal={open}
      handleClose={onClose}
      maxWidth="440px"
      zIndex={ABOVE_COOKIES_CONSENT_Z_INDEX}
    >
      <Box sx={{ position: "relative" }}>
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{ position: "absolute", top: "12px", right: "12px", p: "12px", color: "neutral.500" }}
        >
          <HighlightOffIcon sx={{ fontSize: "20px" }} />
        </IconButton>

        <Stack alignItems="center" sx={{ pt: "32px", px: "32px", pb: "32px", gap: "24px" }}>
          <CustomImageContainer
            src={successGif.src}
            alt={t("Registration successful")}
            width={100}
            height={100}
            objectFit="contain"
          />

          <Stack alignItems="center" sx={{ gap: "8px", textAlign: "center" }}>
            <Typography
              sx={{ fontSize: "20px", fontWeight: 700, color: "text.primary", lineHeight: 1.1 }}
            >
              {t("Registration Submitted Successfully!")}
            </Typography>
            <Typography sx={{ fontSize: "14px", color: "text.secondary", lineHeight: 1.3 }}>
              {t(
                "Your vendor registration was submitted to Nukkun. Check your email; once approved, you'll get panel access.",
              )}
            </Typography>
          </Stack>

          <CustomButtonPrimary
            fullwidth="true"
            variant="contained"
            onClick={onClose}
            sx={{
              height: "44px",
              borderRadius: "12px",
              fontSize: "16px",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {t("Okay, Got It")}
          </CustomButtonPrimary>
        </Stack>
      </Box>
    </CustomModal>
  );
};

export default VendorRegistrationSuccessModal;
