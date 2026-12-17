import { Stack } from "@mui/material";
import useGetNewArrivalStores from "api-manage/hooks/react-query/store/useGetNewArrivalStores";
import { useGetVisitAgain } from "api-manage/hooks/react-query/useGetVisitAgain";
import Brands from "components/home/brands";
import MobileAppBanner from "components/home/MobileAppBanner";
import PaidAds from "components/home/paid-ads";
import RecommendedStore from "components/home/recommended-store";
import ModuleHomeSidebarLayout from "components/home/sidebar-layout/ModuleHomeSidebarLayout";
import { getModuleId } from "helper-functions/getModuleId";
import { getToken } from "helper-functions/getToken";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Banners from "../../banners";
import useGetOtherBanners from "../../../../api-manage/hooks/react-query/useGetOtherBanners";
import CustomContainer from "../../../container";
import OrderDetailsModal from "../../../order-details-modal/OrderDetailsModal";
import FeaturedCategories from "../../featured-categories";
import LoveItem from "../../love-item";
import RunningCampaigns from "../../running-campaigns";
import SpecialFoodOffers from "../../special-food-offers";
import Stores from "../../stores";
import TrendingBites from "../../trending-bites";
import VisitAgain from "../../visit-again";
import LastOrdersSection from "../food/LastOrdersSection";
import TopOfferNHappyHourSection from "../shared/TopOfferNHappyHourSection";
import BogoBanner from "components/bogo/BogoBanner";
import useGetBogoHome from "api-manage/hooks/react-query/bogo/useGetBogoHome";
import BundleItemsSection from "../shared/BundleItemsSection";
import TodaysDeals from "../grocery/TodaysDeals";
import BasicCampaign from "../../basic-campaign/BasicCampaign";
import CampaignBanners from "./CampaignBanners";
import EcommerceSearchBanner from "./EcommerceSearchBanner";
import { getEcommerceSections } from "./ecommerceSectionsConfig";
import SinglePoster from "./SinglePoster";
import TrendingItemsSection from "./TrendingItemsSection";
import LazySection from "../../LazySection";
import SliderShimmer from "../../SliderShimmer";
const FlashSalesSection = dynamic(() => import("./FlashSalesSection"), {
  ssr: false,
});

const S = ({ children }) => children ?? null;

const Shop = ({ configData, routeSection }) => {
  const router = useRouter();
  const menus = ["All", "Beauty", "Bread & Juice", "Drinks", "Milks"];
  const { orderDetailsModalOpen } = useSelector((state) => state.utilsData);
  const [storeData, setStoreData] = React.useState([]);
  const [isVisited, setIsVisited] = useState(false);
  const token = getToken();
  const { data, refetch, isLoading } = useGetOtherBanners();
  const {
    data: visitedStores,
    refetch: refetchVisitAgain,
    isFetching,
  } = useGetVisitAgain();
  const {
    data: newStore,
    refetch: newStoreRefetch,
    isFetching: newIsFetching,
  } = useGetNewArrivalStores({
    type: "all",
  });
  const moduleId = useMemo(() => getModuleId(), []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (data === undefined) await refetch();
        if (token) {
          await refetchVisitAgain();
        }
        newStoreRefetch();
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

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

  const overviewContent = (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <S>
        <EcommerceSearchBanner
          zoneid={
            typeof window !== "undefined"
              ? localStorage.getItem("zoneid")
              : undefined
          }
        />
      </S>

      <CustomContainer>{/* <Banners /> */}</CustomContainer>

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
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <TopOfferNHappyHourSection />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer>
            <FlashSalesSection key="eCommerce" />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer>
            <TodaysDeals />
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
              isFetching={isFetching || newIsFetching}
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
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
            }}
          >
            <TrendingBites
              title="Trending Now"
              subtitle="Watch trending items and shop instantly"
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
      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <CampaignBanners />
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
          <CustomContainer>
            <SpecialFoodOffers />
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
            <TrendingItemsSection />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="product" />}>
          <CustomContainer noMobilePadding={true}>
            <LoveItem />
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
  const ecommerceSections = getEcommerceSections(
    configData,
    !!bogoHome?.is_live,
  );
  return (
    <ModuleHomeSidebarLayout
      overviewContent={overviewContent}
      sections={ecommerceSections}
      routeSection={routeSection}
    />
  );
};

Shop.propTypes = {};

export default Shop;
