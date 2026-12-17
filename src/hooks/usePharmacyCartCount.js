import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { getCartListModuleWise } from "helper-functions/getCartListModuleWise";

export const usePharmacyCartCount = (item) => {
  const router = useRouter();
  const { cartList: aliasCartList } = useSelector((state) => state.cart);
  const cartList = getCartListModuleWise(aliasCartList);
  const isStoreDetailsPage = router?.pathname === "/store/[id]";

  const matches =
    cartList?.filter((c) => {
      if (c?.id !== item?.id) return false;
      if (!isStoreDetailsPage) return true;
      return String(c?.store_id) === String(item?.store_id);
    }) ?? [];

  const count = matches.reduce((sum, c) => sum + (c?.quantity ?? 0), 0);

  return { count, isProductExist: count > 0 };
};

export default usePharmacyCartCount;
