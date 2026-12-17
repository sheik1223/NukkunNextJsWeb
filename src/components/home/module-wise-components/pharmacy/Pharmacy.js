import { Stack } from "@mui/material";
import useGetNewArrivalStores from "api-manage/hooks/react-query/store/useGetNewArrivalStores";
import { useGetVisitAgain } from "api-manage/hooks/react-query/useGetVisitAgain";
import MobileAppBanner from "components/home/MobileAppBanner";
import PaidAds from "components/home/paid-ads";
import RecommendedStore from "components/home/recommended-store";
import ModuleHomeSidebarLayout from "components/home/sidebar-layout/ModuleHomeSidebarLayout";
import { getModuleId } from "helper-functions/getModuleId";
import { getToken } from "helper-functions/getToken";
import { t } from "i18next";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import useGetOtherBanners from "../../../../api-manage/hooks/react-query/useGetOtherBanners";
import CustomContainer from "../../../container";
import OrderDetailsModal from "../../../order-details-modal/OrderDetailsModal";
import Banners from "../../banners";
import BasicCampaign from "../../basic-campaign/BasicCampaign";
import FeaturedCategories from "../../featured-categories";
import RunningCampaigns from "../../running-campaigns";
import PromotionalBanner from "../../PromotionalBanner";
import Stores from "../../stores";
import TrendingBites from "../../trending-bites";
import VisitAgain from "../../visit-again";
import LastOrdersSection from "../food/LastOrdersSection";
import QuickDeliverySection from "../food/QuickDeliverySection";
import CommonConditions from "./common-conditions";
import PrescriptionOrderSection from "./PrescriptionOrderSection";
import PharmacySearchBanner from "./PharmacySearchBanner";
import { getPharmacySections } from "./pharmacySectionsConfig";
import SelfCareOTCSection from "./SelfCareOTCSection";
import VerifiedPharmacies from "./VerifiedPharmacies";
import isVerifiedStoreEnabled from "helper-functions/isVerifiedStoreEnabled";
import HappyHourSection from "components/happy-hour/HappyHourSection";
import BogoBanner from "components/bogo/BogoBanner";
import useGetBogoHome from "api-manage/hooks/react-query/bogo/useGetBogoHome";
import BundleItemsSection from "../shared/BundleItemsSection";
import LazySection from "../../LazySection";
import SliderShimmer from "../../SliderShimmer";

const S = ({ children }) => children ?? null;

const Pharmacy = ({ configData, routeSection }) => {
  const router = useRouter();
  const handlePrescriptionReviewClick = useCallback(() => {
    router.push("/profile?page=prescription-orders&module=pharmacy");
  }, [router]);
  const token = getToken();
  const [isVisited, setIsVisited] = useState(false);
  const { orderDetailsModalOpen } = useSelector((state) => state.utilsData);
  const [storeData, setStoreData] = React.useState([]);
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
  } = useGetVisitAgain();
  const {
    data: newStore,
    refetch: newStoreRefetch,
    isFetching,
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

  const overviewContent = (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <S>
        <PharmacySearchBanner
          zoneid={
            typeof window !== "undefined"
              ? localStorage.getItem("zoneid")
              : undefined
          }
        />
      </S>

      {configData?.prescription_order_status ? (
        <S>
          <CustomContainer noMobilePadding>
            <PrescriptionOrderSection
              onReviewClick={handlePrescriptionReviewClick}
            />
          </CustomContainer>
        </S>
      ) : null}

      <S>
        <CustomContainer
          sx={{
            paddingLeft: "16px !important",
            paddingRight: "0 !important",
          }}
        >
          <CommonConditions title={t("Shop By Conditions")} />
        </CustomContainer>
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

      {token ? (
        <S>
          <LazySection skeleton={<SliderShimmer variant="store" />}>
            <CustomContainer noMobilePadding={true}>
              <LastOrdersSection title={t("Refill Your Medicine")} />
            </CustomContainer>
          </LazySection>
        </S>
      ) : null}
      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <Banners />
          </CustomContainer>
        </LazySection>
      </S>

      <S>
        <LazySection skeleton={<SliderShimmer variant="banner" />}>
          <CustomContainer>
            <HappyHourSection />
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
            <QuickDeliverySection
              title={t("Quick & Emergency Delivery")}
              subtitle={t("Get fastest order from your nearby pharmacies.")}
              cardVariant="withItems"
            />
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
              title={t("Health Highlights")}
              subtitle={t("Essential medicines & health products")}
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
          <CustomContainer>
            <RecommendedStore title={t("Recommended Pharmacies")} />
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
              isFetching={visitIsFetching || isFetching}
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

      {isVerifiedStoreEnabled(configData) && (
        <S>
          <LazySection skeleton={<SliderShimmer variant="store" />}>
            {/* new feature */}
            <CustomContainer
              sx={{
                paddingLeft: "16px !important",
                paddingRight: "0 !important",
              }}
            >
              <VerifiedPharmacies />
            </CustomContainer>
          </LazySection>
        </S>
      )}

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
            <SelfCareOTCSection />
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
            <Stores title={t("Explore Pharmacy")} />
          </CustomContainer>
        </LazySection>
      </S>

      {orderDetailsModalOpen && !token && (
        <OrderDetailsModal orderDetailsModalOpen={orderDetailsModalOpen} />
      )}
    </Stack>
  );

  const { data: bogoHome } = useGetBogoHome();
  const pharmacySections = getPharmacySections(!!bogoHome?.is_live);
  return (
    <ModuleHomeSidebarLayout
      overviewContent={overviewContent}
      sections={pharmacySections}
      routeSection={routeSection}
    />
  );
};

Pharmacy.propTypes = {};

export default Pharmacy;
