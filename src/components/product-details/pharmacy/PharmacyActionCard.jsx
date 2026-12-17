import { alpha, Box, Stack, Typography } from "@mui/material";
import QuantityStepper from "components/home/module-wise-components/rental/components/vehicle-details/QuantityStepper";
import { forwardRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import {
  getAmountWithSign,
  getDiscountedAmount,
} from "../../../helper-functions/CardHelpers";
import {
  totalAmountSx,
  totalLabelSx,
} from "../product-details-section/IncrementDecrementManager";
import { isAllVariationsOutOfStock } from "../product-details-section/helperFunction";
import ProductInformationBottomSection from "../product-details-section/ProductInformationBottomSection";
import NotifyMeButton, { useNotifyMeEnabled } from "./NotifyMeButton";
import { usePharmacyActionSlot } from "./PharmacyActionSlot";

const TotalRow = ({ modalData, stacked = false }) => {
  const { t } = useTranslation();
  const discountedPrice = getDiscountedAmount(
    modalData?.totalPrice,
    modalData?.discount,
    modalData?.discount_type,
    modalData?.store_discount,
    modalData?.quantity
  );
  const hasDiscount =
    typeof modalData?.totalPrice === "number" &&
    discountedPrice < modalData.totalPrice;

  return (
    <Stack
      direction={stacked ? "column" : "row"}
      alignItems={stacked ? "flex-start" : "center"}
      justifyContent="space-between"
      gap={stacked ? "4px" : 1}
    >
      <Typography sx={totalLabelSx}>{t("Total")}</Typography>
      <Stack
        direction="row"
        alignItems="baseline"
        flexWrap="wrap"
        justifyContent={stacked ? "flex-start" : "flex-end"}
        columnGap="4px"
      >
        <Typography sx={totalAmountSx}>
          {getAmountWithSign(discountedPrice)}
        </Typography>
        {hasDiscount && (
          <Typography
            component="del"
            sx={{
              fontSize: "16px",
              lineHeight: 1.2,
              letterSpacing: "-0.03em",
              color: "customColor.textDefaultSecondary",
            }}
          >
            {getAmountWithSign(modalData.totalPrice)}
          </Typography>
        )}
      </Stack>
    </Stack>
  );
};

const cartActionSx = (theme) => ({
  flex: 1,
  minWidth: 0,
  "& .MuiButton-root:not(.MuiLoadingButton-root):not(.Mui-disabled)": {
    display: "none",
  },
  "& .MuiLoadingButton-root": {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.whiteContainer.main,
    "&:hover": {
      backgroundColor: theme.palette.primary.dark,
    },
    "&.MuiLoadingButton-loading": {
      backgroundColor: alpha(theme.palette.primary.main, 0.6),
      color: theme.palette.whiteContainer.main,
    },
    "& .MuiCircularProgress-root": {
      color: theme.palette.whiteContainer.main,
    },
  },
});

const footerActionSx = (theme) => ({
  ...cartActionSx(theme),
  width: "100%",
  "& .MuiButton-root": {
    height: "48px",
    maxHeight: "48px",
    py: "12px",
    px: "24px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    textTransform: "capitalize",
  },
});

const FOOTER_NOTIFY_ME_SX = { borderRadius: "8px", fontSize: "14px" };

const CARD_SX = {
  display: { xs: "none", md: "flex" },
  p: "20px",
  borderRadius: "16px",
  border: "1px solid",
  borderColor: "customColor.tagBg",
  backgroundColor: "background.paper",
};

const PharmacyActionCard = forwardRef(function PharmacyActionCard(
  {
    modalData,
    decrementQuantity,
    incrementQuantity,
    restockItemId,
    restockStoreId,
    restockAlreadyRequested,
    restockLoading,
    ...bottomSectionProps
  },
  ref
) {
  const footerNode = usePharmacyActionSlot()?.node ?? null;
  const notifyMeEnabled = useNotifyMeEnabled();
  const showNotifyMe = notifyMeEnabled && isAllVariationsOutOfStock(modalData);
  const notifyMeProps = {
    itemId: restockItemId,
    storeId: restockStoreId,
    alreadyRequested: restockAlreadyRequested,
    loading: restockLoading,
  };

  const quantityStepper = (
    <QuantityStepper
      value={modalData?.quantity ?? 1}
      onChange={(next) =>
        next > modalData?.quantity ? incrementQuantity() : decrementQuantity()
      }
      sx={{
        width: "144px",
        p: "0 12px",
        backgroundColor: "background.default",
        flexShrink: 0,
      }}
    />
  );

  if (footerNode) {
    return (
      <>
        <Stack
          ref={ref}
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={2}
          sx={CARD_SX}
        >
          <TotalRow modalData={modalData} stacked />
          {quantityStepper}
        </Stack>
        {createPortal(
          showNotifyMe ? (
            <NotifyMeButton sx={FOOTER_NOTIFY_ME_SX} {...notifyMeProps} />
          ) : (
            <Box sx={footerActionSx}>
              <ProductInformationBottomSection
                {...bottomSectionProps}
                productDetailsData={modalData}
              />
            </Box>
          ),
          footerNode
        )}
      </>
    );
  }

  return (
    <Stack ref={ref} spacing={2} sx={CARD_SX}>
      {showNotifyMe ? (
        <NotifyMeButton {...notifyMeProps} />
      ) : (
        <>
          <TotalRow modalData={modalData} />
          <Stack direction="row" alignItems="flex-start" gap={2}>
            {quantityStepper}
            <Box sx={cartActionSx}>
              <ProductInformationBottomSection
                {...bottomSectionProps}
                productDetailsData={modalData}
              />
            </Box>
          </Stack>
        </>
      )}
    </Stack>
  );
});

export default PharmacyActionCard;
