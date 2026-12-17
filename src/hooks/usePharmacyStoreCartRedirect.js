import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { getCartListModuleWise } from "helper-functions/getCartListModuleWise";

export const usePharmacyStoreCartRedirect = () => {
  const router = useRouter();
  const { cartList: aliasCartList } = useSelector((state) => state.cart);
  const cartList = getCartListModuleWise(aliasCartList);

  const isStoreDetailsPage = router?.pathname === "/store/[id]";

  const hasStoreInCart = (storeId) =>
    storeId != null &&
    cartList?.some((item) => String(item?.store_id) === String(storeId));

  const goToStoreDetails = (storeId) => {
    if (storeId == null) return;
    const moduleParam =
      typeof router.query.module === "string" ? router.query.module : undefined;
    router.push(
      moduleParam ? `/store/${storeId}?module=${moduleParam}` : `/store/${storeId}`
    );
  };

  const redirectOnFirstAddToStore = (storeId, wasStoreAlreadyInCart) => {
    if (isStoreDetailsPage || wasStoreAlreadyInCart) return;
    goToStoreDetails(storeId);
  };

  return { isStoreDetailsPage, hasStoreInCart, redirectOnFirstAddToStore };
};

export default usePharmacyStoreCartRedirect;
