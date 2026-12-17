import {
  getCurrentModuleId,
  getCurrentModuleType,
} from "./getCurrentModuleType";

export const getCartListModuleWise = (cartList) => {
  if (!cartList?.length) return [];
  const currentModuleId = getCurrentModuleId();
  return cartList.filter(
    (cart) =>
      cart?.module?.id === currentModuleId ||
      cart?.module_id === currentModuleId
  );
};
