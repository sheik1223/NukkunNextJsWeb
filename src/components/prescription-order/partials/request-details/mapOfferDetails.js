const mapItem = (item) => ({
  id: item?.id,
  name: item?.name,
  image_full_url: item?.image_full_url,
  price: item?.price,
  original_price: item?.base_price,
  unit: item?.unit_type,
  quantity: item?.quantity,
  strength: item?.strength,
  variant: item?.variant,
});

export const mapOfferDetails = (offer) => ({
  available: (offer?.available_items || []).map(mapItem),
  unavailable: (offer?.unavailable_items || []).map((item) => ({
    ...mapItem(item),
    alternatives: (item?.alternatives || []).map(mapItem),
  })),
  subtotal: offer?.subtotal,
  total: offer?.total,
});
