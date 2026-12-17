import { Box, Grid, IconButton, Typography, useTheme } from "@mui/material";
import useGetStoreDetails from "api-manage/hooks/react-query/store/useGetStoreDetails";
import { useAddToWishlist } from "api-manage/hooks/react-query/wish-list/useAddWishList";
import { useWishListDelete } from "api-manage/hooks/react-query/wish-list/useWishListDelete";
import CustomPageBreadCrumb from "components/common/CustomPageBreadCrumb";
import { t } from "i18next";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useWishListGet } from "api-manage/hooks/react-query/wish-list/useWishListGet";
import { useDispatch, useSelector } from "react-redux";
import { addWishList, removeWishListItem, setWishList } from "redux/slices/wishList";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import { not_logged_in_message } from "utils/toasterMessages";
import SinglePoster from "../home/module-wise-components/ecommerce/SinglePoster";
import FeaturedStores from "../home/module-wise-components/pharmacy/featured-stores";
import DetailsAndReviews from "./details-and-reviews/DetailsAndReviews";
import { PharmacyActionSlotProvider } from "./pharmacy/PharmacyActionSlot";
import PharmacySelection from "./pharmacy/PharmacySelection";
import { PharmacyStoreSelectionProvider } from "./pharmacy/PharmacyStoreSelection";
import PharmacySpecifications from "./pharmacy/PharmacySpecifications";
import { mapStoreToPharmacy } from "./pharmacy/storePharmacyModel";
import ProductDetailsSection from "./product-details-section/ProductDetailsSection";
import ProductReviewsSection from "./ProductReviewsSection";
import ProductsMoreFromTheStore from "./ProductsMoreFromTheStore";
import StoreDetails from "./StoreDetails";
import { usePusherChannel } from "contexts/pusher-context";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import PushNotificationLayout from "../PushNotificationLayout";
import { useGetItemDetails } from "api-manage/hooks/react-query/product-details/useGetItemDetails";

