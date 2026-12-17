import React from "react";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import { Box, alpha, styled, Tooltip, Typography, useTheme } from "@mui/material";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { Stack } from "@mui/system";
import { useSelector } from "react-redux";

export const OrderSummaryCalculationCard = styled(CustomStackFullWidth)(
  ({ theme }) => ({
    padding: "16px 20px",
    backgroundColor: theme.palette.background.default,
    borderRadius: "8px",
  }),
);

export const rowLabelSx = (theme, isTotal) => ({
  fontSize: isTotal ? "16px" : "14px",
  fontWeight: isTotal ? 700 : 400,
  lineHeight: 1.3,
  letterSpacing: isTotal ? "-0.48px" : 0,
  color: isTotal
    ? theme.palette.customColor.deliveryText
    : theme.palette.customColor.textSecondary,
});

export const rowValueSx = (theme, isTotal) => ({
  fontSize: isTotal ? "16px" : "14px",
  fontWeight: isTotal ? 700 : 400,
  lineHeight: 1.3,
  fontVariantNumeric: "tabular-nums",
  color: theme.palette.neutral[1050],
});

const getItemsPrice = (items) => {
  const productPrice = items?.reduce(
    (total, product) => product?.price * product?.quantity + total,
    0,
  );
  return productPrice;
};
const getAddOnsPrice = (items) => {
  let productAddonsPrice = items.reduce(
    (total, product) =>
      (product?.add_ons?.length > 0
        ? product?.add_ons?.reduce(
            (cTotal, cProduct) => cProduct?.price * cProduct?.quantity + cTotal,
            0,
          )
        : 0) + total,
    0,
  );
  return productAddonsPrice;
};
const getSubTotalPrice = (dataList) => {
  return getItemsPrice(dataList) + getAddOnsPrice(dataList);
};

function getRestaurantValue(data, key) {
  return data?.[0]?.item_details?.[key];
}

