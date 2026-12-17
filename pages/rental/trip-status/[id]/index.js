import CssBaseline from "@mui/material/CssBaseline";

import SEO from "../../../../src/components/seo";
import MainLayout from "../../../../src/components/layout/MainLayout";

import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";

import { useGetConfigData } from "../../../../src/api-manage/hooks/useGetConfigData";
import { setConfigData } from "../../../../src/redux/slices/configData";
import { useEffect } from "react";
import RentalTripDetails from "../../../../src/components/home/module-wise-components/rental/components/trip-status/RentalTripDetails";
import SimpleMobileHeader from "components/common/SimpleMobileHeader";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { useRentalModuleId } from "../../../../src/components/home/module-wise-components/rental/components/utils/useRentalModuleId";
import CustomContainer from "components/container";

const index = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = router.query;
  const { landingPageData, configData } = useSelector(
    (state) => state.configData
  );
  const isLoggedIn = useIsLoggedIn();
  const rentalModuleId = useRentalModuleId();
  // Back to the customer's trips, on the rental tab; a guest has no list (→ home).
  const orderTabModule = router.query.orderTabModule ?? rentalModuleId;
  const backHref =
    isLoggedIn || router.query.orderTabModule
      ? `/profile?page=my-orders${
          orderTabModule ? `&orderTabModule=${orderTabModule}` : ""
        }`
      : undefined;
  const { data: dataConfig } = useGetConfigData();
  useEffect(() => {
    if (dataConfig) {
      dispatch(setConfigData(dataConfig));
    }
  }, [dataConfig]);
  return (
    <>
      <CssBaseline />
      <SEO
        title={configData ? `Profile` : "Loading..."}
        image={configData?.fav_icon_full_url}
        businessName={configData?.business_name}
        configData={configData}
      />
      <MainLayout configData={configData} landingPageData={landingPageData}>
        <SimpleMobileHeader title="Trip Status" backHref={backHref} />
        <CustomContainer>
          <RentalTripDetails id={id} configData={configData} />
        </CustomContainer>
      </MainLayout>
    </>
  );
};

export default index;
