import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { Box, ButtonBase, IconButton, Stack, Typography, alpha } from "@mui/material";
import CustomModal from "components/modal";
import { CustomButtonPrimary } from "styled-components/CustomButtons.style";
import { t } from "i18next";
import { useEffect, useState } from "react";
import OtpInput from "react-otp-input";
import { OTP_RESEND_SECONDS } from "utils/vendorOtpSession";

const OTP_LENGTH = 6;

const VendorOtpModal = ({ open, onClose, onVerify, onResend, isLoading, phone, sentAt }) => {
  const [otp, setOtp] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.min(
    OTP_RESEND_SECONDS,
    Math.max(0, OTP_RESEND_SECONDS - Math.floor((now - sentAt) / 1000)),
  );
  const isResendDisabled = secondsLeft > 0;

  useEffect(() => {
    if (secondsLeft === 0) return;
    const msToNextSecond = 1000 - (Math.max(0, now - sentAt) % 1000);
    const timer = setTimeout(() => setNow(Date.now()), msToNextSecond);
    return () => clearTimeout(timer);
  }, [now, sentAt, secondsLeft]);

  const handleVerify = () => {
    if (otp.length === OTP_LENGTH) onVerify?.(otp);
  };

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="480px">
      <Box sx={{ position: "relative" }}>
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{ position: "absolute", top: "12px", right: "12px", p: "12px", color: "neutral.500" }}
        >
          <HighlightOffIcon sx={{ fontSize: "20px" }} />
        </IconButton>

        <Stack sx={{ pt: "32px", px: "32px", pb: "32px", gap: "48px" }}>
          <Stack sx={{ gap: "4px" }}>
            <Typography
              sx={{ fontSize: "20px", fontWeight: 700, color: "text.primary", lineHeight: 1.1 }}
            >
              {t("OTP Verification")}
            </Typography>
            <Typography sx={{ fontSize: "14px", color: "text.secondary", lineHeight: 1.2 }}>
              {t("Check your provided phone number sms to get OTP")}
              {phone ? ` (${phone})` : ""}
            </Typography>
          </Stack>

          <Stack sx={{ gap: "32px" }}>
            <Stack
              direction="row"
              justifyContent="center"
              sx={{
                "& input": {
                  width: { xs: "44px !important", sm: "52px !important" },
                  height: { xs: "44px", sm: "52px" },
                  borderRadius: "8px",
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  backgroundColor: "background.paper",
                  color: "text.primary",
                  fontSize: { xs: "24px", sm: "32px" },
                  fontWeight: 400,
                  textAlign: "center",
                  outline: "none",
                  transition: "border-color .18s ease, box-shadow .18s ease",
                  "&:focus": {
                    borderColor: (theme) => theme.palette.primary.main,
                    boxShadow: (theme) =>
                      `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                  },
                },
              }}
            >
              <OtpInput
                value={otp}
                onChange={setOtp}
                numInputs={OTP_LENGTH}
                inputType="tel"
                placeholder={"0".repeat(OTP_LENGTH)}
                containerStyle={{ gap: "10px", flexWrap: "wrap" }}
                renderInput={(props) => <input {...props} />}
              />
            </Stack>

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "neutral.500" }}>
                {t("Didn’t receive the code?")}
              </Typography>
              <ButtonBase
                onClick={onResend}
                disabled={isResendDisabled}
                sx={{
                  fontFamily: "inherit",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: isResendDisabled ? "neutral.500" : "primary.main",
                }}
              >
                {isResendDisabled ? `${t("Resend it")} (${secondsLeft}s)` : t("Resend it")}
              </ButtonBase>
            </Stack>

            <CustomButtonPrimary
              fullwidth="true"
              variant="contained"
              onClick={handleVerify}
              disabled={otp.length !== OTP_LENGTH || isLoading}
              sx={{
                height: "44px",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 700,
                boxShadow: "none",
                "&:hover": { boxShadow: "none" },
              }}
            >
              {t("Verify")}
            </CustomButtonPrimary>
          </Stack>
        </Stack>
      </Box>
    </CustomModal>
  );
};

export default VendorOtpModal;