const OrderCalculation = ({ data, t, trackOrderData }) => {
  const { configData } = useSelector((state) => state.configData);
  const theme = useTheme();
  const isRepeatParent =
    !trackOrderData?.parent_order_id && Boolean(trackOrderData?.repeat_type);
  const repeatOrderCount = isRepeatParent
    ? Number(trackOrderData?.repeat_log?.total_orders) || 1
    : 1;
  const handleExcludedVatTotalAmount = () => {
    return getAmountWithSign(
      trackOrderData?.order_amount - trackOrderData?.total_tax_amount,
    );
  };

  const due_amount =
    trackOrderData?.order_amount - trackOrderData?.partially_paid_amount;

  const proOrderSavings = Number(trackOrderData?.pro_discount) || 0;
  const proDeliveryBenefitActive =
    trackOrderData?.benefit_type === "delivery_fee" &&
    Number(trackOrderData?.delivery_fee_reduction_amount) > 0;
  const originalDeliveryCharge = Number(
    trackOrderData?.original_delivery_charge,
  );
  const hasOriginalDeliveryCharge =
    proDeliveryBenefitActive &&
    originalDeliveryCharge > Number(trackOrderData?.delivery_charge);

  const hasHappyHourItem = data?.some((item) => !!item?.is_happy_hour);
  const hasFlashDiscount =
    Number(trackOrderData?.flash_store_discount_amount) > 0 ||
    Number(trackOrderData?.flash_admin_discount_amount) > 0;
  const hasStoreDiscountItem = data?.some((item) => !!item?.is_store_discount);
  const discountTooltipText =
    hasHappyHourItem || hasFlashDiscount
      ? t("Happy Hour Discount")
      : Number(trackOrderData?.store_discount_amount) > 0 && hasStoreDiscountItem
      ? t("Store Discount")
      : "";
  return (
    <OrderSummaryCalculationCard spacing={1.5}>
      {trackOrderData?.bring_change_amount > 0 &&
      trackOrderData?.payment_method === "cash_on_delivery" ? (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          backgroundColor="background.paper"
          padding="10px 15px"
          borderRadius="8px"
        >
          <Typography fontSize="14px">
            {t(
              `Please bring ${getAmountWithSign(
                trackOrderData?.bring_change_amount,
              )} in change when making the delivery.`,
            )}
          </Typography>
        </CustomStackFullWidth>
      ) : null}

      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: theme.palette.neutral[1050],
          mb: 0.5,
        }}
      >
        {t("Billing Summary")}
      </Typography>
      <CustomStackFullWidth
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Typography sx={rowLabelSx(theme)}>{t("Items Price")}</Typography>
        <Typography sx={rowValueSx(theme)}>
          {data &&
            data?.length > 0 &&
            getAmountWithSign(getItemsPrice(data) * repeatOrderCount)}
        </Typography>
      </CustomStackFullWidth>
      {trackOrderData?.module?.module_type === "food" && (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={rowLabelSx(theme)}> {t("Addons Price")}</Typography>
          <Typography sx={rowValueSx(theme)}>
            {data &&
              data?.length > 0 &&
              getAmountWithSign(getAddOnsPrice(data) * repeatOrderCount)}
          </Typography>
        </CustomStackFullWidth>
      )}

      <CustomStackFullWidth
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Typography sx={rowLabelSx(theme)}> {t("Subtotal")}</Typography>
        <Typography sx={rowValueSx(theme)}>
          {data &&
            data?.length > 0 &&
            getAmountWithSign(getSubTotalPrice(data) * repeatOrderCount)}
        </Typography>
      </CustomStackFullWidth>
      <CustomStackFullWidth
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Typography sx={rowLabelSx(theme)}>{t("Discount")}</Typography>
          {discountTooltipText ? (
            <Tooltip title={discountTooltipText} placement="top" arrow>
              <i
                className="fi fi-br-info"
                style={{
                  fontSize: "11px",
                  display: "flex",
                  lineHeight: 1,
                  cursor: "pointer",
                  color: theme.palette.customColor.textSecondary,
                }}
              />
            </Tooltip>
          ) : null}
        </Stack>
        <Typography sx={rowValueSx(theme)}>
          -
          {trackOrderData &&
          getAmountWithSign(trackOrderData?.store_discount_amount)
            ? getAmountWithSign(
                trackOrderData?.store_discount_amount +
                  trackOrderData?.flash_admin_discount_amount +
                  trackOrderData?.flash_store_discount_amount,
              )
            : 0}
        </Typography>
      </CustomStackFullWidth>
      {trackOrderData?.benefit_type === "discount" && proOrderSavings > 0 && (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ minWidth: 0, flex: 1 }}
          >
            <Typography sx={rowLabelSx(theme)}>{t("Pro Discount")}</Typography>
            <Typography
              component="span"
              sx={{
                flexShrink: 0,
                fontSize: "11px",
                px: 0.75,
                py: 0.1,
                borderRadius: "999px",
                backgroundColor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
                fontWeight: 600,
              }}
            >
              {t("Pro")}
            </Typography>
          </Stack>
          <Typography sx={{ ...rowValueSx(theme), flexShrink: 0 }}>
            -{getAmountWithSign(proOrderSavings)}
          </Typography>
        </CustomStackFullWidth>
      )}

      {Number.parseInt(trackOrderData?.coupon_discount_amount) !== 0 && (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ minWidth: 0, flex: 1 }}
          >
            <Typography sx={rowLabelSx(theme)}>{t("Coupon Discount")}</Typography>
            {trackOrderData?.benefit_type === "coupon" && (
              <Typography
                component="span"
                sx={{
                  flexShrink: 0,
                  fontSize: "11px",
                  px: 0.75,
                  py: 0.1,
                  borderRadius: "999px",
                  backgroundColor: alpha(theme.palette.primary.main, 0.12),
                  color: theme.palette.primary.main,
                  fontWeight: 600,
                }}
              >
                {t("Pro")}
              </Typography>
            )}
          </Stack>
          <Typography sx={{ ...rowValueSx(theme), flexShrink: 0 }}>
            -
            {trackOrderData &&
              getAmountWithSign(trackOrderData?.coupon_discount_amount)}
          </Typography>
        </CustomStackFullWidth>
      )}
      {trackOrderData?.ref_bonus_amount > 0 ? (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={rowLabelSx(theme)}> {t("Referral Discount")}</Typography>
          <Typography sx={rowValueSx(theme)}>
            -
            {trackOrderData &&
              getAmountWithSign(trackOrderData?.ref_bonus_amount)}
          </Typography>
        </CustomStackFullWidth>
      ) : null}
      {trackOrderData?.extra_packaging_amount > 0 ? (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={rowLabelSx(theme)}> {t("Extra Packaging")}</Typography>
          <Typography sx={rowValueSx(theme)}>
            {trackOrderData &&
              getAmountWithSign(trackOrderData?.extra_packaging_amount)}
          </Typography>
        </CustomStackFullWidth>
      ) : null}
      {trackOrderData?.tax_status === "excluded" &&
        trackOrderData?.total_tax_amount > 0 && (
          <CustomStackFullWidth
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Typography sx={rowLabelSx(theme)}>{t("VAT/TAX")}</Typography>
            <Typography sx={rowValueSx(theme)}>
              {trackOrderData?.tax_status !== "included" && " (+) "}
              {trackOrderData &&
                getAmountWithSign(trackOrderData?.total_tax_amount)}
            </Typography>
          </CustomStackFullWidth>
        )}
      {Number.parseInt(trackOrderData?.dm_tips) !== 0 && (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={rowLabelSx(theme)}>{t("Delivery Man Tips")}</Typography>
          <Typography sx={rowValueSx(theme)}>
            {trackOrderData && getAmountWithSign(trackOrderData?.dm_tips)}
          </Typography>
        </CustomStackFullWidth>
      )}
      {configData?.additional_charge_status === 1 ? (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography
            sx={{
              ...rowLabelSx(theme),
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap", // ensures single line
            }}
          >
            {t(configData?.additional_charge_name)}
          </Typography>
          <Typography sx={rowValueSx(theme)}>
            {trackOrderData &&
              getAmountWithSign(trackOrderData?.additional_charge)}
          </Typography>
        </CustomStackFullWidth>
      ) : null}

      <CustomStackFullWidth
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
      >
        <Stack direction="row" alignItems="center" spacing={0.75}>
          <Typography sx={rowLabelSx(theme)}>{t("Delivery fee")}</Typography>
          {proDeliveryBenefitActive ? (
            <Typography
              component="span"
              sx={{
                fontSize: "11px",
                px: 0.75,
                py: 0.1,
                borderRadius: "999px",
                backgroundColor: alpha(theme.palette.primary.main, 0.12),
                color: theme.palette.primary.main,
                fontWeight: 600,
              }}
            >
              {t("Pro")}
            </Typography>
          ) : null}
        </Stack>
        {hasOriginalDeliveryCharge ? (
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography
              fontSize="13px"
              sx={{
                textDecoration: "line-through",
                color: theme.palette.text.disabled,
              }}
            >
              {getAmountWithSign(originalDeliveryCharge)}
            </Typography>
            <Typography fontSize="14px" fontWeight={600} color="primary.main">
              {Number(trackOrderData?.delivery_charge) > 0
                ? getAmountWithSign(trackOrderData?.delivery_charge)
                : t("Free")}
            </Typography>
          </Stack>
        ) : (
          <Typography sx={rowValueSx(theme)}>
            {trackOrderData &&
              (Number(trackOrderData?.delivery_charge) > 0
                ? getAmountWithSign(trackOrderData?.delivery_charge)
                : t("Free"))}
          </Typography>
        )}
      </CustomStackFullWidth>
      {trackOrderData?.delivery_type &&
        Number(trackOrderData?.delivery_type_charge) > 0 && (
          <CustomStackFullWidth
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
          >
            <Typography sx={rowLabelSx(theme)}>
              {t(
                {
                  standard: "Standard Delivery",
                  express: "Express Delivery",
                  slightly_delay: "Slightly Delay Delivery",
                }[trackOrderData?.delivery_type] ||
                  trackOrderData?.delivery_type,
              )}
            </Typography>
            <Typography sx={rowValueSx(theme)}>
              {`${
                trackOrderData?.delivery_type === "slightly_delay" ? "- " : "+ "
              }${getAmountWithSign(
                Number(trackOrderData?.delivery_type_charge),
              )}`}
            </Typography>
          </CustomStackFullWidth>
        )}

      <Box
        sx={{
          borderTop: (theme) => `1px solid ${theme.palette.divider}`,
          mt: 1.5,
          pt: 1.5,
        }}
      >
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography component="span" sx={rowLabelSx(theme, true)}>
            {t("Total")}
            {trackOrderData?.tax_status === "included" && (
              <Typography
                component="span"
                ml={"3px"}
                fontSize="12px"
                fontWeight="normal"
                color={theme.palette.customColor.textSecondary}
              >
                {t("(Vat/Tax incl.)")}
              </Typography>
            )}
          </Typography>
          <Typography sx={rowValueSx(theme, true)}>
            {getAmountWithSign(trackOrderData?.order_amount)}
          </Typography>
        </CustomStackFullWidth>
      </Box>
      {trackOrderData?.partially_paid_amount &&
      trackOrderData?.order_status !== "canceled" ? (
        <CustomStackFullWidth
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
        >
          <Typography sx={rowLabelSx(theme)} textTransform="capitalize">
            {t("Paid by wallet")}
          </Typography>
          <Typography sx={rowValueSx(theme)}>
            {trackOrderData &&
              getAmountWithSign(trackOrderData?.partially_paid_amount)}
          </Typography>
        </CustomStackFullWidth>
      ) : null}

      {trackOrderData?.payment_method === "partial_payment" ? (
        <>
          {trackOrderData?.payments[1]?.payment_status === "unpaid" ? (
            <CustomStackFullWidth
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
            >
              <Typography
                sx={{ ...rowLabelSx(theme), fontWeight: 700 }}
                textTransform="capitalize"
              >
                {t("Due Payment")} (
                {trackOrderData &&
                  t(trackOrderData?.payments[1]?.payment_method).replaceAll(
                    "_",
                    " ",
                  )}
                )
              </Typography>
              <Typography sx={{ ...rowValueSx(theme), fontWeight: 700 }}>
                {trackOrderData && getAmountWithSign(due_amount)}
              </Typography>
            </CustomStackFullWidth>
          ) : (
            <CustomStackFullWidth
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
            >
              <Typography
                sx={{ ...rowLabelSx(theme), fontWeight: 700 }}
                textTransform="capitalize"
              >
                {t("Paid By")} (
                {trackOrderData &&
                  t(trackOrderData?.payments[1]?.payment_method).replaceAll(
                    "_",
                    " ",
                  )}
                )
              </Typography>
              <Typography sx={{ ...rowValueSx(theme), fontWeight: 700 }}>
                {trackOrderData && getAmountWithSign(due_amount)}
              </Typography>
            </CustomStackFullWidth>
          )}
        </>
      ) : null}
    </OrderSummaryCalculationCard>
  );
};

OrderCalculation.propTypes = {};

export default OrderCalculation;
