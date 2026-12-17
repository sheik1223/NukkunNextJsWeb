import React, { useState } from "react";
import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";
import { useRouter } from "next/router";
import { resolveOrderEta } from "helper-functions/orderEta";
import useGetServiceBookingLog from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useGetServiceBookingLog";
import { getServiceLocationChoice } from "components/home/module-wise-components/service/utils/serviceLocation";

dayjs.extend(advancedFormat);

const DELIVERY_TYPE_LABELS = {
  standard: "Standard",
  express: "Express",
  slightly_delay: "Slightly Delay",
};

const capitalizeText = (text) => {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const primaryTextSx = {
  fontSize: "16px",
  fontWeight: 400,
  lineHeight: "110%",
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  color: (theme) => theme.palette.neutral[1050],
};

const secondaryTextSx = {
  fontSize: "14px",
  fontWeight: 400,
  lineHeight: "110%",
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  color: (theme) => theme.palette.customColor.textSecondary,
};

const noteTextSx = {
  ...secondaryTextSx,
  lineHeight: "120%",
  textTransform: "none",
};

const summaryValueSx = {
  fontSize: "14px",
  fontWeight: 700,
  lineHeight: "110%",
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  textAlign: "center",
  color: (theme) => theme.palette.neutral[1050],
};

const summaryLabelSx = {
  fontSize: "12px",
  fontWeight: 400,
  lineHeight: "120%",
  letterSpacing: "-0.03em",
  textAlign: "center",
  color: (theme) => theme.palette.customColor.textSecondary,
};

const InfoIcon = ({ icon }) => (
  <Box
    sx={{
      width: "28px",
      height: "28px",
      borderRadius: "9999px",
      backgroundColor: (theme) => theme.palette.background.secondary,
      color: (theme) => theme.palette.customColor.textSecondary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    <i
      className={`fi ${icon}`}
      style={{
        display: "flex",
        lineHeight: 1,
        fontSize: "12px",
      }}
    />
  </Box>
);

const InfoRow = ({ icon, label, children, withConnector }) => (
  <Stack direction="row" gap="12px">
    <Stack alignItems="center" sx={{ flexShrink: 0 }}>
      <InfoIcon icon={icon} />
      {withConnector && (
        <Box
          sx={{
            width: 0,
            flex: 1,
            minHeight: "20px",
            borderLeft: (theme) => `2px dashed ${theme.palette.customColor.tagBg}`,
          }}
        />
      )}
    </Stack>
    <Stack gap="4px" sx={{ minWidth: 0, flex: 1 }}>
      {label && <Typography sx={primaryTextSx}>{label}</Typography>}
      {children}
    </Stack>
  </Stack>
);

const OrderDeliveryInfoCard = ({
  t,
  summaryData,
  configData,
  onTrackOrder,
  isBooking,
  data,
  onSeeCustomSchedule,
  hasCustomSchedule,
  providerAddress,
  multipleOrders,
}) => {
  const [expanded, setExpanded] = useState(false);
  const router = useRouter();
  const theme = useTheme();

  const isSubBooking = isBooking && !!router.query?.parentBookingId;
  const isRepeatBooking = isBooking && data?.booking_type === "repeat";
  const isParentRepeatBooking = isRepeatBooking && !isSubBooking;
  const { data: repeatLog } = useGetServiceBookingLog(
    { id: data?.id },
    isRepeatBooking,
  );
  const repeatInstances = [...(repeatLog?.bookings ?? data?.repeat_log ?? [])]
    .filter((log) => !log?.is_repeat_parent)
    .sort((a, b) => dayjs(a?.schedule_at).valueOf() - dayjs(b?.schedule_at).valueOf());
  const repeatCount = repeatInstances.length;
  const repeatType = (data?.multi_booking_type ?? "daily").toLowerCase();
  const isWeeklyRepeat = repeatType === "weekly";
  const isMonthlyRepeat = repeatType === "monthly";
  const isCustomRepeat = repeatType === "custom";
  const isPharmacyCustomRepeat =
    !isBooking && multipleOrders?.repeatType?.toLowerCase() === "custom";
  const showCustomScheduleLink =
    ((isParentRepeatBooking && isCustomRepeat) || isPharmacyCustomRepeat) &&
    hasCustomSchedule &&
    Boolean(onSeeCustomSchedule);
  const repeatDaysLabel = isWeeklyRepeat
    ? [...new Set(repeatInstances.map((b) => dayjs(b?.schedule_at).format("dddd")))].join(", ")
    : null;
  const repeatMonthsLabel = isMonthlyRepeat
    ? [...new Set(repeatInstances.map((b) => dayjs(b?.schedule_at).format("MMMM")))].join(", ")
    : null;
  const repeatDayOfMonthLabel =
    isMonthlyRepeat && repeatInstances[0]?.schedule_at
      ? `${dayjs(repeatInstances[0].schedule_at).format("Do")} ${t("Day")}`
      : null;
  const repeatStartDate = repeatInstances[0]?.schedule_at;
  const repeatEndDate = repeatInstances[repeatInstances.length - 1]?.schedule_at;

  if (!summaryData) return null;

  const serviceLocationChoice = getServiceLocationChoice(data?.service_location);
  const serviceLocationLabel = isBooking
    ? serviceLocationChoice
      ? serviceLocationChoice === "provider"
        ? t("Please visit provider location")
        : t("Provider will come to your location")
      : null
    : null;

  const bookingTimeFormat =
    String(configData?.timeformat) === "24" ? "HH:mm" : "hh:mm A";

  const bookingLocationLabel = serviceLocationChoice
    ? serviceLocationChoice === "provider"
      ? t("Take Away")
      : t("Home Delivery")
    : null;

  const orderTypeLabel = isBooking
    ? [isRepeatBooking ? t("Multiple") : t("Only Once"), bookingLocationLabel]
        .filter(Boolean)
        .join(" - ")
    : summaryData?.order_type
    ? `${multipleOrders ? t("Multiple") : t("Only Once")} - ${
        summaryData.order_type === "take_away" ? t("Take Away") : t("Home Delivery")
      }`
    : null;

  const etaWindow = isBooking ? null : resolveOrderEta(summaryData)?.window;

  const summaryCell = isBooking
    ? isRepeatBooking
      ? repeatCount > 0
        ? {
            value: `${repeatCount} ${t("Times")}`,
            label: `${t(capitalizeText(repeatType))} ${t("Order")}`,
          }
        : null
      : data?.schedule_at
      ? {
          value: dayjs(data.schedule_at).format(bookingTimeFormat),
          label: Number(data?.scheduled) === 1 ? t("Schedule Order") : t("Instant Service"),
        }
      : null
    : multipleOrders
    ? {
        value: `${multipleOrders.count} ${t("Times")}`,
        label: `${t(capitalizeText(multipleOrders.repeatType))} ${t("Order")}`,
      }
    : etaWindow
    ? {
        value: etaWindow,
        label:
          Number(summaryData?.scheduled) === 1
            ? t("Schedule Order")
            : [t("Instant"), DELIVERY_TYPE_LABELS[summaryData?.delivery_type] && t(DELIVERY_TYPE_LABELS[summaryData.delivery_type])]
                .filter(Boolean)
                .join(" - "),
      }
    : null;

  const dateTimeParts = (
    isParentRepeatBooking && repeatStartDate && repeatEndDate
      ? isMonthlyRepeat
        ? [repeatMonthsLabel, repeatDayOfMonthLabel, dayjs(repeatStartDate).format(bookingTimeFormat)]
        : [
            `${dayjs(repeatStartDate).format("DD MMM, YYYY")} – ${dayjs(
              repeatEndDate,
            ).format("DD MMM, YYYY")}`,
            repeatDaysLabel,
            dayjs(repeatStartDate).format(bookingTimeFormat),
          ]
      : [
          isBooking
            ? data?.schedule_at &&
              dayjs(data.schedule_at).format(`DD MMM, YYYY ${bookingTimeFormat}`)
            : Number(summaryData?.scheduled) === 1 && summaryData?.schedule_at
            ? dayjs(summaryData.schedule_at).format(`DD MMM, YYYY ${bookingTimeFormat}`)
            : summaryData?.created_at &&
              dayjs(summaryData.created_at).format("DD MMM, YYYY hh:mm A"),
        ]
  ).filter(Boolean);

  const storeName = isBooking ? data?.provider?.name : summaryData?.store?.name;
  const moduleLabel = isBooking
    ? null
    : summaryData?.module_type
    ? t(capitalizeText(summaryData.module_type))
    : null;

  const customerName = isBooking
    ? data?.customer?.name
    : summaryData?.delivery_address?.contact_person_name;
  const customerPhone = isBooking
    ? data?.customer?.phone
    : summaryData?.delivery_address?.contact_person_number;
  const customerAddress = summaryData?.delivery_address?.address;
  const storeAddress = isBooking
    ? providerAddress !== customerAddress
      ? providerAddress
      : null
    : summaryData?.store?.address;

  const hasStoreRow = Boolean(storeName);
  const hasCustomerRow = Boolean(customerName || customerAddress);

  const unavailableItemNote = summaryData?.unavailable_item_note;
  const hasCutlery = summaryData?.module_type === "food" && Boolean(summaryData?.cutlery);
  const deliveryInstruction =
    typeof summaryData?.delivery_instruction === "string"
      ? summaryData.delivery_instruction.trim()
      : "";
  const hasAttachment =
    summaryData?.module_type === "pharmacy" &&
    (summaryData?.order_attachment_full_url ?? []).some(
      (image) =>
        (typeof image === "string"
          ? image
          : image?.preview || image?.url || image?.image_full_url || ""
        ).trim().length > 0,
    );
  const showDeliveryInstructionHere = Boolean(deliveryInstruction) && !hasAttachment;
  const hasMoreInfo = Boolean(
    unavailableItemNote || hasCutlery || showDeliveryInstructionHere,
  );

  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.background.paper,
        border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
        borderRadius: "8px",
        p: "15px",
        mb: { xs: 2, md: 2.5 },
      }}
    >
      <Stack spacing={2.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {isBooking ? t("Booking Info") : t("Delivery Info")}
          </Typography>
          {onTrackOrder && (
            <Button
              onClick={onTrackOrder}
              sx={{
                backgroundColor: (theme) => theme.palette.primary.main,
                color: (theme) => theme.palette.whiteContainer.main,
                height: "26px",
                minWidth: 0,
                gap: "6px",
                fontSize: "12px",
                fontWeight: 600,
                lineHeight: "14px",
                letterSpacing: "-0.02em",
                padding: "6px 12px",
                borderRadius: "4px",
                "&:hover": {
                  backgroundColor: (theme) => theme.palette.primary.main,
                },
              }}
            >
              {isBooking ? t("Track Order") : t("Track Your Order")}
            </Button>
          )}
        </Stack>

        {orderTypeLabel && (
          <Stack
            direction="row"
            alignItems="center"
            gap="12px"
            sx={{
              backgroundColor: (theme) => theme.palette.background.default,
              borderRadius: "8px",
              p: "12px",
            }}
          >
            <Stack gap="4px" alignItems="center" justifyContent="center" sx={{ flex: 1 }}>
              <Typography sx={summaryValueSx}>{orderTypeLabel}</Typography>
              <Typography sx={summaryLabelSx}>{t("Order Type")}</Typography>
            </Stack>

            {summaryCell && (
              <>
                <Box
                  sx={{
                    width: "1px",
                    alignSelf: "stretch",
                    backgroundColor: (theme) => theme.palette.customColor.tagBg,
                  }}
                />
                <Stack gap="4px" alignItems="center" justifyContent="center" sx={{ flex: 1 }}>
                  <Typography sx={summaryValueSx}>{summaryCell.value}</Typography>
                  <Typography sx={summaryLabelSx}>
                    {summaryCell.label}
                  </Typography>
                </Stack>
              </>
            )}
          </Stack>
        )}

        <Stack gap="16px">
          {(dateTimeParts.length > 0 || showCustomScheduleLink) && (
            <InfoRow icon="fi-rr-calendar-clock" label={t("Date & Time")}>
              {showCustomScheduleLink ? (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.5}
                  onClick={onSeeCustomSchedule}
                  sx={{ cursor: "pointer", color: (theme) => theme.palette.primary.main }}
                >
                  <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "inherit" }}>
                    {t("See Order Date & Time")}
                  </Typography>
                  <i
                    className="fi fi-rr-angle-small-right"
                    style={{
                      display: "flex",
                      lineHeight: 1,
                      fontSize: "14px",
                      color: "inherit",
                      transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
                    }}
                  />
                </Stack>
              ) : (
                <Stack direction="row" alignItems="center" gap="6px" flexWrap="wrap">
                  {dateTimeParts.map((part, index) => (
                    <React.Fragment key={`${part}-${index}`}>
                      {index > 0 && (
                        <Box
                          sx={{
                            width: "1px",
                            height: "14px",
                            borderRadius: "9999px",
                            backgroundColor: (theme) => theme.palette.customColor.tagBg,
                          }}
                        />
                      )}
                      <Typography sx={secondaryTextSx}>{part}</Typography>
                    </React.Fragment>
                  ))}
                </Stack>
              )}
            </InfoRow>
          )}

          {(hasStoreRow || hasCustomerRow) && (
            <Stack>
              {hasStoreRow && (
                <InfoRow icon="fi-rr-map-marker" withConnector={hasCustomerRow}>
                  <Stack direction="row" alignItems="center" gap="4px" flexWrap="wrap">
                    <Typography sx={primaryTextSx}>{storeName}</Typography>
                    {moduleLabel && <Typography sx={noteTextSx}>({moduleLabel})</Typography>}
                  </Stack>
                  {storeAddress && <Typography sx={secondaryTextSx}>{storeAddress}</Typography>}
                </InfoRow>
              )}

              {hasCustomerRow && (
                <InfoRow icon="fi-rr-navigation">
                  <Stack direction="row" alignItems="center" gap="4px" flexWrap="wrap">
                    {customerName && <Typography sx={primaryTextSx}>{customerName}</Typography>}
                    {customerPhone && <Typography sx={noteTextSx}>({customerPhone})</Typography>}
                  </Stack>
                  {customerAddress && <Typography sx={secondaryTextSx}>{customerAddress}</Typography>}
                  {serviceLocationLabel && (
                    <Typography
                      component="span"
                      sx={{
                        alignSelf: "flex-start",
                        mt: 0.5,
                        fontSize: "11px",
                        fontWeight: 600,
                        px: 1,
                        py: 0.4,
                        borderRadius: "8px",
                        backgroundColor: (theme) => theme.palette.primary.lite,
                        color: (theme) => theme.palette.primary.main,
                        whiteSpace: "normal",
                        lineHeight: 1.3,
                      }}
                    >
                      {serviceLocationLabel}
                    </Typography>
                  )}
                </InfoRow>
              )}
            </Stack>
          )}
        </Stack>

        {hasMoreInfo && (
          <Stack alignItems="center" spacing={1.5}>
            {expanded && (
              <Stack
                sx={{
                  width: "100%",
                  alignItems: "flex-start",
                  backgroundColor: (theme) => theme.palette.info.tertiary,
                  borderRadius: "8px",
                  py: "12px",
                }}
                spacing={1.5}
              >
                {[
                  unavailableItemNote && {
                    key: "unavailable-item",
                    label: t("If Item Unavailable"),
                    value: unavailableItemNote,
                  },
                  hasCutlery && {
                    key: "cutlery",
                    label: t("Cutlery"),
                    value: t("Included"),
                  },
                  showDeliveryInstructionHere && {
                    key: "delivery-instruction",
                    label: t("Order Instruction"),
                    value: deliveryInstruction,
                  },
                ]
                  .filter(Boolean)
                  .map((row, index, rows) => (
                    <React.Fragment key={row.key}>
                      <Stack
                        spacing={0.5}
                        sx={{ width: "100%", alignItems: "flex-start", px: "16px" }}
                      >
                        <Typography
                          sx={{
                            fontSize: "14px",
                            fontWeight: 500,
                            lineHeight: 1.1,
                            letterSpacing: "-0.42px",
                            textTransform: "capitalize",
                            color: (theme) => theme.palette.neutral[1050],
                          }}
                        >
                          {row.label}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "14px",
                            lineHeight: 1.3,
                            color: (theme) => theme.palette.customColor.textSecondary,
                          }}
                        >
                          {row.value}
                        </Typography>
                      </Stack>
                      {index < rows.length - 1 && (
                        <Box
                          sx={{
                            width: "100%",
                            height: "1px",
                            backgroundColor: (theme) => theme.palette.customColor.tagBg,
                          }}
                        />
                      )}
                    </React.Fragment>
                  ))}
              </Stack>
            )}
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              onClick={() => setExpanded((prev) => !prev)}
              sx={{ cursor: "pointer", color: (theme) => theme.palette.primary.main }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "inherit",
                }}
              >
                {expanded ? t("See Less") : t("See More")}
              </Typography>
              <i
                className={`fi fi-rr-angle-small-${expanded ? "up" : "down"}`}
                style={{
                  display: "flex",
                  lineHeight: 1,
                  fontSize: "16px",
                  color: "inherit",
                }}
              />
            </Stack>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default OrderDeliveryInfoCard;
