import { t } from "i18next";
import { Stack, useMediaQuery } from "@mui/material";
import useGetNewArrivalStores from "api-manage/hooks/react-query/store/useGetNewArrivalStores";
import { useGetVisitAgain } from "api-manage/hooks/react-query/useGetVisitAgain";
import PaidAds from "components/home/paid-ads";
import ModuleHomeSidebarLayout from "components/home/sidebar-layout/ModuleHomeSidebarLayout";
import { getModuleId } from "helper-functions/getModuleId";
import { getToken } from "helper-functions/getToken";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import useGetOtherBanners from "../../../api-manage/hooks/react-query/useGetOtherBanners";
import CustomContainer from "../../container";
import OrderDetailsModal from "../../order-details-modal/OrderDetailsModal";
import PromotionalBanner from "../PromotionalBanner";
import Banners from "../banners";
import BestReviewedItems from "../best-reviewed-items";
import Coupons from "../coupons";
import FeaturedCategories from "../featured-categories";
import LoveItem from "../love-item";
import NewArrivalStores from "../new-arrival-stores";
import RunningCampaigns from "../running-campaigns";
import SpecialFoodOffers from "../special-food-offers";
import Stores from "../stores";
import VisitAgain from "../visit-again";
import TrendingBites from "../trending-bites";
import BasicCampaign from "../basic-campaign/BasicCampaign";
import TopOffersNearMe from "../top-offers-nearme";
import RecommendedStore from "components/home/recommended-store";
import MobileAppBanner from "components/home/MobileAppBanner";
import GrocerySearchBanner from "./grocery/GrocerySearchBanner";
import { getGrocerySections } from "./grocery/grocerySectionsConfig";
import TodaysDeals from "components/home/module-wise-components/grocery/TodaysDeals";
import TopOfferNHappyHourSection from "./shared/TopOfferNHappyHourSection";
import BogoBanner from "components/bogo/BogoBanner";
import useGetBogoHome from "api-manage/hooks/react-query/bogo/useGetBogoHome";
import BundleItemsSection from "./shared/BundleItemsSection";
import { useRouter } from "next/router";
import LastOrdersSection from "./food/LastOrdersSection";
import QuickDeliverySection from "./food/QuickDeliverySection";
import TopPicksSection from "./grocery/TopPicksSection";
import Brands from "../brands";
import FlashSalesSection from "./ecommerce/FlashSalesSection";
import LazySection from "../LazySection";
import SliderShimmer from "../SliderShimmer";

const menus = ["All", "Beauty", "Bread & Juice", "Drinks", "Milks"];

// Wrapper that renders its children as-is. When a section returns null (no
// data / feature off), this element doesn't exist in the DOM at all, so the
// parent Stack skips it — no leftover gap.
const S = ({ children }) => children ?? null;

const Grocery = (props) => {
  const { configData, routeSection } = props;
  const router = useRouter();
  const token = getToken();
  const [isVisited, setIsVisited] = useState(false);
  const [storeData, setStoreData] = React.useState([]);
  const { orderDetailsModalOpen, orderInformation } = useSelector(
    (state) => state.utilsData,
  );
  const { data, refetch, isLoading } = useGetOtherBanners();
  // The other-banners query is enabled:false — fetch it here so the
  // promotional banner doesn't depend on another page priming the cache.
  useEffect(() => {
    if (data === undefined) refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const {
    data: visitedStores,
    refetch: refetchVisitAgain,
    isFetching: visitIsFetching,
    isLoading: visitIsLoading,
  } = useGetVisitAgain();
  const {
    data: newStore,
    refetch: newStoreRefetch,
    isFetching,
    isLoading: newStoreIsLoading,
  } = useGetNewArrivalStores({
    type: "all",
  });
  const moduleId = useMemo(() => getModuleId(), []);

  useEffect(() => {
    if (visitedStores?.length > 0 || newStore?.stores?.length > 0) {
      if (visitedStores?.length > 0 && visitedStores) {
        setStoreData(visitedStores);
        setIsVisited(true);
      } else {
        if (newStore?.stores) {
          setStoreData(newStore?.stores);
        }
      }
    }
  }, [visitedStores, newStore?.stores, moduleId]);

  const isSmallScreen = useMediaQuery("(max-width:600px)");

  const overviewContent = (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <S>
        <GrocerySearchBanner
          zoneid={
            typeof window !== "undefined"
              ? localStorage.getItem("zoneid")
              : undefined
          }
        />
      </S>

      <S>
        <CustomContainer
          sx={{
            paddingLeft: "16px !important",
            paddingRight: "0 !important",
          }}
        >
          <FeaturedCategories configData={configData} />
        </CustomContainer>
      </S>

      <S>
        <CustomContainer>
          {/* new feature */}
          <TopOfferNHappyHourSection />
        </CustomContainer>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <Banners />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer>
            <FlashSalesSection key="grocery" />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer>
            {/* new feature */}
            <TodaysDeals />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <TrendingBites
              title={t("Fresh Finds")}
              subtitle={t("Discover fresh groceries through reels")}
            />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <BogoBanner />
          </CustomContainer>
        </LazySection>
      </S>

      {token ? (
        <S>
          <LazySection skeleton={<SliderShimmer variant="store" />}>
            <CustomContainer noMobilePadding={true}>
              <LastOrdersSection />
            </CustomContainer>
          </LazySection>
        </S>
      ) : null}

      <S>
        <LazySection skeleton={<SliderShimmer variant="brand" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <Brands />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer>
            <PaidAds />
          </CustomContainer>
        </LazySection>
      </S>

      {/* new section... */}

      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          {/* 🔥 new feature QuickDeliverySection */}
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <QuickDeliverySection
              title={t("Express Delivery")}
              subtitle={t("Get fastest order from your nearby store")}
              cardVariant="withItems"
            />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer>
            <BundleItemsSection />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer noMobilePadding>
            <MobileAppBanner />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <TopPicksSection />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <SpecialFoodOffers />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <VisitAgain
              configData={configData}
              isVisited={isVisited}
              visitedStores={storeData}
              isFetching={isFetching}
            />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <BasicCampaign />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <RunningCampaigns />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <PromotionalBanner bannerData={data} />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer>
            <Stores title={t("Explore Stores")} />
          </CustomContainer>
        </LazySection>
      </S>

      {orderDetailsModalOpen && !token && (
        <OrderDetailsModal
          orderDetailsModalOpen={orderDetailsModalOpen}
          orderInformation={orderInformation}
        />
      )}
    </Stack>
  );
  console.log({ configData });

  const { data: bogoHome } = useGetBogoHome();
  const grocerySections = getGrocerySections(!!bogoHome?.is_live);
  return (
    <ModuleHomeSidebarLayout
      overviewContent={overviewContent}
      sections={grocerySections}
      routeSection={routeSection}
    />
  );
};

Grocery.propTypes = {};

export default Grocery;
