import React, { useEffect } from "react";
import { Grid, IconButton, Radio, Stack, Typography } from "@mui/material";
import CloseIcon from "components/icons/CloseIcon";
import Box from "@mui/material/Box";
import { DeliveryCaption } from "components/checkout/CheckOut.style";
import { t } from "i18next";
import CustomImageContainer from "components/CustomImageContainer";
import money from "components/checkout/assets/money.png";
import { PaymentCard } from "components/checkout/item-checkout/OtherModulePayment";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import PaymentMethodCard from "components/checkout/PaymentMethodCard";
import { useSelector } from "react-redux";
import LoadingButton from "@mui/lab/LoadingButton";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import PartialPayment from "components/checkout/item-checkout/PartialPayment";
import { getAmountWithSign } from "helper-functions/CardHelpers";

const RentalPaymentMethod = ({
  handleClose,
  paymentMethod,
  setPaymentMethod,
  setSwitchToWallet,
  customerData,
  payableAmount,
  switchToWallet,
  handlePayment,
  isLoading,
}) => {
  const isLoggedIn = useIsLoggedIn();
  const { configData } = useSelector((state) => state.configData);

  const handleClick = (value) => {
    setSwitchToWallet(false);
    setPaymentMethod(value);
  };
  const handleGatewayPaymentMethod = (value) => {
    setSwitchToWallet(false);
    setPaymentMethod(value);
  };
  const handleWalletPayment = () => {
    setPaymentMethod("wallet");
    setSwitchToWallet(true);
  };
  const removeWalletPayment = () => {
    setPaymentMethod("");
    setSwitchToWallet(false);
  };

  const isWalletEligible =
    configData?.customer_wallet_status === 1 &&
    customerData?.data?.wallet_balance > 0 &&
    customerData?.data?.wallet_balance >= payableAmount &&
    isLoggedIn;

  useEffect(() => {
    if (!isLoading && paymentMethod === "wallet" && !isWalletEligible) {
      setPaymentMethod("");
      setSwitchToWallet(false);
    }
  }, [
    isWalletEligible,
    customerData?.data?.wallet_balance,
    payableAmount,
    isLoading,
  ]);

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "562px",
        p: 3,
        position: "relative",
        mx: "auto", // Center horizontally
        backgroundColor: (theme) => theme.palette.background.paper,
        borderRadius: 2,
        boxShadow: (theme) => theme.shadows[3],
      }}
    >
      {/* Close Icon */}
      <IconButton
        onClick={handleClose}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          color: (theme) => theme.palette.text.primary,
        }}
      >
        <CloseIcon sx={{ fontSize: "16px" }} />
      </IconButton>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
        <DeliveryCaption const id="demo-row-radio-buttons-group-label">
          {t("Payment Method")}
        </DeliveryCaption>
        <Stack alignItems="flex-end">
          <Typography
            pb="5px"
            fontSize={{ xs: "11px", md: "14px" }}
            fontWeight="500"
          >
            {t("Amount to Pay")}
          </Typography>
          <Typography
            fontSize={{ xs: "16px", md: "20px" }}
            fontWeight={700}
            color="primary.main"
          >
            {getAmountWithSign(payableAmount)}
          </Typography>
        </Stack>
      </Stack>

      <Stack gap={1} marginTop="1rem" width="100%">
        {isWalletEligible && (
            <Grid item md={12} xs={12}>
              <PartialPayment
                remainingBalance={Math.max(
                  0,
                  customerData?.data?.wallet_balance - payableAmount
                )}
                handlePartialPayment={handleWalletPayment}
                usePartialPayment={false}
                walletBalance={customerData?.data?.wallet_balance}
                paymentMethod={paymentMethod}
                switchToWallet={switchToWallet}
                removePartialPayment={removeWalletPayment}
                payableAmount={payableAmount}
                margin="10px"
              />
            </Grid>
          )}

        {configData?.cash_on_delivery && (
          // `PaymentCard` highlights from `selected` (the old PayButton read
          // `value`/`paymentMethod`, so the pick never showed).
          <PaymentCard
            role="radio"
            aria-checked={paymentMethod === "cash_payment"}
            selected={paymentMethod === "cash_payment" ? 1 : 0}
            onClick={() => handleClick("cash_payment")}
          >
            <Stack direction="row" alignItems="center" gap={1.25}>
              <CustomImageContainer
                src={money.src}
                width="20px"
                height="20px"
                alt="cod"
                objectfit="contain"
              />
              <Typography fontSize="14px" fontWeight={600} color="text.primary">
                {t("Cash Payment")}
              </Typography>
            </Stack>
            <Radio
              sx={{ color: "neutral.400", p: 0 }}
              checked={paymentMethod === "cash_payment"}
              onChange={() => handleClick("cash_payment")}
              inputProps={{ "aria-label": t("Cash Payment") }}
            />
          </PaymentCard>
        )}
      </Stack>

      {configData?.digital_payment_info?.digital_payment && (
        <CustomStackFullWidth spacing={2.4} sx={{ marginY: "1rem" }}>
          <Typography fontSize="14px" fontWeight="500">
            {t("Payment Methods")}
            <Typography component="span" fontSize="10px" ml="5px">
              {t("(Faster & secure way to pay bill)")}
            </Typography>
          </Typography>
          <CustomStackFullWidth spacing={1}>
            <Grid container spacing={3}>
              {configData?.active_payment_method_list?.map((item, index) => {
                return (
                  <Grid item xs={6} key={index}>
                    <PaymentMethodCard
                      paymentType={item?.gateway_title}
                      image={item?.gateway_image_full_url}
                      paymentMethod={paymentMethod}
                      setPaymentMethod={handleGatewayPaymentMethod}
                      type={item?.gateway}
                      digitalPaymentMethodActive={
                        configData?.digital_payment_info?.digital_payment
                      }
                      configData={configData}
                    />
                  </Grid>
                );
              })}
            </Grid>
          </CustomStackFullWidth>
        </CustomStackFullWidth>
      )}

      <LoadingButton
        fullWidth
        variant="contained"
        loading={isLoading}
        disabled={!paymentMethod}
        onClick={() => handlePayment()}
        sx={{
          height: "40px",
          borderRadius: "8px",
          textTransform: "none",
          fontSize: "16px",
          fontWeight: 700,
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
        }}
      >
        {t("Proceed")}
      </LoadingButton>
    </Box>
  );
};

export default RentalPaymentMethod;
