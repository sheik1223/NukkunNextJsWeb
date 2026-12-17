import CustomContainer from "components/container";
import RentalBanner from "components/home/module-wise-components/rental/components/global/RentalBanner";
import TopRatedVehicles from "components/home/module-wise-components/rental/components/home/TopRatedVehicles";
import VerifiedProviders from "components/home/module-wise-components/rental/components/home/VerifiedProviders";
import isVerifiedStoreEnabled from "helper-functions/isVerifiedStoreEnabled";
import VehicleCategories from "components/home/module-wise-components/rental/components/home/VehicleCategories";
import CouponsCarousel from "components/home/module-wise-components/rental/components/home/CouponsCarousel";
import DownloadSection from "components/home/module-wise-components/rental/components/home/DownloadSection";
import { getToken } from "helper-functions/getToken";
import TrendingBites from "components/home/trending-bites";
import LazySection from "components/home/LazySection";
import SliderShimmer from "components/home/SliderShimmer";
import RentalHeroBanner from "./components/home/RentalHeroBanner";
import RentalHomeSearchCard from "./components/home/RentalHomeSearchCard";
import LastOrdersSection from "../food/LastOrdersSection";
import { Stack } from "@mui/material";
import { t } from "i18next";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { ensureCheckoutKey } from "helper-functions/checkoutKey";
import OrderDetailsModal from "components/order-details-modal/OrderDetailsModal";
import MobileAppBanner from "components/home/MobileAppBanner";
import { useGetVerifiedProviders } from "components/home/module-wise-components/rental/rental-api-manage/hooks/verified-providers/useGetVerifiedProviders";

const S = ({ children }) => children ?? null;

const Rental = ({ configData, landingPageData }) => {
  const { orderDetailsModalOpen } = useSelector((state) => state.utilsData);

  useEffect(() => {
    ensureCheckoutKey();
  }, []);

  const { data: verifiedProvidersData, isLoading: verifiedProvidersLoading } =
    useGetVerifiedProviders();
  // The verified endpoint answers with the API envelope ({ content: { data } }).
  const verifiedProvidersListRaw =
    verifiedProvidersData?.content?.data ??
    verifiedProvidersData?.content?.stores ??
    verifiedProvidersData?.stores ??
    verifiedProvidersData?.providers ??
    verifiedProvidersData?.data ??
    verifiedProvidersData ??
    null;
  const hasVerifiedProviders =
    isVerifiedStoreEnabled(configData) &&
    Array.isArray(verifiedProvidersListRaw) &&
    verifiedProvidersListRaw.length > 0;
  return (
    // Negative margin trims the shared footer's 4rem top margin on this page only.
    <Stack gap={{ xs: "16px", lg: "32px" }} sx={{ mb: { md: "-40px" } }}>
      <S>
        <CustomContainer noMobilePadding sx={{ mt: { xs: 0, md: "24px" } }}>
          <RentalHeroBanner />
          <RentalHomeSearchCard />
        </CustomContainer>
      </S>

      <S>
        <CustomContainer>
          <VehicleCategories />
        </CustomContainer>
      </S>
      <S>
        <CustomContainer>
          <RentalBanner />
        </CustomContainer>
      </S>

      <S>
        {getToken() ? (
          <CustomContainer>
            <LastOrdersSection
              title={t("Your Last Trips")}
              transparent
            />
          </CustomContainer>
        ) : null}
      </S>

      <S>
        <CustomContainer
          sx={{
            paddingLeft: "16px !important",
            paddingRight: "0 !important",
            overflowX: "hidden",
          }}
        >
          <LazySection skeleton={<SliderShimmer variant="product" />}>
            <TrendingBites
              title="Ready to Ride"
              subtitle="Watch, choose, and book your ride"
            />
          </LazySection>
        </CustomContainer>
      </S>
      <S>
        <CustomContainer
          sx={{
            paddingLeft: "0 !important",
            paddingRight: "0 !important",
            overflowX: "hidden",
          }}
        >
          <TopRatedVehicles />
        </CustomContainer>
      </S>
      <S>
        <CustomContainer noMobilePadding>
          <MobileAppBanner />
        </CustomContainer>
      </S>
      {hasVerifiedProviders && (
        <S>
          <CustomContainer
            sx={{
              paddingLeft: "16px !important",
              paddingRight: "0 !important",
              overflowX: "hidden",
            }}
          >
            <VerifiedProviders
              data={verifiedProvidersData}
              isLoading={verifiedProvidersLoading}
            />
          </CustomContainer>
        </S>
      )}
      {/* A guest's trip booked at checkout (signed-in customers see the trip page). */}
      {orderDetailsModalOpen && !getToken() && (
        <OrderDetailsModal
          orderDetailsModalOpen={orderDetailsModalOpen}
          type="trip"
        />
      )}
    </Stack>
  );
};

Rental.propTypes = {};

export default Rental;
