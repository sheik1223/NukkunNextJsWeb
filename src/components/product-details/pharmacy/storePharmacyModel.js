import { getDiscountedAmount } from "helper-functions/CardHelpers";

export const mapStoreToPharmacy = (store) => ({
  ...store,
  id: store?.store_id,
  name: store?.store_name,
  logo: store?.store_logo_full_url,
  basePrice: Number(store?.price),
  discountedPrice: Number(store?.discounted_price ?? store?.price),
});

export const buildStorePharmacies = (item, storeDetails) => {
  const name = storeDetails?.name ?? item?.store_name;
  if (!name) return [];

  const basePrice = Number(
    item?.selectedOption?.length > 0
      ? item.selectedOption[0]?.price
      : item?.price
  );
  const [duration, durationUnit] = String(storeDetails?.delivery_time ?? "").split(" ");

  return [
    {
      id: storeDetails?.id ?? item?.store_id,
      name,
      logo: storeDetails?.logo_full_url,
      duration,
      durationUnit,
      basePrice,
      discountedPrice: getDiscountedAmount(
        basePrice,
        item?.discount,
        item?.discount_type
      ),
    },
  ];
};
