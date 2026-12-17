export const mapPrescriptionRequest = (request) => ({
  id: request?.id,
  status: request?.status,
  created_at: request?.created_at,
  prescription_images: (request?.images || []).map((url, index) => ({
    id: `${request?.id}-image-${index}`,
    image_full_url: url,
  })),
  pharmacy_responses: (request?.offers || []).map((offer) => ({
    id: offer?.id,
    store_id: offer?.store?.id,
    store_name: offer?.store?.name,
    logo_full_url: offer?.store?.logo_full_url,
    avg_rating: offer?.store?.avg_rating,
    delivery_charge: offer?.delivery_fee,
    available_items: offer?.available_count,
    unavailable_items: offer?.unavailable_count,
  })),
});
