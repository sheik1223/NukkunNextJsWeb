import React, { useEffect, useMemo, useState } from "react";
import { Box, Radio, Stack, Typography, alpha, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";

import { getAmountWithSign } from "../../../helper-functions/CardHelpers";
import { getInfoFromZoneData } from "../../../utils/CustomFunctions";

// Shared with DeliveryDetails so it can skip the card around this component
// when a store-wise prescription checkout has no speed options to show.
export const hasDeliverySpeedOptions = ({
  zoneData,
  deliveryOptions,
  deliveryFee,
  deliveryFeeBeforeProDiscount,
  minDeliveryCharge,
}) => {
  const chargeInfo = getInfoFromZoneData(zoneData);
  const minimumDeliveryCharge =
    minDeliveryCharge != null
      ? Number(minDeliveryCharge)
      : Number(chargeInfo?.pivot?.minimum_delivery_charge) || 0;
  const feeForGating =
    Number(deliveryFeeBeforeProDiscount) || Number(deliveryFee) || 0;
  return (
    Array.isArray(deliveryOptions) &&
    deliveryOptions.length > 0 &&
    feeForGating >= minimumDeliveryCharge
  );
};

// ── Component ────────────────────────────────────────────────────────────────
const DeliverySpeedOptions = ({
  zoneData,
  deliveryOptions,
  orderType,
  deliveryFee,
  deliveryFeeBeforeProDiscount,
  minDeliveryCharge,
  selectedDeliveryOption,
  setSelectedDeliveryOption,
  onEditClick,
  isStoreWisePrescriptionCheckout = false,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [selectedDeliverySpeed, setSelectedDeliverySpeed] = useState(null);

  const chargeInfo = useMemo(() => getInfoFromZoneData(zoneData), [zoneData]);

  // Source of truth: zone_data[].modules[] matched by current module type+id.
  // Flags + options live at module root; per-zone charge/time live in `pivot`.
  const additionalDeliveryOptionStatus = Boolean(
    chargeInfo?.additional_delivery_option_status,
  );
  // Straight from checkout-summary's `delivery_options` — already carries
  // `delivery_type_text` and a ready-formatted `time_range`.
  const deliveryOptionsRaw = Array.isArray(deliveryOptions)
    ? deliveryOptions
    : [];
  const minimumDeliveryCharge =
    minDeliveryCharge != null
      ? Number(minDeliveryCharge)
      : Number(chargeInfo?.pivot?.minimum_delivery_charge) || 0;

  const deliverySpeedOptions = useMemo(() => {
    return deliveryOptionsRaw.map((option) => {
      const extraCharge = Number(option?.extra_charge) || 0;
      const reduceCharge = Number(option?.reduce_charge) || 0;
      const surcharge =
        extraCharge > 0 ? extraCharge : reduceCharge > 0 ? -reduceCharge : 0;
      return {
        id: option?.id,
        key: option?.id ?? option?.delivery_type,
        title: option?.delivery_type_text || option?.delivery_type,
        deliveryType: option?.delivery_type,
        time: option?.time_range || "",
        surcharge,
        strike: reduceCharge > 0,
      };
    });
  }, [deliveryOptionsRaw]);

  const feeForGating =
    Number(deliveryFeeBeforeProDiscount) || Number(deliveryFee) || 0;
  const canShowDeliverySpeedOptions = feeForGating >= minimumDeliveryCharge;

  const handleSelect = (option) => {
    setSelectedDeliverySpeed(option?.key);
    setSelectedDeliveryOption?.((prev) => {
      const next = {
        id: option?.id,
        deliveryType: option?.deliveryType,
        surcharge: option?.surcharge,
      };
      if (
        prev?.id === next.id &&
        prev?.deliveryType === next.deliveryType &&
        prev?.surcharge === next.surcharge
      ) {
        return prev;
      }
      return next;
    });
  };

  // Auto-select default option when conditions are met; clear when they're not.
  useEffect(() => {
    if (
      orderType !== "delivery" ||
      deliverySpeedOptions.length === 0 ||
      !canShowDeliverySpeedOptions
    ) {
      setSelectedDeliverySpeed(null);
      setSelectedDeliveryOption?.(null);
      return;
    }
    const selected =
      deliverySpeedOptions.find((o) => o.key === selectedDeliverySpeed) ||
      deliverySpeedOptions[0];
    if (selected?.key !== selectedDeliverySpeed) {
      setSelectedDeliverySpeed(selected?.key);
    }
    setSelectedDeliveryOption?.((prev) => {
      const next = {
        id: selected?.id,
        deliveryType: selected?.deliveryType,
        surcharge: selected?.surcharge,
      };
      if (
        prev?.id === next.id &&
        prev?.deliveryType === next.deliveryType &&
        prev?.surcharge === next.surcharge
      ) {
        return prev;
      }
      return next;
    });
  }, [
    deliverySpeedOptions,
    orderType,
    selectedDeliverySpeed,
    canShowDeliverySpeedOptions,
    setSelectedDeliveryOption,
  ]);

  const getSurchargeLabel = (surcharge) => {
    const s = Number(surcharge) || 0;
    if (s === 0) return "";
    const sign = s > 0 ? "+ " : "- ";
    return `${sign}${getAmountWithSign(Math.abs(s))}`;
  };

  const hasSpeedOptions =
    // additionalDeliveryOptionStatus &&
    canShowDeliverySpeedOptions && deliverySpeedOptions.length > 0;

  if (orderType !== "delivery") {
    return null;
  }

  if (isStoreWisePrescriptionCheckout && !hasSpeedOptions) {
    return null;
  }

  const selectedSpeedOption = deliverySpeedOptions.find(
    (option) => option.key === selectedDeliverySpeed,
  );

  const isFreeDelivery = Number(deliveryFee) === 0;

  return (
    <Box sx={{ width: "100%" }}>
      <Stack
        direction="column"
        alignItems="stretch"
        justifyContent="space-between"
        gap={2.5}
        width="100%"
      >
        <Stack spacing={0.5} minWidth={0}>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={1}
          >
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "18px",
                letterSpacing: "-0.54px",
                color: theme.palette.neutral[1050],
              }}
            >
              {t("Instant Delivery")} &nbsp;
              {isStoreWisePrescriptionCheckout && selectedSpeedOption ? (
                <span style={{ fontWeight: "normal" }}>
                  ({t(selectedSpeedOption.title)})
                </span>
              ) : null}
            </Typography>
            {onEditClick && (
              <Stack
                alignItems="center"
                justifyContent="center"
                onClick={onEditClick}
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
            )}
          </Stack>
          <Typography
            sx={{
              fontSize: "14px",
              color: theme.palette.neutral[500],
            }}
          >
            {isStoreWisePrescriptionCheckout
              ? t(
                  "Get your order delivered as soon as possible with standard delivery.",
                )
              : t(
                  "You can have it delivered now or pick a time for scheduled delivery!",
                )}
          </Typography>
        </Stack>

        {hasSpeedOptions && isFreeDelivery && (
          <Stack
            direction="row"
            alignItems="flex-start"
            gap={0.75}
            sx={{
              backgroundColor: alpha(theme.palette.warning.main, 0.05),
              border: `1px solid ${alpha(theme.palette.warning.main, 0.3)}`,
              borderRadius: { xs: "8px", md: "10px" },
              px: { xs: 1.25, md: 1.5 },
              py: { xs: 0.75, md: 1 },
            }}
          >
            <i
              className="fi fi-rr-info"
              style={{
                fontSize: "13px",
                lineHeight: 1,
                display: "flex",
                marginTop: "2px",
                color: theme.palette.warning.dark,
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                fontSize: { xs: "11.5px", md: "12.5px" },
                lineHeight: 1.4,
                color: theme.palette.warning.dark,
              }}
            >
              {t(
                "Free delivery applies to this order, so your delivery fee stays free no matter which speed option you choose.",
              )}
            </Typography>
          </Stack>
        )}

        {hasSpeedOptions && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems="stretch"
            gap={2}
            sx={{
              flex: 1,
              width: "100%",
              overflow: "hidden",
            }}
          >
            {deliverySpeedOptions.map((option) => {
              const isSelected = selectedDeliverySpeed === option.key;
              const surchargeLabel = getSurchargeLabel(option.surcharge);
              return (
                <Box
                  key={option.key}
                  role="button"
                  onClick={() => handleSelect(option)}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    width: { xs: "100%", sm: "auto" },
                    cursor: "pointer",
                    border: isSelected
                      ? `2px solid ${theme.palette.neutral[400]}`
                      : `1px solid ${theme.palette.divider}`,
                    borderRadius: "8px",
                    px: 2,
                    py: 1.5,
                    backgroundColor: theme.palette.background.paper,
                    transition: "border-color 0.15s ease",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={1.5}
                    sx={{ height: "100%" }}
                  >
                    <Stack spacing={0.5} minWidth={0} flex={1}>
                      <Typography
                        sx={{
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: "16px",
                          lineHeight: 1.1,
                          letterSpacing: "-0.48px",
                          color: theme.palette.neutral[1050],
                          wordBreak: "break-word",
                        }}
                      >
                        {option.title}
                      </Typography>
                      {option.time && (
                        <Typography
                          sx={{
                            fontSize: "14px",
                            lineHeight: 1.2,
                            color: theme.palette.neutral[500],
                          }}
                        >
                          {option.time}
                        </Typography>
                      )}
                    </Stack>
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={1}
                      flexShrink={0}
                    >
                      {surchargeLabel && (
                        <Box
                          sx={{
                            height: "24px",
                            px: 1,
                            display: "flex",
                            alignItems: "center",
                            borderRadius: "8px",
                            backgroundColor: theme.palette.background.secondary,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "14px",
                              color: theme.palette.neutral[1000],
                              whiteSpace: "nowrap",
                            }}
                          >
                            {surchargeLabel}
                          </Typography>
                        </Box>
                      )}
                      <Radio
                        checked={isSelected}
                        value={option.key}
                        onChange={() => handleSelect(option)}
                        size="small"
                        sx={{
                          padding: 0,
                          color: theme.palette.neutral[400],
                          "& .MuiSvgIcon-root": { fontSize: "20px" },
                          "&.Mui-checked": {
                            color: theme.palette.primary.main,
                          },
                        }}
                      />
                    </Stack>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default DeliverySpeedOptions;