const ProductDetails = ({ productDetailsData: productDetailsDataProp, configData }) => {
  console.log("productDetailsData", productDetailsDataProp);
  const theme = useTheme();
  const storeImageBaseUrl = configData?.base_urls?.store_image_url;
  const reduxDispatch = useDispatch();
  const router = useRouter();
  const wishLists = useSelector((state) => state?.wishList?.wishLists);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const { data: wishlistData } = useWishListGet({}, !!token);
  const [showProductNameInBar, setShowProductNameInBar] = useState(false);

  const campaignParam =
    router.query.campaign === "1" ? "1" : undefined;
  const { data: liveProductDetailsData, refetch: refetchProductDetails } =
    useGetItemDetails(
      { id: productDetailsDataProp?.id, campaign: campaignParam },
      undefined,
      true,
      { initialData: productDetailsDataProp },
    );
  const productDetailsData = liveProductDetailsData ?? productDetailsDataProp;

  const { channel } = usePusherChannel();
  const isRefetchingRef = useRef(false);
  useEffect(() => {
    if (!channel) return;
    if (router.pathname !== "/product/[id]") return;

    const handleNotification = (raw) => {
      const data = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (
        data?.type === "pharmacy_restock" &&
        getCurrentModuleType() === ModuleTypes.PHARMACY &&
        !isRefetchingRef.current
      ) {
        isRefetchingRef.current = true;
        refetchProductDetails().finally(() => {
          isRefetchingRef.current = false;
        });
      }
    };

    channel.bind("notification", handleNotification);
    return () => channel.unbind("notification", handleNotification);
  }, [channel, router, refetchProductDetails]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (typeof document === "undefined") return;

    let observer;
    const attach = () => {
      const node = document.querySelector("[data-product-name]");
      if (!node) return false;
      observer = new IntersectionObserver(
        ([entry]) => {
          setShowProductNameInBar(!entry.isIntersecting);
        },
        { threshold: 0, rootMargin: "-52px 0px 0px 0px" },
      );
      observer.observe(node);
      return true;
    };

    if (attach()) return () => observer?.disconnect();

    const mo = new MutationObserver(() => {
      if (attach()) mo.disconnect();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      observer?.disconnect();
    };
  }, [productDetailsData?.id]);
  useEffect(() => {
    if (wishlistData) {
      reduxDispatch(setWishList(wishlistData));
    }
  }, [wishlistData]);

  useEffect(() => {
    if (productDetailsData?.id && wishLists?.item) {
      const found = wishLists.item.some(
        (item) => item.id === productDetailsData.id,
      );
      setIsWishlisted(found);
    }
  }, [productDetailsData?.id, wishLists?.item]);

  const { mutate: addFavoriteMutation } = useAddToWishlist();
  const { mutate } = useWishListDelete();
  const wishlistPending = useRef(false);
  const { data: storeData, refetch } = useGetStoreDetails(
    productDetailsData?.store_id,
  );
  useEffect(() => {
    if (productDetailsData?.store_id) {
      refetch();
    }
  }, []);
  const addToWishlistHandler = (e) => {
    e.stopPropagation();
    if (wishlistPending.current) return;
    let token = undefined;
    if (typeof window !== "undefined") {
      token = localStorage.getItem("token");
    }
    if (token) {
      wishlistPending.current = true;
      addFavoriteMutation(productDetailsData?.id, {
        onSuccess: (response) => {
          if (response) {
            reduxDispatch(addWishList(productDetailsData));
            setIsWishlisted(true);
            toast.success(response?.message);
          }
        },
        onError: (error) => {
          toast.error(error.response.data.message);
        },
        onSettled: () => {
          wishlistPending.current = false;
        },
      });
    } else toast.error(t(not_logged_in_message));
  };
  const removeFromWishlistHandler = (e) => {
    e.stopPropagation();
    if (wishlistPending.current) return;
    const onSuccessHandlerForDelete = (res) => {
      reduxDispatch(removeWishListItem(productDetailsData?.id));
      setIsWishlisted(false);
      toast.success(res.message, {
        id: "wishlist",
      });
    };
    wishlistPending.current = true;
    mutate(productDetailsData?.id, {
      onSuccess: onSuccessHandlerForDelete,
      onError: (error) => {
        toast.error(error.response.data.message);
      },
      onSettled: () => {
        wishlistPending.current = false;
      },
    });
  };

  const moduleParam =
    typeof router.query.module === "string" ? router.query.module : undefined;
  const homeHref = moduleParam ? `/home?module=${moduleParam}` : "/home";
  const storeName = productDetailsData?.store_details?.name ?? storeData?.name;
  const storeId = productDetailsData?.store_id;
  const isValidStoreId =
    typeof storeId === "string" || typeof storeId === "number";
  const storeHref = !isValidStoreId
    ? undefined
    : moduleParam
    ? `/store/${storeId}?module=${moduleParam}`
    : `/store/${storeId}`;

  const isPharmacy =
    productDetailsData?.module_type === "pharmacy" ||
    productDetailsData?.module?.module_type === "pharmacy";

  const pharmacyStores = isPharmacy
    ? (productDetailsData?.stores ?? []).map(mapStoreToPharmacy)
    : [];

  const defaultPharmacyStoreId = pharmacyStores[0]?.id;

  const pharmacySpecifications = isPharmacy
    ? [
        { label: "Strength", value: productDetailsData?.strength },
        { label: "Suitable For", value: productDetailsData?.suitable_for },
        { label: "Medicine Form", value: productDetailsData?.medicine_form },
        {
          label: "Generic Name",
          value: productDetailsData?.generic_name?.join(", "),
        },
        { label: "Manufacturer", value: productDetailsData?.manufacturer },
        {
          label: "Unit",
          value: productDetailsData?.unit_value
            ? `${productDetailsData.unit_value} ${
                productDetailsData?.unit_type ?? ""
              }`.trim()
            : productDetailsData?.unit_type,
        },
      ]
    : [];

  // Pharmacy shows `short_description` under the title (ProductInformation) and
  // the long text here. TEMP: falls back to `description` until the API returns
  // `long_description`. Other modules keep showing `description` as before.
  const detailsDescription = isPharmacy
    ? productDetailsData?.long_description ?? productDetailsData?.description
    : productDetailsData?.description;

  const breadcrumbItems = [
    {
      key: "home",
      label: t("Home"),
      icon: (
        <Box
          component="i"
          className="fi fi-rr-home"
          sx={{ fontSize: { xs: 12, md: 14 }, display: "flex", lineHeight: 1 }}
        />
      ),
      onRedirect: homeHref,
    },
    ...(storeName
      ? [
          {
            key: "store",
            label: storeName,
            ...(storeHref ? { onRedirect: storeHref } : {}),
          },
        ]
      : []),
    {
      key: "product",
      label: productDetailsData?.name,
    },
  ];

  return (
    <PushNotificationLayout pathName="product" refetch={refetchProductDetails}>
    <CustomStackFullWidth
      paddingTop={{ xs: 0, md: "24px" }}
      //paddingBottom="2.5rem"
      //sx={{ minHeight: "100vh" }}
    >
      {/* Mobile-only fixed top bar with back arrow + dynamic title */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          alignItems: "center",
          gap: 1,
          height: 52,
          px: 1.5,
          backgroundColor: theme.palette.background.paper,
          borderBottom: `1px solid ${theme.palette.divider}`,
          borderBottomLeftRadius: "15px",
          borderBottomRightRadius: "15px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
        }}
      >
        <IconButton
          onClick={() => router.back()}
          size="small"
          aria-label={t("Back")}
          sx={{ color: theme.palette.text.primary }}
        >
          <i
            className="fi fi-rr-arrow-small-left"
            style={{ fontSize: "18px", display: "flex", lineHeight: 1 }}
          />
        </IconButton>
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: "16px",
            color: theme.palette.text.primary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            flex: 1,
            minWidth: 0,
          }}
        >
          {showProductNameInBar ? productDetailsData?.name : t("Item Details")}
        </Typography>
        {showProductNameInBar && (
          <IconButton
            onClick={
              isWishlisted ? removeFromWishlistHandler : addToWishlistHandler
            }
            size="small"
            aria-label={t(
              isWishlisted ? "Remove from wishlist" : "Add to wishlist",
            )}
            sx={{
              color: isWishlisted
                ? theme.palette.error.main
                : theme.palette.text.primary,
            }}
          >
            <i
              className={isWishlisted ? "fi fi-sr-heart" : "fi fi-rr-heart"}
              style={{ fontSize: "18px", display: "flex", lineHeight: 1 }}
            />
          </IconButton>
        )}
      </Box>

      {/* Spacer so content isn't hidden under the fixed bar on mobile */}
      <Box sx={{ display: { xs: "block", md: "none" }, height: 52 }} />

      <CustomStackFullWidth
        sx={{
          mt: { xs: "16px", md: 0 },
          mb: "12px",
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          "& nav": {
            flexWrap: "nowrap",
            minWidth: "max-content",
          },
          "& nav span": {
            fontSize: { xs: "13px", md: "16px" },
          },
        }}
      >
        <CustomPageBreadCrumb items={breadcrumbItems} />
      </CustomStackFullWidth>
      <PharmacyActionSlotProvider enabled={isPharmacy}>
      <PharmacyStoreSelectionProvider>
        <Grid
          container
          rowSpacing={isPharmacy ? { xs: 2, md: 4 } : 4}
          columnSpacing={{ xs: 2, md: 4 }}
        >
          <Grid item xs={12} md={8}>
            <CustomStackFullWidth spacing={{ xs: 2, md: 3 }}>
              <Box>
                <ProductDetailsSection
                  productDetailsData={productDetailsData}
                  configData={configData}
                  addToWishlistHandler={addToWishlistHandler}
                  removeFromWishlistHandler={removeFromWishlistHandler}
                  isWishlisted={isWishlisted}
                />
              </Box>
              {isPharmacy && (
                <PharmacySpecifications specifications={pharmacySpecifications} />
              )}
              <DetailsAndReviews
                configData={configData}
                description={detailsDescription}
                title={isPharmacy ? "Description" : undefined}
                reviews={productDetailsData?.reviews}
                productId={productDetailsData?.id}
                storename={productDetailsData?.store_details?.name}
              />
              <ProductReviewsSection
                productId={productDetailsData?.id}
                storename={productDetailsData?.store_details?.name}
              />
              {!isPharmacy && (
                <CustomStackFullWidth>
                  <FeaturedStores
                    slide="3"
                    title="Popular Store"
                    configData={configData}
                  />
                </CustomStackFullWidth>
              )}
            </CustomStackFullWidth>
          </Grid>
          <Grid item xs={12} md={4}>
            <CustomStackFullWidth spacing={3}>
              {isPharmacy ? (
                <PharmacySelection
                  pharmacies={pharmacyStores}
                  initialSelectedId={defaultPharmacyStoreId}
                />
              ) : (
                <StoreDetails
                  storeDetails={productDetailsData?.store_details ?? storeData}
                  storeImageBaseUrl={storeImageBaseUrl}
                />
              )}
              {!isPharmacy && (
                <ProductsMoreFromTheStore productDetails={productDetailsData} />
              )}
            </CustomStackFullWidth>
          </Grid>
        </Grid>
      </PharmacyStoreSelectionProvider>
      </PharmacyActionSlotProvider>

      {/* Pharmacy: full-width row under both columns (not inside the 8-col left column) */}
      {isPharmacy && (
        <Box
          sx={{
            // Same 24px above the title as between the title and the cards
            // (slider gap 16px + its 8px top padding).
            "& > *:not(:empty)": { mt: "24px" },
          }}
        >
          <FeaturedStores
            isPharmacy
            slide={4.5}
            title="Popular Pharmacies"
            configData={configData}
          />
        </Box>
      )}

      <Box
        sx={{
          mb: { xs: "24px", md: "40px" },
          "&:not(:empty)": { mt: { xs: "24px", md: "40px" } },
        }}
      >
        <SinglePoster />
      </Box>
    </CustomStackFullWidth>
    </PushNotificationLayout>
  );
};

export default ProductDetails;
