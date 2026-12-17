import { t } from "i18next";

export const validateRepeatOrderForm = ({ token, storeData, dates }) => {
  if (!token) {
    return { valid: false, message: t("Please log in to use Multiple Order") };
  }
  if (!storeData?.repeat_order) {
    return {
      valid: false,
      message: t("This store does not support Multiple orders"),
    };
  }
  if (!dates?.length) {
    return {
      valid: false,
      message: t("Please select at least one date and time"),
    };
  }
  return { valid: true };
};
