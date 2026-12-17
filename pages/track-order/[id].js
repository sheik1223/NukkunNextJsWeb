import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setConfigData } from "redux/slices/configData";
import CssBaseline from "@mui/material/CssBaseline";
import { useRouter } from "next/router";
import MainLayout from "../../src/components/layout/MainLayout";
import { getServerSideProps } from "../index";
import TrackOrderInput from "../../src/components/track-order/TrackOrderInput";
import CustomContainer from "../../src/components/container";
import SimpleMobileHeader from "components/common/SimpleMobileHeader";
import SEO from "../../src/components/seo";
import { getImageUrl } from "utils/CustomFunctions";

const TrackOrderPage = ({ configData, landingPageData }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const orderId = Array.isArray(router.query.id)
    ? router.query.id[0]
    : router.query.id;

  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
  }, [configData, dispatch]);

  return (
    <>
      <CssBaseline />
      <SEO
        title={configData ? `Track your order` : "Loading..."}
        image={`${getImageUrl(
          { value: configData?.logo_storage },
          "business_logo_url",
          configData
        )}/${configData?.fav_icon}`}
        businessName={configData?.business_name}
      />
      <MainLayout configData={configData} landingPageData={landingPageData}>
        <SimpleMobileHeader title="Track Order" />
        <CustomContainer>
          <TrackOrderInput configData={configData} initialOrderId={orderId} />
        </CustomContainer>
      </MainLayout>
    </>
  );
};

export default TrackOrderPage;
export { getServerSideProps };
