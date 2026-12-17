import { Box, Grid, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { FoodHalalHaram } from "components/cards/SpecialCard";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { isBundleCartRow } from "helper-functions/bundleCartRow";
import { isBogoCartRow } from "helper-functions/bogoCartRow";
import {
  getAddOnsNames,
  parseAddOns,
  parseVariationSummary,
} from "helper-functions/orderLineSummary";
import CartBundleItem from "components/added-cart-view/CartBundleItem";
import BogoCartItemCard from "components/added-cart-view/BogoCartItemCard";
import ItemListCard, { ItemListRow } from "components/common/ItemListCard";
import PrescriptionAttachmentCard from "../shared/PrescriptionAttachmentCard";
import BogoOrderDetailsViewModal from "./BogoOrderDetailsViewModal";

// Order-detail bundle rows carry a differently-shaped `bundle_details` than
// the cart's — sub-items are order-line rows with `item_details` as a JSON
// string, and the price fields are `bundle_price`/`total_price`/`discount`
// rather than `base_price`/`final_price` — so map it into the shape
// `CartBundleItem` (built for the cart's bundle_details) expects.
const mapOrderBundleDetails = (bundleDetails) => {
  const quantity = Number(bundleDetails?.quantity) || 1;
  const totalPrice = Number(bundleDetails?.total_price) || 0;
  const discount = Number(bundleDetails?.discount) || 0;
  const finalPrice = quantity > 0 ? (totalPrice - discount) / quantity : 0;

  const items = (bundleDetails?.items ?? []).map((subItem) => {
    let parsedDetails = null;
    try {
      parsedDetails = subItem?.item_details
        ? JSON.parse(subItem.item_details)
        : null;
    } catch {
      parsedDetails = null;
    }
    const parsedAddOns = parseAddOns(subItem?.add_ons);
    return {
      item_id: subItem?.item_id,
      name: parsedDetails?.name ?? bundleDetails?.name,
      image_full_url: parsedDetails?.image_full_url ?? null,
      quantity: subItem?.quantity,
      price: subItem?.price,
      variationText: parseVariationSummary(subItem?.variation),
      addOnSummary: getAddOnsNames(parsedAddOns),
    };
  });

  return {
    name: bundleDetails?.name,
    quantity,
    final_price: finalPrice,
    base_price: Number(bundleDetails?.bundle_price) || finalPrice,
    total_price: totalPrice,
    discount,
    items,
  };
};

// Order-detail BOGO rows carry order-line shaped `buy_items`/`free_items`
// (each with `item_details` as a JSON string) rather than the cart's nested
// `.item` rows — map into the `{item_id, name, image_full_url}` shape
// `BogoCartItemCard` expects, mirroring `mapOrderBundleDetails` above.
const mapOrderBogoDetails = (bogoDetails) => {
  const quantity = Number(bogoDetails?.quantity) || 1;
  const totalPrice = Number(bogoDetails?.total_price) || 0;
  const finalPrice = quantity > 0 ? totalPrice / quantity : 0;

  const mapItems = (rows) =>
    (rows ?? []).map((subItem) => {
      let parsedDetails = null;
      try {
        parsedDetails = subItem?.item_details
          ? JSON.parse(subItem.item_details)
          : null;
      } catch {
        parsedDetails = null;
      }
      const parsedAddOns = parseAddOns(subItem?.add_ons);
      return {
        item_id: subItem?.item_id,
        quantity: subItem?.quantity,
        price: subItem?.price,
        variationText: parseVariationSummary(subItem?.variation),
        addOnSummary: getAddOnsNames(parsedAddOns),
        item: {
          name: parsedDetails?.name,
          image_full_url: parsedDetails?.image_full_url,
        },
      };
    });

  return {
    offer_title: bogoDetails?.offer_title,
    quantity,
    final_price: finalPrice,
    buy_items: mapItems(bogoDetails?.buy_items),
    free_items: mapItems(bogoDetails?.free_items),
  };
};

const OrderRow = ({ product, t }) => {
  const addOnPrice = Number(product?.total_add_on_price) || 0;
  const originalPrice = (Number(product?.price) || 0) + addOnPrice;
  const discountAmount =
    (Number(product?.discount_on_item) || 0) +
    (Number(product?.addon_discount) || 0);
  const discountedPrice = Math.max(originalPrice - discountAmount, 0);
  const variationText = parseVariationSummary(product?.variation);
  return (
    <ItemListRow
      image={product?.image_full_url}
      name={
        <Stack flexDirection="row" gap="4px" alignItems="center">
          <Typography variant="inherit" component="span" noWrap>
            {t(product?.item_details?.name)}
          </Typography>
          {product?.item_details?.halal_tag_status &&
          product?.item_details?.is_halal ? (
            <FoodHalalHaram position="relative" width={23} />
          ) : (
            ""
          )}
        </Stack>
      }
      price={getAmountWithSign(discountedPrice)}
      strikePrice={discountAmount > 0 && getAmountWithSign(originalPrice)}
      details={[
        variationText,
        product?.add_ons?.length > 0 &&
          `${t("Addons")}: ${getAddOnsNames(product?.add_ons)}`,
      ]}
      quantity={product?.quantity}
    />
  );
};

const OrderInfo = ({ data, summaryData, configData, items, t, isSmall }) => {
  const [bogoViewModal, setBogoViewModal] = useState(null);
  return (
    <Grid item xs={12} sm={12} md={12}>
      {summaryData?.module_type === "pharmacy" && (
        <PrescriptionAttachmentCard
          mode="view"
          images={summaryData?.order_attachment_full_url}
          deliveryInstruction={
            summaryData?.delivery_instruction || summaryData?.order_note
          }
          sx={{ ml: { xs: "0px", sm: "20px", md: "25px" }, mb: "16px" }}
        />
      )}
      {items && items?.length > 0 && (
        <ItemListCard
          title={t("Item Info")}
          sx={{ ml: { xs: "0px", sm: "20px", md: "25px" } }}
        >
          {items.map((product, index) => {
            const key = `${product?.id ?? "row"}-${index}`;
            if (isBundleCartRow(product)) {
              return (
                <CartBundleItem
                  key={key}
                  bundleDetails={mapOrderBundleDetails(
                    product?.bundle_details
                  )}
                  quantity={product?.quantity}
                  showStepper={false}
                  disableGutters
                />
              );
            }
            if (isBogoCartRow(product)) {
              return (
                <Box
                  key={key}
                  onClick={() =>
                    setBogoViewModal({
                      bogoDetails: mapOrderBogoDetails(product?.bogo_details),
                      quantity: product?.quantity,
                      totalPrice: product?.price,
                    })
                  }
                  sx={{ cursor: "pointer" }}
                >
                  <BogoCartItemCard
                    bogoDetails={mapOrderBogoDetails(product?.bogo_details)}
                    quantity={product?.quantity}
                    showStepper={false}
                    disableGutters
                  />
                </Box>
              );
            }
            return <OrderRow key={key} product={product} t={t} />;
          })}
        </ItemListCard>
      )}
      <BogoOrderDetailsViewModal
        open={!!bogoViewModal}
        onClose={() => setBogoViewModal(null)}
        data={bogoViewModal}
      />
    </Grid>
  );
};

OrderInfo.propTypes = {};

export default OrderInfo;
