import { mapStoreToPharmacy } from "../components/product-details/pharmacy/storePharmacyModel";

export const usePharmacyStoreOptions = (productDetailsData) =>
  productDetailsData?.stores?.length > 0
    ? productDetailsData.stores.map(mapStoreToPharmacy)
    : productDetailsData?.store_name
    ? [mapStoreToPharmacy(productDetailsData)]
    : [];

export default usePharmacyStoreOptions;
