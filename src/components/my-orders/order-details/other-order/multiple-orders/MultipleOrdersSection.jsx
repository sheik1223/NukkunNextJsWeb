import { Box, Button, Stack, Typography, useTheme } from "@mui/material";
import CustomSlider from "components/common/CustomSlider";
import { useTranslation } from "react-i18next";
import CancelOrderDialog from "./CancelOrderDialog";
import OrderCard, { TIME_FORMATS } from "./OrderCard";
import { getOrderSlides } from "./multipleOrders";
import useOrderActions from "./useOrderActions";

const SLIDER_BREAKPOINTS = {
  0: { slidesPerView: 1.15 },
  600: { slidesPerView: 2 },
};

const MultipleOrdersSection = ({
  multipleOrders,
  rootBookingId,
  configData,
  isBooking,
  onSeeAll,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const { groups } = multipleOrders;
  const timeFormat = TIME_FORMATS[configData?.timeformat] ?? TIME_FORMATS[24];
  const { openOrder, actionsByTone, orderToCancel, closeCancelDialog } =
    useOrderActions({
      isBooking,
      rootBookingId,
      canCancelSeries: multipleOrders?.canCancel,
    });

  return (
    <>
      <Stack
        sx={{
          width: 0,
          minWidth: "100%",
          gap: "12px",
          backgroundColor: "background.paper",
          border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
          borderRadius: "8px",
          p: "15px",
          mb: { xs: 2, md: 2.5 },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ gap: "10px" }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: "neutral.1050",
            }}
          >
            {t("Orders")}
          </Typography>
          <Button
            onClick={onSeeAll}
            sx={{
              minWidth: 0,
              height: "26px",
              p: "6px 12px",
              gap: "6px",
              borderRadius: "4px",
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: "120%",
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
              color: "neutral.1050",
              backgroundColor: "background.default",
              "&:hover": { backgroundColor: "action.hover" },
            }}
          >
            {t("See All")}
            <Box
              component="i"
              className="fi fi-rr-arrow-small-right"
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "14px",
                height: "14px",
                fontSize: "16px",
                lineHeight: 1,
                color: "customColor.textNeutral",
                transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
              }}
            />
          </Button>
        </Stack>
        <CustomSlider
          items={getOrderSlides(groups)}
          getKey={(slide) => slide.item.id}
          breakpoints={SLIDER_BREAKPOINTS}
          spaceBetween={12}
          allowOverflowY={false}
          arrowVariant="none"
          renderItem={({ item, tone, label }) => (
            <OrderCard
              tone={tone}
              label={t(label)}
              item={item}
              timeFormat={timeFormat}
              onOpen={openOrder}
              actions={actionsByTone[tone]}
            />
          )}
        />
      </Stack>
      <CancelOrderDialog
        order={orderToCancel}
        isBooking={isBooking}
        timeFormat={timeFormat}
        onClose={closeCancelDialog}
      />
    </>
  );
};

export default MultipleOrdersSection;
