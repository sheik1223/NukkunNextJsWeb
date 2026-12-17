import RentalCardWrapper from "../global/RentalCardWrapper";
import RentalCarVehicleRating from "./RentalCarVehicleRating";
import { Box, Grid, IconButton, Stack, Typography } from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import RentalCarDetailsBannerImg from "./RentalCarDetailsBannerImg";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import { useGetProviderDetails } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/provider/useGetProviderDetails";
import useScrollToTop from "api-manage/hooks/custom-hooks/useScrollToTop";
import StoreCustomMessage from "components/store-details/StoreCustomMessage";
import useGetProviderBanner from "../../rental-api-manage/hooks/react-query/provider/useGetProviderBanner";
import CustomPageBreadCrumb from "components/common/CustomPageBreadCrumb";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { useQueryClient } from "react-query";
import dynamic from "next/dynamic";
import { getToken } from "helper-functions/getToken";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { setOpenSignInModal } from "redux/slices/utils";
import useGetProActiveOffer from "api-manage/hooks/react-query/pro-plans/useGetProActiveOffer";
import useSubscribeProPlan from "api-manage/hooks/react-query/pro-plans/useSubscribeProPlan";
import ProPlanBanner from "components/pro-plan/ProPlanBanner";
import ProSavingsBanner from "components/pro-plan/ProSavingsBanner";
import LastOrdersSection from "components/home/module-wise-components/food/LastOrdersSection";
import { not_logged_in_message } from "utils/toasterMessages";
import {
  addWishListProvider,
  removeWishListProvider,
  setWishList,
} from "redux/slices/wishList";
import { useAddWishlist } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useAddWishlist";
import { useRemoveRentalWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useRemoveWishlist";
import { useGetWishList } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/wishlist/useGetWishlist";
import useGetVendorStores from "api-manage/hooks/react-query/store/useGetVendorStores";
import MoreFromVendorDrawer from "components/store-details/MoreFromVendorDrawer";
import ScheduleDrawer from "components/common/ScheduleDrawer";

const ProPlanSubscriptionModal = dynamic(() =>
  import("components/pro-plan/ProPlanSubscriptionModal"),
);
const ProPlanPaymentModal = dynamic(() =>
  import("components/pro-plan/ProPlanPaymentModal"),
);

const LAST_ORDERS_SECTION_SX = {
  mt: { xs: "16px", md: "24px" },
  pl: { xs: "16px", md: 0 },
};

const RentalProviderBanner = ({ configData, initialProviderDetails }) => {
  useScrollToTop();
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const id = router.query?.id;
  const { data, isLoading } = useGetProviderDetails(id, initialProviderDetails);
  const { data: bannerData, isLoading: bannerLoading } =
    useGetProviderBanner(id);

  // ── Wishlist (powers the floating heart button on the banner) ──
  const { wishLists } = useSelector((state) => state?.wishList);
  const onWishlistRefetchSuccess = (response) => dispatch(setWishList(response));
  const { mutate: addFavoriteMutation } = useAddWishlist();
  const { mutate: removeFavoriteMutation } = useRemoveRentalWishList();
  useGetWishList(onWishlistRefetchSuccess);
  const isWishlisted = Boolean(
    wishLists?.providers?.find((wishItem) => wishItem.id === data?.id),
  );
  const handleToggleWishlist = () => {
    if (!getToken()) {
      toast.error(t(not_logged_in_message));
      return;
    }
    if (isWishlisted) {
      removeFavoriteMutation(
        { key: "provider_id", id: data?.id },
        {
          onSuccess: (res) => {
            dispatch(removeWishListProvider(data?.id));
            toast.success(res.message, { id: "wishlist_removeWishlist" });
          },
          onError: (error) => toast.error(error.response.data.message),
        },
      );
    } else {
      addFavoriteMutation(
        { key: "provider_id", id: data?.id },
        {
          onSuccess: (response) => {
            if (response) {
              dispatch(addWishListProvider(data));
              toast.success(response?.message);
            }
          },
          onError: (error) => toast.error(error.response.data.message),
        },
      );
    }
  };

  // ── More from same Vendor (mirrors store-details Top-2) ──
  const [vendorDrawerOpen, setVendorDrawerOpen] = useState(false);
  const [openScheduleDrawer, setOpenScheduleDrawer] = useState(false);
  const { view: vendorStoresView, isLoading: vendorStoresLoading } =
    useGetVendorStores({
      vendorId: data?.vendor_id,
      currentStoreId: data?.id,
      enabled: !!data?.vendor_id,
    });
  const hasOtherVendorStores = vendorStoresView.stores.length > 1;

  const handleDirections = () => {
    const lat = data?.latitude;
    const lng = data?.longitude;
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, "_blank");
  };

  // ── Pro plan wiring (mirrors store-details / parcel) ──
  const proFeatureEnabled = configData?.pro_member_status === 1;
  const hasToken = !!getToken();
  const { data: activeOfferRaw, isLoading: activeOfferLoading } =
    useGetProActiveOffer({
      enabled: proFeatureEnabled && hasToken,
    });
  const activeOffer = activeOfferRaw?.data ?? activeOfferRaw ?? null;
  const proBenefit = activeOffer?.benefit ?? null;
  const proSavingsMessage = (() => {
    if (!proBenefit) return undefined;
    const minOrderAmount = Number(proBenefit?.min_order_amount);
    const hasMin =
      proBenefit?.min_order_status === 1 &&
      Number.isFinite(minOrderAmount) &&
      minOrderAmount > 0;
    const minAmount = hasMin ? getAmountWithSign(minOrderAmount) : "";

    if (proBenefit?.type === "discount") {
      const pct = Number(proBenefit?.percentage);
      const maxAmount = Number(proBenefit?.max_amount);
      const hasCap = Number.isFinite(maxAmount) && maxAmount > 0;
      const capAmount = hasCap ? getAmountWithSign(maxAmount) : "";
      if (Number.isFinite(pct) && pct > 0) {
        if (hasCap && hasMin) {
          return t(
            "{{percent}}% off as a Pro member (up to {{cap}}) on orders above {{amount}}",
            { percent: pct, cap: capAmount, amount: minAmount },
          );
        }
        if (hasCap) {
          return t("{{percent}}% off as a Pro member (up to {{cap}})", {
            percent: pct,
            cap: capAmount,
          });
        }
        if (hasMin) {
          return t(
            "{{percent}}% off as a Pro member on orders above {{amount}}",
            { percent: pct, amount: minAmount },
          );
        }
        return t("{{percent}}% off as a Pro member", { percent: pct });
      }
    }
    if (proBenefit?.type === "delivery_fee") {
      return hasMin
        ? t("Delivery fee benefit as a Pro member on orders above {{amount}}", {
            amount: minAmount,
          })
        : t("Delivery fee benefit as a Pro member");
    }
    if (proBenefit?.type === "coupon") {
      return t("Pro coupon benefit unlocked");
    }
    return undefined;
  })();
  const [proModalOpen, setProModalOpen] = useState(false);
  const [proPaymentOpen, setProPaymentOpen] = useState(false);
  const [proSelectedPlan, setProSelectedPlan] = useState(null);
  const subscribeProMutation = useSubscribeProPlan();
  const handleProSubscribeClick = () => {
    if (!hasToken) {
      toast.error(t("Please login to subscribe"));
      dispatch(setOpenSignInModal(true));
      return;
    }
    setProModalOpen(true);
  };
  const handleProSubscribe = (plan) => {
    if (!plan) return;
    if (plan.price === 0) {
      subscribeProMutation.mutate(
        {
          plan_id: plan.id,
          payment_type: "free_trial",
          payment_method: "free_trial",
          callback_url:
            typeof window !== "undefined" ? window.location.href : "",
        },
        {
          onSuccess: (res) => {
            const redirect = res?.redirect_link ?? res?.data?.redirect_link;
            if (redirect && typeof window !== "undefined") {
              window.location.href = redirect;
              return;
            }
            toast.success(t("Subscribed successfully"));
            setProModalOpen(false);
            queryClient.invalidateQueries("pro-customer-active-offer");
          },
          onError: (err) => {
            toast.error(
              err?.response?.data?.message || t("Subscription failed"),
            );
          },
        },
      );
      return;
    }
    setProSelectedPlan(plan);
    setProModalOpen(false);
    setProPaymentOpen(true);
  };

  const moduleParam =
    typeof router.query.module === "string" ? router.query.module : "rental";
  const homeHref = `/home?module=${moduleParam}`;

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(homeHref);
    }
  };

  const heroSentinelRef = useRef(null);
  const [showCondensedHeader, setShowCondensedHeader] = useState(false);
  useEffect(() => {
    let observer;
    const raf = requestAnimationFrame(() => {
      const sentinel = heroSentinelRef.current;
      if (!sentinel) return;
      observer = new IntersectionObserver(
        ([entry]) => setShowCondensedHeader(!entry.isIntersecting),
        { threshold: 0, rootMargin: "0px" },
      );
      observer.observe(sentinel);
    });
    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [isLoading]);

  const breadcrumbItems = [
    {
      key: "home",
      label: t("Home"),
      icon: <HomeOutlinedIcon style={{ fontSize: "14px" }} />,
      onRedirect: homeHref,
    },
    {
      key: "provider",
      label: data?.name,
    },
  ];

  return (
    <>
    <Box
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        backgroundColor: (theme) => theme.palette.background.paper,
        boxShadow: "0px 2px 8px rgba(0,0,0,0.06)",
        transform: showCondensedHeader ? "translateY(0)" : "translateY(-100%)",
        transition: "transform 200ms ease",
        willChange: "transform",
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 1.5, py: 1.25 }}>
        <IconButton onClick={handleBack} size="small" sx={{ p: 0.5, color: (theme) => theme.palette.neutral[1050] }}>
          <ChevronLeftIcon sx={{ fontSize: 24 }} />
        </IconButton>
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            color: (theme) => theme.palette.neutral[1050],
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            minWidth: 0,
            flex: 1,
          }}
        >
          {data?.name}
        </Typography>
      </Stack>
    </Box>
    <RentalCardWrapper
      sx={{
        p: 0,
        overflow: "hidden",
        mt: { xs: 0, md: "12px" },
        borderRadius: { xs: "0 0 16px 16px", md: "20px" },
      }}
    >
      <Grid container alignItems="stretch">
        <Grid
          item
          xs={12}
          md={8}
          sx={{
            p: { xs: 2, sm: 2.5 },
            order: { xs: 2, md: 1 },
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box sx={{ mb: 1.75 }}>
            <CustomPageBreadCrumb items={breadcrumbItems} />
          </Box>
          <RentalCarVehicleRating
            data={data || []}
            configData={configData}
            isLoading={isLoading}
            hasOtherVendorStores={hasOtherVendorStores}
            onOpenVendorDrawer={() => setVendorDrawerOpen(true)}
            nameSentinelRef={heroSentinelRef}
          />
        </Grid>
        <Grid
          item
          xs={12}
          md={4}
          sx={{
            display: "flex",
            order: { xs: 1, md: 2 },
            "& > *": { width: "100%" },
          }}
        >
          <RentalCarDetailsBannerImg
            cover_photo_url={data?.cover_photo_full_url}
            bannerData={bannerData}
            bannerLoading={bannerLoading}
            isLoading={isLoading}
            data={data}
            isWishlisted={isWishlisted}
            onToggleWishlist={handleToggleWishlist}
            onDirections={data?.latitude && data?.longitude ? handleDirections : undefined}
            onBack={handleBack}
            onOpenSchedule={() => setOpenScheduleDrawer(true)}
          />
        </Grid>
      </Grid>

      {data?.announcement === 1 && (
        <Box sx={{ px: { xs: 2, sm: 2.5 }, pb: { xs: 2, sm: 2.5 } }}>
          <StoreCustomMessage storeAnnouncement={data?.announcement_message} />
        </Box>
      )}
    </RentalCardWrapper>

    {proFeatureEnabled &&
      (() => {
        const hasRentalBenefit =
          activeOffer?.status === true &&
          proBenefit?.type !== "delivery_fee";

        if (hasRentalBenefit) {
          return (
            <Box sx={{ mt: { xs: "16px", md: "20px" }, px: { xs: "16px", md: 0 } }}>
              <ProSavingsBanner
                amount={
                  activeOffer?.total_saved ??
                  activeOffer?.plan_details?.total_saved
                }
                message={proSavingsMessage}
              />
            </Box>
          );
        }
        if (activeOffer?.status === false && !activeOfferLoading) {
          return (
            <Box sx={{ mt: { xs: "16px", md: "20px" }, px: { xs: "16px", md: 0 } }}>
              <ProPlanBanner
                onSubscribe={handleProSubscribeClick}
                subjectLabel="rental"
              />
            </Box>
          );
        }
        return null;
      })()}

    {proFeatureEnabled && proModalOpen && (
      <ProPlanSubscriptionModal
        open={proModalOpen}
        onClose={() => setProModalOpen(false)}
        onSubscribe={handleProSubscribe}
      />
    )}
    {proFeatureEnabled && proPaymentOpen && proSelectedPlan && (
      <ProPlanPaymentModal
        open={proPaymentOpen}
        onClose={() => setProPaymentOpen(false)}
        plan={proSelectedPlan}
      />
    )}
    {data?.id && getToken() && (
      <LastOrdersSection
        store_id={data.id}
        transparent
        sx={LAST_ORDERS_SECTION_SX}
      />
    )}
    {vendorDrawerOpen && (
      <MoreFromVendorDrawer
        open={vendorDrawerOpen}
        onClose={() => setVendorDrawerOpen(false)}
        view={vendorStoresView}
        isLoading={vendorStoresLoading}
      />
    )}
    <ScheduleDrawer
      open={openScheduleDrawer}
      onClose={() => setOpenScheduleDrawer(false)}
      schedules={data?.schedules}
      title={t("Service Time")}
    />
    </>
  );
};

export default RentalProviderBanner;
