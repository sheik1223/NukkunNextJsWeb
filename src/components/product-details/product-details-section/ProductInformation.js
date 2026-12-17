import { alpha, Skeleton, Typography, useTheme } from "@mui/material";
import { Box, Stack } from "@mui/system";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { useGetCategories } from "api-manage/hooks/react-query/all-category/all-categorys";
import { useAddToWishlist } from "api-manage/hooks/react-query/wish-list/useAddWishList";
import useGetRestockRequests from "api-manage/hooks/react-query/restock/useGetRestockRequests";
import ProductHalalSvg from "components/cards/assets/ProductHalalSvg";
import ProductNonVegSvg from "components/cards/assets/ProductNonVegSvg";
import ProductOrganicSvg from "components/cards/assets/ProductOrganicSvg";
import ProductVegSvg from "components/cards/assets/ProductVegSvg";
import VerifiedStoreBadge from "components/cards/VerifiedStoreBadge";
import BadgeWithTooltip from "components/common/BadgeWithTooltip";
import CustomPageBreadCrumb from "components/common/CustomPageBreadCrumb";
import { getCartListModuleWise } from "helper-functions/getCartListModuleWise";
import { getCategoryUrlParam } from "helper-functions/getCategoryUrlParam";
import { getModuleId } from "helper-functions/getModuleId";
import { getGuestId } from "helper-functions/getToken";
import { handleProductRedirect } from "helper-functions/handleProductRedirect";
import {
  handleStoreRedirect
} from "helper-functions/handleStoreRedirect";
import { useRouter } from "next/router";
import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { setCampaignItemList } from "redux/slices/cart";
import { addWishList } from "redux/slices/wishList";
import "simplebar-react/dist/simplebar.min.css";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import {
  not_logged_in_message,
  out_of_limits,
  out_of_stock,
  product_update_to_cart_message,
  update_error_text,
} from "utils/toasterMessages";
import useAddCartItem from "../../../api-manage/hooks/react-query/add-cart/useAddCartItem";
import useCartItemUpdate from "../../../api-manage/hooks/react-query/add-cart/useCartItemUpdate";
import { usePharmacyStoreCartRedirect } from "../../../hooks/usePharmacyStoreCartRedirect";
import { usePharmacyStoreOptions } from "../../../hooks/usePharmacyStoreOptions";
import CustomModal from "../../modal";
import GetLocationAlert from "../../GetLocationAlert";
import CategoryInformation from "../CategoryInformation";
import InStockTag from "../InStockTag";
import AlternativeMedicine from "../pharmacy/AlternativeMedicine";
import PharmacyActionCard from "../pharmacy/PharmacyActionCard";
import PharmacyArrowLink, {
  PHARMACY_ARROW_LINK_GAP,
} from "../pharmacy/PharmacyArrowLink";
import PharmacySelection from "../pharmacy/PharmacySelection";
import { usePharmacyStoreSelection } from "../pharmacy/PharmacyStoreSelection";
import PharmacyShortDescription from "../pharmacy/PharmacyShortDescription";
import PrescriptionBadge from "../pharmacy/PrescriptionBadge";
import CartClearModal from "./CartClearModal";
import {
  getAvailableStock,
  handleInitialTotalPriceVarPriceQuantitySet,
  isAllVariationsOutOfStock,
  isItemInStock,
  isVariationAvailable,
} from "./helperFunction";
import IncrementDecrementManager from "./IncrementDecrementManager";
import PricePreviewWithStock from "./PricePreviewWithStock";
import ProductInformationBottomSection from "./ProductInformationBottomSection";
import { ACTION, initialState, reducer } from "./states";
import StickyCartBar from "./StickyCartBar";
import VariationsManager from "./VariationsManager";

