import { Box, Typography, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";

// "By continuing, you will agree with Privacy Policy and Terms & Condition" —
// shown above the Confirm button on checkout pages. Originally only existed
// on the Service module's checkout (CheckoutBillingDetails.jsx); extracted
// here so other checkout pages can share the same notice.
const PolicyAgreementBox = ({ sx }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        px: 1.5,
        py: 1.25,
        borderRadius: "8px",
        backgroundColor: theme.palette.couponBg.discount,
        ...sx,
      }}
    >
      <Typography
        sx={{
          fontSize: "12px",
          color: theme.palette.text.primary,
          lineHeight: 1.6,
        }}
      >
        {t("By continuing, you will agree with")}{" "}
        <Box
          component="a"
          href="/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            fontWeight: 700,
            textDecoration: "underline",
            cursor: "pointer",
            color: "inherit",
          }}
        >
          {t("Privacy Policy")}
        </Box>{" "}
        {t("and")}{" "}
        <Box
          component="a"
          href="/terms-and-conditions"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            fontWeight: 700,
            textDecoration: "underline",
            cursor: "pointer",
            color: "inherit",
          }}
        >
          {t("Terms & Condition")}
        </Box>
      </Typography>
    </Box>
  );
};

export default PolicyAgreementBox;
