import React from "react";

import { useTranslation } from "react-i18next";

import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import DeliveryAddress from "../delivery-address";
import { Stack } from "@mui/system";
import {
  Box,
  Checkbox,
  Dialog,
  Drawer,
  FormControlLabel,
  Grid,
  InputAdornment,
  Radio,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { useTheme } from "@emotion/react";
import RestaurantScheduleTime from "./RestaurantScheduleTime";

import CustomTextFieldWithFormik from "components/form-fields/CustomTextFieldWithFormik";
import { getToken } from "helper-functions/getToken";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import LockIcon from "@mui/icons-material/Lock";
import InstantDelivery from "./InstantDelivery";
import DeliverySpeedOptions, {
  hasDeliverySpeedOptions,
} from "./DeliverySpeedOptions";

const DeliveryDetails = (props) => {
  const {
    storeData,
    setOrderType,
    orderType,
    setAddress,
    address,
    configData,
    forprescription,
    setDeliveryTip,
    customDispatch,
    scheduleTime,
    setDayNumber,
    handleChange,
    today,
    tomorrow,
    numberOfDay,
    setScheduleAt,
    formik,
    confirmPasswordHandler,
    passwordHandler,
    check,
    setCheck,
    isHomeDelivery,
    page,
    zoneData,
    deliveryFee,
    deliveryFeeBeforeProDiscount,
    minDeliveryCharge,
    couponDiscount,
    selectedDeliveryOption,
    setSelectedDeliveryOption,
    deliveryOptions,
    areaZip,
    skipStoreCapabilityCheck,
    labelColor,
    scheduleAt,
    hideDeliveryTypeCard,
    isStoreWisePrescriptionCheckout = false,
    deliveryInstruction,
    setDeliveryInstruction,
    canScheduleOrder: canScheduleOrderProp,
  } = props;
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmall = useMediaQuery("(max-width:490px)");
  const [scheduleModalOpen, setScheduleModalOpen] = React.useState(false);
  const [scheduleSummary, setScheduleSummary] = React.useState(null);

  const handleClick = () => {
    setScheduleModalOpen(true);
  };

  const handleScheduleModalClose = () => {
    setScheduleModalOpen(false);
  };

  const handleScheduleConfirm = ({ slot, dayLabel, label }) => {
    if (slot === "instant") {
      setOrderType("delivery");
      setScheduleAt?.("now");
      setScheduleSummary(null);
    } else {
      setOrderType("schedule_order");
      setScheduleSummary(label ? `${dayLabel} · ${label}` : dayLabel);
    }
    setScheduleModalOpen(false);
  };

  const handleOrderType = (value) => {
    if (value === "take_away") {
      setDeliveryTip(0);
    }
    setOrderType(value);
  };
  const handleCheckbox = (e) => {
    setCheck(e.target.checked);
  };
  const orderTypeOptions = [
    isHomeDelivery && {
      value: "delivery",
      label: t("Home Delivery"),
      onClick: () => handleOrderType("delivery"),
    },
    configData?.takeaway_status === 1 &&
      (skipStoreCapabilityCheck || storeData?.take_away) && {
        value: "take_away",
        label: t("Take Away"),
        onClick: () => handleOrderType("take_away"),
      },
  ].filter(Boolean);

  const pillButtonSx = (selected) => ({
    flex: { xs: 1, md: "none" },
    minWidth: { xs: 0, md: 160 },
    height: "36px",
    px: 2,
    py: 1,
    gap: 0.75,
    borderRadius: "8px",
    border: `1px solid ${
      selected ? theme.palette.neutral[400] : theme.palette.divider
    }`,
    backgroundColor: theme.palette.background.paper,
    cursor: "pointer",
  });

  const showOrderType =
    (storeData || skipStoreCapabilityCheck) && orderTypeOptions.length > 0;
  const isPharmacyItemCheckout =
    !isStoreWisePrescriptionCheckout &&
    getCurrentModuleType() === ModuleTypes.PHARMACY;
  const showOrderTypeInMergedCard = showOrderType && isPharmacyItemCheckout;
  const showDeliverySpeed = !storeData?.self_delivery_system;
  const canScheduleOrder =
    !forprescription &&
    Boolean(canScheduleOrderProp) &&
    getToken() &&
    page !== "buy_now" &&
    page !== "campaign";
  // Prescription checkout always shows the static "Instant Delivery (Standard)"
  // card (no real speed options); normal checkout's DeliverySpeedOptions
  // renders nothing for a store/zone that hasn't configured any.
  const showDeliverySpeedCard =
    orderType === "delivery" &&
    showDeliverySpeed &&
    (isStoreWisePrescriptionCheckout ||
      hasDeliverySpeedOptions({
        zoneData,
        deliveryOptions,
        deliveryFee,
        deliveryFeeBeforeProDiscount,
        minDeliveryCharge,
      }));
  const showMergedCard =
    showOrderTypeInMergedCard ||
    showDeliverySpeedCard ||
    (canScheduleOrder &&
      isHomeDelivery &&
      (orderType === "delivery" || orderType === "schedule_order"));

  return (
    <CustomStackFullWidth spacing={{ xs: 1.5, md: 3 }}>
      {!isPharmacyItemCheckout && showOrderType ? (
        <Box
          sx={{
            width: "100%",
            backgroundColor: theme.palette.background.paper,
            borderRadius: "16px",
            p: "12px",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            gap={{ xs: 1.5, sm: 2 }}
            width="100%"
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "18px",
                lineHeight: 1.1,
                letterSpacing: "-0.54px",
                color: theme.palette.neutral[1050],
                pl: "8px",
              }}
            >
              {t("Choose Order Type")}
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              gap="12px"
              sx={{
                width: { xs: "100%", sm: "auto" },
                minWidth: 0,
                flexShrink: 0,
                backgroundColor: theme.palette.background.default,
                borderRadius: "12px",
                p: "4px",
                overflowX: "auto",
              }}
            >
              {orderTypeOptions.map((option) => {
                const selected =
                  option.value === "delivery"
                    ? orderType === "delivery" || orderType === "schedule_order"
                    : orderType === option.value;
                return (
                  <Stack
                    key={option.value}
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                    gap="6px"
                    onClick={option.onClick}
                    sx={{
                      height: "36px",
                      flex: { xs: 1, sm: "none" },
                      width: { xs: "auto", sm: "160px" },
                      minWidth: { xs: 0, sm: "auto" },
                      px: { xs: 1, sm: 2 },
                      py: 1,
                      borderRadius: "8px",
                      cursor: "pointer",
                      backgroundColor: selected
                        ? theme.palette.primary.main
                        : "transparent",
                    }}
                  >
                    <Radio
                      checked={selected}
                      size="small"
                      sx={{
                        p: 0,
                        flexShrink: 0,
                        color: selected
                          ? theme.palette.whiteContainer.main
                          : theme.palette.neutral[400],
                        "& .MuiSvgIcon-root": { fontSize: "16px" },
                        "&.Mui-checked": {
                          color: theme.palette.whiteContainer.main,
                        },
                      }}
                    />
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "14px",
                        lineHeight: 1.2,
                        letterSpacing: "-0.42px",
                        whiteSpace: "nowrap",
                        color: selected
                          ? theme.palette.whiteContainer.main
                          : theme.palette.neutral[1050],
                      }}
                    >
                      {option.label}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Stack>
        </Box>
      ) : null}

      {!hideDeliveryTypeCard && showMergedCard && (
        <Box
          sx={{
            width: "100%",
            backgroundColor: theme.palette.background.paper,
            borderRadius: "16px",
            p: "20px",
          }}
        >
          <Stack gap="20px" width="100%">
            {showOrderTypeInMergedCard && (
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                  gap={{ xs: 1.5, sm: 2 }}
                  width="100%"
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "18px",
                      letterSpacing: "-0.54px",
                      color: labelColor ?? theme.palette.neutral[1050],
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isPharmacyItemCheckout
                      ? t("Delivery type")
                      : t("Choose Order Type")}
                  </Typography>
                  <Stack
                    direction="row"
                    gap={2}
                    flexWrap="nowrap"
                    width={{ xs: "100%", sm: "auto" }}
                    justifyContent={{ xs: "stretch", sm: "flex-end" }}
                  >
                    {orderTypeOptions.map((option) => {
                      const selected =
                        option.value === "delivery"
                          ? orderType === "delivery" ||
                            orderType === "schedule_order"
                          : orderType === option.value;
                      return (
                        <Stack
                          key={option.value}
                          direction="row"
                          alignItems="center"
                          justifyContent="center"
                          onClick={option.onClick}
                          sx={pillButtonSx(selected)}
                        >
                          <Radio
                            checked={selected}
                            size="small"
                            sx={{
                              p: 0,
                              color: theme.palette.neutral[400],
                              "& .MuiSvgIcon-root": { fontSize: "16px" },
                              "&.Mui-checked": {
                                color: theme.palette.primary.main,
                              },
                            }}
                          />
                          <Typography
                            sx={{
                              fontWeight: 600,
                              fontSize: "14px",
                              letterSpacing: "-0.42px",
                              color: theme.palette.neutral[1050],
                              whiteSpace: "nowrap",
                            }}
                          >
                            {option.label}
                          </Typography>
                        </Stack>
                      );
                    })}
                  </Stack>
                </Stack>
              )}
            {orderType === "delivery" &&
              showDeliverySpeed &&
              (isStoreWisePrescriptionCheckout ? (
                <Stack spacing={0.5}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "18px",
                      letterSpacing: "-0.54px",
                      color: theme.palette.neutral[1050],
                    }}
                  >
                    {t("Instant Delivery")} ({t("Standard")})
                  </Typography>
                  <Typography
                    sx={{ fontSize: "14px", color: theme.palette.neutral[500] }}
                  >
                    {t(
                      "Get your order delivered as soon as possible with standard delivery.",
                    )}
                  </Typography>
                </Stack>
              ) : (
                <DeliverySpeedOptions
                  storeData={storeData}
                  zoneData={zoneData}
                  deliveryOptions={deliveryOptions}
                  orderType={orderType}
                  deliveryFee={deliveryFee}
                  deliveryFeeBeforeProDiscount={deliveryFeeBeforeProDiscount}
                  minDeliveryCharge={minDeliveryCharge}
                  couponDiscount={couponDiscount}
                  selectedDeliveryOption={selectedDeliveryOption}
                  setSelectedDeliveryOption={setSelectedDeliveryOption}
                  onEditClick={canScheduleOrder ? handleClick : undefined}
                />
              ))}
            {orderType === "delivery" &&
              !showDeliverySpeed &&
              canScheduleOrder && (
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  gap={1}
                >
                  <Stack spacing={0.5} minWidth={0}>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: "18px",
                        letterSpacing: "-0.54px",
                        color: theme.palette.neutral[1050],
                      }}
                    >
                      {t("Instant Delivery")}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        color: theme.palette.neutral[500],
                      }}
                    >
                      {t(
                        "You can have it delivered now or pick a time for scheduled delivery!"
                      )}
                    </Typography>
                  </Stack>
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    onClick={handleClick}
                    sx={{ flexShrink: 0, cursor: "pointer" }}
                  >
                    <i
                      className="fi fi-rr-pencil"
                      style={{
                        display: "flex",
                        lineHeight: 1,
                        fontSize: "16px",
                        color: theme.palette.info.main,
                      }}
                    />
                  </Stack>
                </Stack>
              )}
            {orderType === "schedule_order" && canScheduleOrder && (
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                gap={1}
              >
                <Stack spacing={0.5} minWidth={0}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "18px",
                      letterSpacing: "-0.54px",
                      color: theme.palette.neutral[1050],
                    }}
                  >
                    {t("Schedule Delivery")}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: theme.palette.neutral[500],
                    }}
                  >
                    {scheduleSummary ||
                      t("Your order will be delivered at the scheduled time.")}
                  </Typography>
                </Stack>
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  onClick={handleClick}
                  sx={{ flexShrink: 0, cursor: "pointer" }}
                >
                  <i
                    className="fi fi-rr-pencil"
                    style={{
                      display: "flex",
                      lineHeight: 1,
                      fontSize: "16px",
                      color: theme.palette.info.main,
                    }}
                  />
                </Stack>
              </Stack>
            )}
          </Stack>
        </Box>
      )}

      {isSmall ? (
        <Drawer
          anchor="bottom"
          open={scheduleModalOpen}
          onClose={handleScheduleModalClose}
          PaperProps={{ sx: { borderRadius: "16px 16px 0 0" } }}
        >
          <RestaurantScheduleTime
            storeData={storeData}
            handleChange={handleChange}
            today={today}
            tomorrow={tomorrow}
            numberOfDay={numberOfDay}
            configData={configData}
            setScheduleAt={setScheduleAt}
            scheduleAt={scheduleAt}
            setDayNumber={setDayNumber}
            variant="modal"
            onClose={handleScheduleModalClose}
            onConfirm={handleScheduleConfirm}
          />
        </Drawer>
      ) : (
        <Dialog
          open={scheduleModalOpen}
          onClose={handleScheduleModalClose}
          PaperProps={{
            sx: { borderRadius: "16px", maxWidth: "488px", width: "100%" },
          }}
        >
          <RestaurantScheduleTime
            storeData={storeData}
            handleChange={handleChange}
            today={today}
            tomorrow={tomorrow}
            numberOfDay={numberOfDay}
            configData={configData}
            setScheduleAt={setScheduleAt}
            scheduleAt={scheduleAt}
            setDayNumber={setDayNumber}
            variant="modal"
            onClose={handleScheduleModalClose}
            onConfirm={handleScheduleConfirm}
          />
        </Dialog>
      )}

      <DeliveryAddress
        setAddress={setAddress}
        address={address}
        configData={configData}
        storeZoneId={storeData?.zone_id}
        orderType={orderType}
        formik={formik}
        passwordHandler={passwordHandler}
        confirmPasswordHandler={confirmPasswordHandler}
        check={check}
        setCheck={setCheck}
        labelColor={labelColor}
        areaZip={areaZip}
        deliveryInstruction={deliveryInstruction}
        setDeliveryInstruction={setDeliveryInstruction}
        hideInstructionField={!!forprescription}
      />
    </CustomStackFullWidth>
  );
};

DeliveryDetails.propTypes = {};

export default DeliveryDetails;
