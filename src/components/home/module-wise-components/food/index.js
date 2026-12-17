import { t } from "i18next";
import { Stack } from "@mui/material";
import useGetNewArrivalStores from "api-manage/hooks/react-query/store/useGetNewArrivalStores";
import MobileAppBanner from "components/home/MobileAppBanner";
import PaidAds from "components/home/paid-ads";
import FoodSearchBanner from "./FoodSearchBanner";
import TopOfferNHappyHourSection from "../shared/TopOfferNHappyHourSection";
import BogoBanner from "components/bogo/BogoBanner";
import useGetBogoHome from "api-manage/hooks/react-query/bogo/useGetBogoHome";
import BundleItemsSection from "../shared/BundleItemsSection";
import RecommendedStore from "components/home/recommended-store";
import ModuleHomeSidebarLayout from "components/home/sidebar-layout/ModuleHomeSidebarLayout";
import TopOffersNearMe from "components/home/top-offers-nearme";
import QuickDeliverySection from "./QuickDeliverySection";
import LastOrdersSection from "./LastOrdersSection";
import TrendingDishes from "./TrendingDishes";
import { getModuleId } from "helper-functions/getModuleId";
import { getToken } from "helper-functions/getToken";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import useGetOtherBanners from "../../../../api-manage/hooks/react-query/useGetOtherBanners";
import CustomContainer from "../../../container";
import OrderDetailsModal from "../../../order-details-modal/OrderDetailsModal";
import Banners from "../../banners";
import BasicCampaign from "../../basic-campaign/BasicCampaign";
import FeaturedCategories from "../../featured-categories";
import LoveItem from "../../love-item";
import NewArrivalStores from "../../new-arrival-stores";
import RunningCampaigns from "../../running-campaigns";
import PromotionalBanner from "../../PromotionalBanner";
import SinglePoster from "../ecommerce/SinglePoster";
import TrendingBites from "../../trending-bites";
import VisitAgain from "../../visit-again";
import Stores from "../../stores";
import { getFoodSections } from "./foodSectionsConfig";
import TopPicksSection from "../grocery/TopPicksSection";
import LazySection from "../../LazySection";
import SliderShimmer from "../../SliderShimmer";

// Wrapper that renders its children as-is. When a section returns null (no
// data / feature off), this element doesn't exist in the DOM at all, so the
// parent Stack skips it — no leftover gap. Avoids CSS :has() entirely.
// NOTE: must stay at module scope — defining it inside the component recreates
// the type every render, remounting every wrapped section on each render.
const S = ({ children }) => children ?? null;

const FoodModule = (props) => {
  const { configData, routeSection } = props;
  const token = getToken();
  const [isVisited, setIsVisited] = useState(false);
  const [storeData, setStoreData] = React.useState([]);
  const { orderDetailsModalOpen } = useSelector((state) => state.utilsData);
  const { data, refetch, isLoading } = useGetOtherBanners();
  const {
    data: newStore,
    refetch: newStoreRefetch,
    isFetching,
  } = useGetNewArrivalStores({
    type: "all",
  });
  const moduleId = useMemo(() => getModuleId(), []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (data === undefined) await refetch();
        newStoreRefetch();
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (newStore?.stores?.length > 0) {
      setStoreData(newStore.stores);
    }
  }, [newStore?.stores, moduleId]);

  const overviewContent = (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <S>
        <FoodSearchBanner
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
          <Banners />
        </CustomContainer>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            {/* 🔥 new feature TimeBasedServiceBanner */}
            <TopOfferNHappyHourSection />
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
      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <TrendingBites
              title={t("Trending Bites")}
              subtitle={t("What everyone's watching and ordering")}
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
      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          {/* 🔥 new feature QuickDeliverySection */}
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <QuickDeliverySection />
          </CustomContainer>
        </LazySection>
      </S>

      {token ? (
        <S>
          <LazySection skeleton={<SliderShimmer variant="store" />}>
            <CustomContainer noMobilePadding>
              <LastOrdersSection />
            </CustomContainer>
          </LazySection>
        </S>
      ) : null}

      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <TopOffersNearMe title={t("Top Picks Near You")} />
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
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <RecommendedStore />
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
            <TrendingDishes />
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
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer noMobilePadding>
            <LoveItem />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <RunningCampaigns />
          </CustomContainer>
        </LazySection>
      </S>

      {/* <S>
        <CustomContainer>
          <PromotionalBanner bannerData={data} />
        </CustomContainer>
      </S> */}

      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <NewArrivalStores />
          </CustomContainer>
        </LazySection>
      </S>
      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer noMobilePadding>
            <SinglePoster bannerData={data} />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="store" />}>
          <CustomContainer>
            <Stores />
          </CustomContainer>
        </LazySection>
      </S>

      {orderDetailsModalOpen && !token && (
        <OrderDetailsModal orderDetailsModalOpen={orderDetailsModalOpen} />
      )}
    </Stack>
  );

  const { data: bogoHome } = useGetBogoHome();
  const foodSections = getFoodSections(!!bogoHome?.is_live);
  return (
    <ModuleHomeSidebarLayout
      overviewContent={overviewContent}
      sections={foodSections}
      routeSection={routeSection}
    />
  );
};

FoodModule.propTypes = {};

export default FoodModule;
