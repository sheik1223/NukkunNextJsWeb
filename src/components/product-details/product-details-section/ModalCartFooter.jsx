import { Box, Stack, Typography } from "@mui/material";
import QuantityStepper from "components/home/module-wise-components/rental/components/vehicle-details/QuantityStepper";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  getAmountWithSign,
  getDiscountedAmount,
} from "../../../helper-functions/CardHelpers";
import { totalAmountSx, totalLabelSx } from "./IncrementDecrementManager";

export default function ModalCartFooter({
  modalData,
  decrementQuantity,
  incrementQuantity,
  cartButton,
}) {
  const { t } = useTranslation();
  const taxIncluded = useSelector(
    (state) => state.configData?.configData?.system_tax_include_status === 1
  );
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
    <Stack direction="row" alignItems="center" gap="16px" sx={{ width: "100%" }}>
      <Stack justifyContent="center" gap="4px" sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="center" gap="4px">
          <Typography sx={totalLabelSx}>{t("Total")}</Typography>
          {taxIncluded && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                color: "neutral.450",
              }}
            >
              {t("(Inc. VAT/TAX)")}
            </Typography>
          )}
        </Stack>
        <Stack direction="row" alignItems="center" gap="4px">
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

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-end"
        gap="20px"
        sx={{ flex: 1, minWidth: 0 }}
      >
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
        <Box sx={{ flex: 1, minWidth: 0 }}>{cartButton}</Box>
      </Stack>
    </Stack>
  );
}