export const getItemObject = (productData) => {
  return {
    guest_id: getGuestId(),
    model: productData?.available_date_starts ? "ItemCampaign" : "Item",
    add_on_ids: [],
    add_on_qtys: [],
    item_id: productData?.id,
    price: productData?.totalPrice,
    quantity: productData?.quantity,
    variation: productData?.selectedOption,
  };
};
const ProductInformation = ({
  productDetailsData,
  configData,
  productUpdate,
  handleModalClose,
  onViewDetails,
  modalmanage,
  imageSrcUrl,
  isSmall,
}) => {
  const theme = useTheme();
  const router = useRouter();
  const [wishListCount, setWishListCount] = useState(
    productDetailsData?.whislists_count
  );
  const currentLocation = JSON.parse(localStorage.getItem("currentLatLng"));
  const [clearCartModal, setClearCartModal] = React.useState(false);
  const [openLocationAlert, setOpenLocationAlert] = useState(false);

  const ensureLocation = () => {
    if (typeof window === "undefined") return true;
    const hasLocation = Boolean(localStorage.getItem("location"));
    if (!hasLocation) {
      setOpenLocationAlert(true);
      return false;
    }
    return true;
  };
  const { cartList: aliasCartList } = useSelector((state) => state.cart);
  //this aliasCartList has been added so that we can use cartList as per module wise.
  const cartList = useMemo(
    () => getCartListModuleWise(aliasCartList),
    [aliasCartList]
  );
  const dispatchRedux = useDispatch();
  const [state, dispatch] = useReducer(reducer, initialState);
  const { t } = useTranslation();
  const isPharmacyModule =
    state.modalData[0]?.module_type === "pharmacy" ||
    state.modalData[0]?.module?.module_type === "pharmacy";
  // Campaign items keep the generic card (it owns the "Order Now" flow).
  const isPharmacyItem =
    !state.modalData[0]?.isCampaignItem && isPharmacyModule;

  // Detail APIs return store id in different shapes — flat `store_id` or
  // nested `store.id`. Resolve once here and reuse everywhere this modal's
  // store id is needed (restock requests included) instead of re-deriving.
  const restockItemId = state.modalData[0]?.id;
  const restockStoreId =
    productDetailsData?.store_id ??
    productDetailsData?.store?.id ??
    state.modalData?.[0]?.store_id ??
    state.modalData?.[0]?.store?.id;
  const restockOutOfStock = isAllVariationsOutOfStock(state.modalData[0]);
  const { data: restockRequestsData, isLoading: restockRequestsLoading } =
    useGetRestockRequests(isPharmacyItem && restockOutOfStock);
  const restockRequestsList = Array.isArray(restockRequestsData?.content)
    ? restockRequestsData.content
    : Array.isArray(restockRequestsData)
    ? restockRequestsData
    : [];
  const restockAlreadyRequested = restockRequestsList.some(
    (request) =>
      String(request?.item_id) === String(restockItemId) &&
      String(request?.store_id) === String(restockStoreId)
  );
  const { data: categoriesResponse } = useGetCategories(
    undefined,
    undefined,
    undefined,
    { enabled: isPharmacyModule }
  );
  const categorySlugById = useMemo(() => {
    const slugs = {};
    (categoriesResponse?.data ?? []).forEach((category) => {
      slugs[category?.id] = category?.slug;
      (category?.childes ?? []).forEach((child) => {
        slugs[child?.id] = child?.slug;
      });
    });
    return slugs;
  }, [categoriesResponse]);
  const categoryNameById = useMemo(() => {
    const names = {};
    (categoriesResponse?.data ?? []).forEach((category) => {
      names[category?.id] = category?.name;
      (category?.childes ?? []).forEach((child) => {
        names[child?.id] = child?.name;
      });
    });
    return names;
  }, [categoriesResponse]);
  console.log({ cartList });

  const actionCardRef = useRef(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const target = actionCardRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [state.modalData.length]);

  const { showLowStockCount, minimumStockForWarning } = useMemo(() => {
    const store = productDetailsData?.store_details;
    return {
      showLowStockCount: Number(store?.show_low_stock_count) === 1,
      minimumStockForWarning: Number(store?.minimum_stock_for_warning) || 0,
    };
  }, [productDetailsData?.store_details]);

  const renderStockBadge = (product) => {
    if (!isVariationAvailable(product)) return null;
    const availableStock = getAvailableStock(product);
    if (availableStock <= 0) return null;
    const cartQuantity = product?.quantity || 0;
    const currentStock = Math.max(
      0,
      (availableStock > 1 ? availableStock - 1 : availableStock) -
        (cartQuantity - 1)
    );
    console.log({ currentStock, availableStock });

    const showWarning =
      showLowStockCount && minimumStockForWarning >= currentStock;
    return (
      <Stack direction="row" alignItems="center" spacing={1}>
        {showWarning ? <RemainingStock qty={currentStock} /> : <InStockTag />}
      </Stack>
    );
  };
  const { mutate, isLoading } = useAddCartItem();
  const { mutate: updateMutate, isLoading: updateIsLoading } =
    useCartItemUpdate();
  const { hasStoreInCart, redirectOnFirstAddToStore } =
    usePharmacyStoreCartRedirect();
  const pharmacyStoreOptions = usePharmacyStoreOptions(productDetailsData);
  const handleClearCartModalOpen = () => setClearCartModal(true);

  const handleClose = (value) => {
    if (value === "add-item") {
      const itemObject = getItemObject(state?.modalData[0]);
      mutate(
        { postData: itemObject, store_id: state?.modalData[0]?.store_id },
        {
          onSuccess: handleSuccess,
          onError: onErrorResponse,
        }
      );
    } else {
      setClearCartModal(false);
    }
  };

  useEffect(() => {
    handleInitialTotalPriceVarPriceQuantitySet(
      productDetailsData,
      dispatch,
      cartList,
      handleChoices,
      state.selectedOptions,
      state.modalData
    );
  }, [productDetailsData]);

  const handleChoices = (option, choice) => {
    if (cartList.length > 0) {
      // Scope the lookup to the current store so multi-store carts don't
      // cross-pollinate variation state between same-id products.
      const storeIdToMatch = state.modalData[0]?.store_id;
      const itemIsInCart = cartList.find(
        (item) =>
          item?.id === productDetailsData?.id &&
          JSON.stringify(item?.selectedOption?.[0]) ===
            JSON.stringify(option) &&
          (storeIdToMatch == null ||
            String(item?.store_id) === String(storeIdToMatch))
      );
      if (itemIsInCart) {
        dispatch({
          type: ACTION.setModalData,
          payload: {
            ...state.modalData[0],
            selectedOption: itemIsInCart?.selectedOption ?? [option],
            quantity: itemIsInCart?.quantity ?? 1,
            price: option?.price,
            totalPrice: itemIsInCart?.totalPrice ?? option?.price,
            cartItemId: itemIsInCart?.cartItemId,
          },
        });
      } else {
        dispatch({
          type: ACTION.setModalData,
          payload: {
            ...state.modalData[0],
            selectedOption: [option],
            quantity: 1,
            price: option.price,
            totalPrice: option.price,
          },
        });
      }
    } else {
      dispatch({
        type: ACTION.setModalData,
        payload: {
          ...state.modalData[0],
          selectedOption: [option],
          price: option?.price,
          totalPrice: option?.price,
          quantity: 1,
        },
      });
    }
  };
  const applyStoreSelection = (store) => {
    if (!store || isLoading || updateIsLoading) return;
    const variations = store?.variations?.length > 0 ? store.variations : [];
    const defaultOption = variations.length > 0 ? [variations[0]] : [];
    const unitPrice =
      variations.length > 0 ? Number(variations[0]?.price) : Number(store?.price);
    const cartMatch = cartList?.find(
      (item) =>
        String(item?.id) === String(productDetailsData?.id) &&
        String(item?.store_id) === String(store?.store_id) &&
        (defaultOption.length > 0
          ? JSON.stringify(item?.selectedOption?.[0]) ===
            JSON.stringify(defaultOption[0])
          : true)
    );
    dispatch({
      type: ACTION.setModalData,
      payload: {
        ...productDetailsData,
        ...state.modalData[0],
        store_id: store?.store_id,
        store_name: store?.store_name,
        price: Number(store?.price),
        discount: store?.discount,
        discount_type: store?.discount_type,
        stock: store?.stock,
        maximum_cart_quantity: store?.maximum_cart_quantity,
        variations,
        selectedOption: defaultOption,
        quantity: cartMatch?.quantity ?? 1,
        totalPrice: cartMatch?.totalPrice ?? unitPrice,
      },
    });
    storeSelectionCtx?.setSelectedStore?.(store);
  };

  const storeSelectionCtx = usePharmacyStoreSelection();
  const { selectedStore, setLocked } = storeSelectionCtx ?? {};

  useEffect(() => {
    if (selectedStore) applyStoreSelection(selectedStore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStore?.store_id]);

  useEffect(() => {
    if (!isPharmacyModule) return;
    if (state.modalData[0]?.store_id) return;
    if (!pharmacyStoreOptions.length) return;
    applyStoreSelection(pharmacyStoreOptions[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productDetailsData?.id, state.modalData[0]?.store_id, pharmacyStoreOptions]);

  useEffect(() => {
    if (!isPharmacyModule) return;
    const activeStoreId = state.modalData[0]?.store_id;
    if (!activeStoreId) return;
    const activeSelectedOption = state.modalData[0]?.selectedOption;
    const cartMatch = cartList?.find(
      (item) =>
        String(item?.id) === String(productDetailsData?.id) &&
        String(item?.store_id) === String(activeStoreId) &&
        (activeSelectedOption?.length > 0
          ? JSON.stringify(item?.selectedOption?.[0]) ===
            JSON.stringify(activeSelectedOption?.[0])
          : true)
    );
    if (!cartMatch) return;
    if (
      cartMatch.quantity === state.modalData[0]?.quantity &&
      cartMatch.totalPrice === state.modalData[0]?.totalPrice
    ) {
      return;
    }
    dispatch({
      type: ACTION.setModalData,
      payload: {
        ...state.modalData[0],
        quantity: cartMatch.quantity,
        totalPrice: cartMatch.totalPrice,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartList, state.modalData[0]?.store_id]);

  useEffect(() => {
    setLocked?.(isLoading || updateIsLoading);
  }, [isLoading, updateIsLoading, setLocked]);

  const decrementQuantity = () => {
    dispatch({ type: ACTION.decrementQuantity });
  };
  console.log("ddd", cartList);

  const incrementQuantity = () => {
    const modalItem = state.modalData[0];
    // Use variation-aware stock: if a variation is selected and has stock=0,
    // getAvailableStock returns 0 (variation stock), not the base product stock.
    const availableStock = getAvailableStock(modalItem);
    if (!isVariationAvailable(modalItem) || availableStock <= 0) {
      toast.error(t(out_of_stock), { id: "out-of-stock" });
      return;
    }
    if (availableStock > modalItem?.quantity) {
      if (productDetailsData?.maximum_cart_quantity) {
        if (productDetailsData?.maximum_cart_quantity > modalItem?.quantity) {
          dispatch({ type: ACTION.incrementQuantity });
        } else {
          toast.error(t(out_of_limits), { id: "out-of-limits" });
        }
      } else {
        dispatch({ type: ACTION.incrementQuantity });
      }
    } else {
      toast.error(t(out_of_stock), { id: "out-of-stock" });
    }
  };
  const handleSuccess = () => {
    //alert("Item added to cart");
    // dispatchRedux(setCartSidebarOpen(true));
    toast.success(t("Item added to cart"));
    handleModalClose?.();
    setClearCartModal(false);
  };
  const handleAddToCartOnDispatch = () => {
    const itemObject = getItemObject(state?.modalData[0]);
    const storeId =
      state?.modalData[0]?.store_id ?? productDetailsData?.store_id;
    const wasStoreAlreadyInCart = hasStoreInCart(storeId);
    mutate(
      {
        postData: itemObject,
        store_id: storeId,
      },
      {
        onSuccess: () => {
          handleSuccess();
          if (isPharmacyModule) {
            redirectOnFirstAddToStore(storeId, wasStoreAlreadyInCart);
          }
        },
        onError: onErrorResponse,
      }
    );
  };

  const addToCard = () => {
    //handleAddToCartOnDispatch();
    if (!ensureLocation()) return;
    if (cartList?.length > 0) {
      // Multi-store carts allowed — always proceed with add.
      const isStoreExist = true;
      if (isStoreExist) {
        handleAddToCartOnDispatch();
      } else {
        if (cartList.length !== 0) {
          handleClearCartModalOpen();
        }
      }
    } else {
      handleAddToCartOnDispatch();
    }
  };

  const updateCartSuccessHandler = () => {
    toast.success(t(product_update_to_cart_message));
    handleModalClose?.();
  };

  const handleUpdateToCart = (cartItem) => {
    if (!ensureLocation()) return;
    if (
      JSON.stringify(productDetailsData) === JSON.stringify(state.modalData[0])
    ) {
      toast(t(update_error_text), {
        icon: "⚠️",
      });
    } else {
      // Detail APIs return store id in different shapes — flat `store_id`,
      // nested `store.id`, or only present on the cart-list snapshot. Resolve
      // through every candidate so the update call never goes out without one.
      const resolvedStoreId =
        productDetailsData?.store_id ??
        productDetailsData?.store?.id ??
        state.modalData?.[0]?.store_id ??
        state.modalData?.[0]?.store?.id;
      const itemIsInCart = cartList.find(
        (item) =>
          item?.id === productDetailsData?.id &&
          JSON.stringify(item?.selectedOption?.[0]) ===
            JSON.stringify(state.modalData[0]?.selectedOption?.[0]) &&
          (resolvedStoreId == null ||
            String(item?.store_id) === String(resolvedStoreId))
      );
      // Only a quantity change is worth an update call; the same quantity as
      // the cart already holds would just resend what is saved.
      if (
        itemIsInCart &&
        Number(itemIsInCart.quantity) === Number(state.modalData[0]?.quantity)
      ) {
        toast(t(update_error_text), { icon: "⚠️", id: "cart-no-change" });
        return;
      }
      const cartItemObject = {
        cart_id: itemIsInCart?.cartItemId,
        guest_id: getGuestId(),
        model: state.modalData[0]?.available_date_starts
          ? "ItemCampaign"
          : "Item",
        add_on_ids: [],
        add_on_qtys: [],
        item_id: state.modalData[0]?.id,
        price: state.modalData[0]?.totalPrice,
        quantity: state.modalData[0]?.quantity,
        variation: state.modalData[0]?.selectedOption,
        store_id:
          resolvedStoreId ?? itemIsInCart?.store_id ?? itemIsInCart?.store?.id,
      };
      updateMutate(cartItemObject, {
        onSuccess: updateCartSuccessHandler,
        onError: onErrorResponse,
      });
      if (productUpdate) {
        handleModalClose?.();
      }
    }
  };

  let token = undefined;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
  }

  const { mutate: addFavoriteMutation } = useAddToWishlist();
  const addToFavorite = () => {
    if (token) {
      addFavoriteMutation(productDetailsData?.id, {
        onSuccess: (response) => {
          if (response) {
            dispatchRedux(addWishList(productDetailsData));
            toast.success(response?.message);
            setWishListCount(wishListCount + 1);
          }
        },
        onError: (error) => {
          toast.error(error.response.data.message);
        },
      });
    } else toast.error(t(not_logged_in_message));
  };
  console.log({ state });

  const isInModal = modalmanage === "true" || modalmanage === true;

  const showUnitBelowPrice = isPharmacyModule && !isInModal;
  const isPharmacyModal = isPharmacyModule && isInModal;

  const variationsManager = state.modalData[0]?.variations?.length > 0 && (
    <VariationsManager
      productDetailsData={state.modalData[0]}
      handleChoices={handleChoices}
      isPharmacy={isPharmacyModule}
    />
  );

  const unitRow = state.modalData[0]?.unit_type && (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
      <Typography
        sx={{
          fontSize: { xs: "13px", md: "16px" },
          color: theme.palette.text.secondary,
        }}
      >
        {t("Unit")} :
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: "13px", md: "16px" },
          fontWeight: 400,
          color: theme.palette.text.primary,
        }}
      >
        {state.modalData[0]?.unit_type}
      </Typography>
    </Stack>
  );

  const handleViewDetails = () => {
    handleModalClose?.();
    onViewDetails?.();
    handleProductRedirect(
      productDetailsData,
      router,
      state.modalData[0]?.isCampaignItem ? "campaign" : undefined
    );
  };

  const handleCampaignBuyNow = () => {
    dispatchRedux(setCampaignItemList(state.modalData[0]));
    router.push("/checkout?page=campaign", undefined, { shallow: true });
    handleModalClose?.();
  };

  const topInformation = () => {
    return (
      <CustomStackFullWidth
        spacing={1}
        padding={{
          xs: isInModal ? "0px" : "0px 8px 0px 8px",
          sm: "10px 20px 10px 20px",
          md: "0px",
        }}
      >
        {/* Store name row — verified badge / logo + name */}
        {(state.modalData[0]?.store_name || productDetailsData?.store_name) &&
          !isPharmacyModule &&
          router?.pathname !== "/store/[id]" &&
          router?.pathname !== "/product/[id]" &&
          (() => {
            const storeData = state.modalData[0]?.store_details || {
              id: productDetailsData?.store_id,
              slug: productDetailsData?.store_slug,
            };
            const canRedirect = !!(storeData?.slug || storeData?.id);
            return (
              <Stack
                direction="row"
                alignItems="center"
                gap="4px"
                sx={{ overflow: "hidden", minWidth: 0 }}
              >
                {state.modalData[0]?.store_details?.verified_seller ??
                state.modalData[0]?.verified_seller ??
                productDetailsData?.store_details?.verified_seller ??
                productDetailsData?.verified_seller ? (
                  <VerifiedStoreBadge verified fontSize="14px" />
                ) : state.modalData[0]?.store_details?.logo_full_url ? (
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      overflow: "hidden",
                      flexShrink: 0,
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    <img
                      src={state.modalData[0]?.store_details?.logo_full_url}
                      alt={state.modalData[0]?.store_name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  </Box>
                ) : null}
                <Typography
                  onClick={
                    canRedirect
                      ? (e) => {
                          e.stopPropagation();
                          handleStoreRedirect(storeData, router);
                        }
                      : undefined
                  }
                  sx={{
                    fontSize: "12px",
                    color: "neutral.500",
                    lineHeight: 1.3,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    minWidth: 0,
                    cursor: canRedirect ? "pointer" : "default",
                    "&:hover": canRedirect
                      ? { color: "neutral.400" }
                      : undefined,
                    transition: "color 0.15s ease",
                  }}
                >
                  {state.modalData[0]?.store_name ||
                    productDetailsData?.store_name}
                </Typography>
              </Stack>
            );
          })()}
        {(state.modalData[0]?.module_type === "pharmacy" ||
          state.modalData[0]?.module?.module_type === "pharmacy") &&
          (() => {
            const queryModule =
              router?.query?.module || router?.query?.module_id;
            const moduleValue = Array.isArray(queryModule)
              ? queryModule[0]
              : queryModule || getModuleId();
            const categoryItems = [...(state.modalData[0]?.category_ids || [])]
              .map((c) => ({ ...c, name: c?.name ?? categoryNameById[c?.id] }))
              .filter((c) => c?.name)
              .sort((a, b) => Number(a?.position) - Number(b?.position))
              .map((c) => {
                const param = getCategoryUrlParam(
                  c?.slug ?? categorySlugById[c?.id],
                  c?.id
                );
                return {
                  key: `category-${c.id}`,
                  label: c.name,
                  ...(param
                    ? {
                        onRedirect: `/home/category/${param}?id=${c.id}${
                          moduleValue ? `&module=${moduleValue}` : ""
                        }`,
                      }
                    : {}),
                };
              });
            if (categoryItems.length === 0) return null;
            return (
              <Box
                sx={{
                  position: "relative",
                  zIndex: 6,
                  maxWidth: "100%",
                  overflow: "hidden",
                  "&&": { mb: { xs: "-2px", sm: "-4px" } },
                }}
              >
                <CustomPageBreadCrumb
                  items={categoryItems}
                  fontSize="16px"
                  mobileFontSize="14px"
                  fontWeight={400}
                  lineHeight={1.2}
                  gap={0}
                  underline={false}
                  linkLast
                />
              </Box>
            );
          })()}
        {state.modalData[0]?.name ? (
          <CustomStackFullWidth
            direction="row"
            alignItems="flex-start"
            spacing={{ xs: 1, sm: 1.5 }}
            sx={{
              position: "sticky",
              top: -14,
              zIndex: 5,
              backgroundColor: theme.palette.background.paper,
              py: { xs: 0.75, sm: 1 },
              ...(isPharmacyModule && {
                "&&": { mb: { xs: "-8px", sm: "-10px" } },
              }),
            }}
          >
            <Typography
              data-product-name=""
              sx={{
                flex: 1,
                minWidth: 0,
                fontWeight: 700,
                color: "neutral.1050",
                ...(state.modalData[0]?.module_type === "pharmacy" ||
                state.modalData[0]?.module?.module_type === "pharmacy"
                  ? {
                      fontSize: { xs: "18px", md: "24px" },
                      lineHeight: 1.1,
                      letterSpacing: "-0.05em",
                    }
                  : {
                      fontSize: { xs: "18px", sm: "22px", md: "24px" },
                      lineHeight: { xs: 1.25, md: 1.1 },
                      letterSpacing: { md: "-1.2px" },
                    }),
              }}
              component="h1"
            >
              {state.modalData[0]?.name}
            </Typography>
            {renderStockBadge(state.modalData[0])}
          </CustomStackFullWidth>
        ) : (
          <Skeleton width={100} variant="text" />
        )}
        {(state.modalData[0]?.module_type === "pharmacy" ||
          state.modalData[0]?.module?.module_type === "pharmacy") && (
          <PharmacyShortDescription
            description={state.modalData[0]?.short_description}
          />
        )}
        {(state.modalData[0]?.module_type === "pharmacy" ||
          state.modalData[0]?.module?.module_type === "pharmacy") &&
          state.modalData[0]?.generic_name?.[0] && (
            <Typography
              fontSize={{ xs: "12px", sm: "12px" }}
              fontWeight="400"
              color="customColor.textGray"
              component="h2"
            >
              {state.modalData[0]?.generic_name?.[0]}
            </Typography>
          )}

        {!isPharmacyModal &&
          !state.modalData[0]?.isCampaignItem &&
          Number(state.modalData[0]?.avg_rating) > 0 &&
          Number(state.modalData[0]?.rating_count) > 0 && (
            <Stack direction="row" alignItems="center" gap="4px">
              <i
                className="fi fi-sr-star"
                style={{
                  color:
                    theme.palette.customColor?.starAmber ??
                    theme.palette.warning.main,
                  fontSize: "13px",
                  display: "flex",
                  lineHeight: 1,
                }}
              />
              <Typography
                sx={{
                  fontSize: { xs: "13px", md: "16px" },
                  fontWeight: 600,
                  color: "neutral.1050",
                  lineHeight: 1.3,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {Number(state.modalData[0]?.avg_rating).toFixed(1)}
              </Typography>
              <Typography
                onClick={() =>
                  document
                    .getElementById("product-reviews-section")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                sx={{
                  fontSize: { xs: "12px", md: "16px" },
                  color: "neutral.500",
                  lineHeight: 1.2,
                  letterSpacing: "-0.36px",
                  textDecoration: "underline",
                  cursor: "pointer",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                ({state.modalData[0]?.rating_count} {t("Reviews")})
              </Typography>
            </Stack>
          )}

        {!showUnitBelowPrice && unitRow}

        {/* Brand tag — shown right after Unit; click navigates to the
            brand's search results, same route the home page brand grid uses. */}
        {(state.modalData[0]?.brand_id || state.modalData[0]?.brand?.id) &&
          (state.modalData[0]?.brand_name ||
            state.modalData[0]?.brand?.name) && (
            <Stack
              direction="row"
              alignItems="center"
              gap={0.75}
              sx={{ mt: 0.5 }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "13px", md: "14px" },
                  color: theme.palette.text.secondary,
                }}
              >
                {t("Brand")} :
              </Typography>
              <Box
                component="span"
                onClick={() => {
                  const brandId =
                    state.modalData[0]?.brand_id ||
                    state.modalData[0]?.brand?.id;
                  const moduleParam =
                    typeof router.query.module === "string"
                      ? router.query.module
                      : undefined;
                  router.push(
                    `/search?brand_id=${brandId}&data_type=brand${
                      moduleParam ? `&module=${moduleParam}` : ""
                    }`
                  );
                }}
                sx={{
                  fontSize: { xs: "12px", md: "13px" },
                  fontWeight: 600,
                  px: 1,
                  py: "2px",
                  borderRadius: "999px",
                  color: theme.palette.primary.main,
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                }}
              >
                {state.modalData[0]?.brand_name ||
                  state.modalData[0]?.brand?.name}
              </Box>
            </Stack>
          )}

        {!isPharmacyModal && (
          <PricePreviewWithStock
            state={state}
            theme={theme}
            productDetailsData={productDetailsData}
            hideUnit={showUnitBelowPrice}
          />
        )}
        {showUnitBelowPrice && unitRow}

        {isPharmacyModule &&
          Number(state.modalData[0]?.is_prescription_required) === 1 && (
            <Box sx={{ display: "flex", pt: "4px" }}>
              <PrescriptionBadge />
            </Box>
          )}

        {isPharmacyModule &&
          (isInModal ? (
            <>
              {!state.modalData[0]?.isCampaignItem && (
                <PharmacyArrowLink
                  label={t("View Details")}
                  onClick={handleViewDetails}
                />
              )}
              <Stack
                gap="20px"
                sx={{ "&&": { mt: PHARMACY_ARROW_LINK_GAP } }}
              >
                {variationsManager}
                <PharmacySelection
                  variant="outlined"
                  pharmacies={pharmacyStoreOptions}
                  onSelect={applyStoreSelection}
                  disabled={isLoading || updateIsLoading}
                  initialSelectedId={state.modalData[0]?.store_id}
                />
              </Stack>
            </>
          ) : (
            <AlternativeMedicine medicines={productDetailsData?.alternatives} />
          ))}

        {/* Halal + veg/non-veg + organic badges — right after price.
            Discount + free delivery moved onto the image (see ProductImageView),
            matching the Figma layout. */}
        {(() => {
          const item = state.modalData[0];
          const showHalal = !!item?.halal_tag_status && !!item?.is_halal;
          const showOrganic = !!item?.organic;
          const showVeg =
            (item?.module_type === "food" ||
              item?.module?.module_type === "food") &&
            !!configData?.toggle_veg_non_veg;
          if (!showHalal && !showOrganic && !showVeg) return null;
          return (
            <Stack
              direction="row"
              alignItems="center"
              gap="4px"
              flexWrap="wrap"
            >
              {showOrganic && (
                <BadgeWithTooltip title={t("Organic")}>
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: "background.paper",
                      border: `1px solid ${theme.palette.divider}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      padding: "3px",
                    }}
                  >
                    <ProductOrganicSvg
                      color={theme.palette.customColor?.vegIcon}
                    />
                  </Box>
                </BadgeWithTooltip>
              )}
              {showHalal && (
                <BadgeWithTooltip title={t("This product is Halal")}>
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: "background.paper",
                      border: `1px solid ${theme.palette.divider}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      padding: "3px",
                    }}
                  >
                    <ProductHalalSvg />
                  </Box>
                </BadgeWithTooltip>
              )}
              {showVeg && (
                <BadgeWithTooltip title={item?.veg ? t("Veg") : t("Non Veg")}>
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: "background.paper",
                      border: `1px solid ${theme.palette.divider}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      padding: "3px",
                    }}
                  >
                    {item?.veg ? (
                      <ProductVegSvg
                        color={theme.palette.customColor?.vegIcon}
                      />
                    ) : (
                      <ProductNonVegSvg />
                    )}
                  </Box>
                </BadgeWithTooltip>
              )}
            </Stack>
          );
        })()}

        {modalmanage === "true" &&
        !isPharmacyModule &&
        state?.modalData?.[0]?.description ? (
          <Typography
            sx={{
              fontSize: { xs: "13px", md: "14px" },
              color: theme.palette.neutral[400],
              lineHeight: 1.5,
              whiteSpace: "pre-line",
            }}
          >
            {state.modalData[0].description}
          </Typography>
        ) : null}

        {state?.modalData[0]?.nutritions_name?.length > 0 && (
          <>
            <Typography fontSize="14px" fontWeight="500" mt="5px">
              {t("Nutrition Details")}
            </Typography>

            <Stack direction="row" spacing={0.5}>
              {state?.modalData[0]?.nutritions_name?.map((item, index) => (
                <Typography
                  fontSize="12px"
                  key={index}
                  color={theme.palette.neutral[400]}
                >
                  {item}
                  {index !== state?.modalData[0]?.nutritions_name.length - 1
                    ? ","
                    : "."}
                </Typography>
              ))}
            </Stack>
          </>
        )}
        {state?.modalData[0]?.allergies_name?.length > 0 && (
          <>
            <Typography fontSize="14px" fontWeight="500" mt="5px">
              {t("Allergic Ingredients")}
            </Typography>

            <Stack direction="row" spacing={0.5}>
              {state?.modalData[0]?.allergies_name?.map((item, index) => (
                <Typography
                  fontSize="12px"
                  key={index}
                  color={theme.palette.neutral[400]}
                >
                  {item}
                  {index !== state?.modalData[0]?.allergies_name.length - 1
                    ? ","
                    : "."}
                </Typography>
              ))}
            </Stack>
          </>
        )}
      </CustomStackFullWidth>
    );
  };

  return (
    <>
      {state.modalData.length > 0 && (
        <CustomStackFullWidth spacing={2.5}>
          {topInformation()}

          {!isPharmacyModal && variationsManager}

          {modalmanage !== "true" && isPharmacyItem && (
            <PharmacyActionCard
              ref={actionCardRef}
              modalData={state.modalData[0]}
              selectedOptions={state?.selectedOptions}
              cartItemQuantity={state?.modalData[0]?.quantity}
              addToCartMutate={mutate}
              {...{
                decrementQuantity,
                incrementQuantity,
                addToCard,
                handleUpdateToCart,
                dispatchRedux,
                addToFavorite,
                wishListCount,
                setWishListCount,
                t,
                handleModalClose,
                isLoading,
                updateIsLoading,
                restockItemId,
                restockStoreId,
                restockAlreadyRequested,
                restockLoading: restockRequestsLoading,
              }}
            />
          )}

          {modalmanage !== "true" && !isPharmacyItem && (
            <Box
              ref={actionCardRef}
              sx={{
                display: { xs: "none", md: "block" },
                p: { xs: 2, md: 2.5 },
                borderRadius: "12px",
                border: "1px solid",
                borderColor: "customColor.tagBg",
                backgroundColor: (theme) => theme.palette.background.paper,
              }}
            >
              <IncrementDecrementManager
                decrementQuantity={decrementQuantity}
                incrementQuantity={incrementQuantity}
                modalData={state?.modalData[0]}
                productUpdate={productUpdate}
              />
              <Box sx={{ mt: 2 }}>
                <ProductInformationBottomSection
                  addToCard={addToCard}
                  handleUpdateToCart={handleUpdateToCart}
                  productDetailsData={state.modalData[0]}
                  selectedOptions={state?.selectedOptions}
                  dispatchRedux={dispatchRedux}
                  addToFavorite={addToFavorite}
                  wishListCount={wishListCount}
                  setWishListCount={setWishListCount}
                  cartItemQuantity={state?.modalData[0]?.quantity}
                  t={t}
                  handleModalClose={handleModalClose}
                  isLoading={isLoading}
                  addToCartMutate={mutate}
                  updateIsLoading={updateIsLoading}
                />
              </Box>
            </Box>
          )}

          {isSmall && (!isPharmacyModal || state?.modalData?.[0]?.tags?.length > 0) && (
            <CustomStackFullWidth>
              <CategoryInformation
                tags={state?.modalData?.[0]?.tags}
                categories={
                  isPharmacyModal ? undefined : state?.modalData?.[0]?.category_ids
                }
              />
            </CustomStackFullWidth>
          )}

          <CustomModal openModal={clearCartModal} handleClose={handleClose}>
            <CartClearModal
              handleClose={handleClose}
              dispatchRedux={dispatchRedux}
            />
          </CustomModal>

          <CustomModal
            openModal={openLocationAlert}
            handleClose={() => setOpenLocationAlert(false)}
          >
            <GetLocationAlert setOpenAlert={setOpenLocationAlert} />
          </CustomModal>

          <StickyCartBar
            visible={showStickyBar}
            modalData={state.modalData[0]}
            decrementQuantity={decrementQuantity}
            incrementQuantity={incrementQuantity}
            addToCard={addToCard}
            handleUpdateToCart={handleUpdateToCart}
            isLoading={isLoading}
            updateIsLoading={updateIsLoading}
            modalmanage={modalmanage}
            isPharmacy={isPharmacyItem}
            onCampaignBuyNow={handleCampaignBuyNow}
            restockItemId={restockItemId}
            restockStoreId={restockStoreId}
            restockAlreadyRequested={restockAlreadyRequested}
            restockLoading={restockRequestsLoading}
          />
        </CustomStackFullWidth>
      )}
    </>
  );
};

const RemainingStock = ({ qty = 0 }) => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        padding: "3px 10px",
        height: "24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        whiteSpace: "nowrap",
        backgroundColor: (theme) => alpha(theme.palette.info.blue, 0.1),
        color: (theme) => alpha(theme.palette.info.blue, 1),
        fontSize: "12px",
        borderRadius: "5px",
        fontWeight: "400",
        textAlign: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: "140px",
      }}
    >
      {t("Only")} {qty} {t("Products Left")}
    </Box>
  );
};

export default ProductInformation;
