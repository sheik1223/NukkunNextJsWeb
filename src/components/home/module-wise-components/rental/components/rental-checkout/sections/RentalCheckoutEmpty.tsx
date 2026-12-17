import { Button, Stack, Typography, useTheme } from "@mui/material";
import CustomContainer from "components/container";
import Link from "next/link";
import { useTranslation } from "react-i18next";

/** Checkout opened with nothing in the cart (direct URL, cleared cart). */
const RentalCheckoutEmpty = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <CustomContainer>
      <Stack
        alignItems="center"
        justifyContent="center"
        gap="16px"
        role="status"
        sx={{
          minHeight: "50vh",
          my: { xs: "20px", md: "40px" },
          px: "16px",
          textAlign: "center",
        }}
      >
        <i
          className="fi fi-rr-shopping-cart"
          style={{
            display: "flex",
            lineHeight: 1,
            fontSize: "48px",
            color: theme.palette.neutral[400],
          }}
        />
        <Typography
          sx={{
            fontSize: { xs: "18px", md: "20px" },
            fontWeight: 700,
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Your cart is empty")}
        </Typography>
        <Link href="/home" passHref legacyBehavior>
          <Button
            component="a"
            variant="contained"
            sx={{
              height: "44px",
              px: "24px",
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 700,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {t("Back to home")}
          </Button>
        </Link>
      </Stack>
    </CustomContainer>
  );
};

export default RentalCheckoutEmpty;
