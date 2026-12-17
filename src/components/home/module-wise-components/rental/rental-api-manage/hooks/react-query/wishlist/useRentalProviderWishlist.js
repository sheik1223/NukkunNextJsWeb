import { useRef } from "react";
import { useQueryClient } from "react-query";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getToken } from "helper-functions/getToken";
import { not_logged_in_message } from "utils/toasterMessages";
import {
  addWishListProvider,
  removeWishListProvider,
} from "redux/slices/wishList";
import { useAddWishlist } from "./useAddWishlist";
import { useRemoveRentalWishList } from "./useRemoveWishlist";

export const useRentalProviderWishlist = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { wishLists } = useSelector((s) => s.wishList);
  const { mutate: addFavoriteMutation } = useAddWishlist();
  const { mutate: removeFavoriteMutation } = useRemoveRentalWishList();
  const pendingIds = useRef(new Set());

  const isWishlisted = (providerId) =>
    !!getToken() && !!wishLists?.providers?.find((w) => w.id === providerId);

  const toggle = (provider) => {
    const providerId = provider?.id;
    if (!providerId || pendingIds.current.has(providerId)) return;
    if (!getToken()) {
      toast.error(t(not_logged_in_message));
      return;
    }
    pendingIds.current.add(providerId);
    const options = (onDone) => ({
      onSuccess: (res) => {
        onDone();
        queryClient.invalidateQueries("get-rental-wishlist");
        toast.success(res?.message, { id: "wishlist" });
      },
      onError: (err) => toast.error(err?.response?.data?.message),
      onSettled: () => pendingIds.current.delete(providerId),
    });
    if (isWishlisted(providerId)) {
      removeFavoriteMutation(
        { key: "provider_id", id: providerId },
        options(() => dispatch(removeWishListProvider(providerId))),
      );
    } else {
      addFavoriteMutation(
        { key: "provider_id", id: providerId },
        options(() => dispatch(addWishListProvider(provider))),
      );
    }
  };

  return { isWishlisted, toggle };
};
