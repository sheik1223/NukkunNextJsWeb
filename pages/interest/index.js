import React, { useEffect } from "react";
import ZoneGuard from "../../src/components/route-guard/ZoneGuard";
import AuthGuard from "../../src/components/route-guard/AuthGuard";
import CssBaseline from "@mui/material/CssBaseline";
import MainLayout from "../../src/components/layout/MainLayout";
import InterestOptions from "../../src/components/interest/InterestOptions";
import { getServerSideProps } from "../index";
import CustomContainer from "../../src/components/container";
import { useDispatch } from "react-redux";
import { useRouter } from "next/router";
import { setConfigData, setLandingPageData } from "../../src/redux/slices/configData";

const Index = ({ configData, landingPageData }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const dispatch = useDispatch();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const router = useRouter();
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
    dispatch(setLandingPageData(landingPageData));
  }, [configData, landingPageData, dispatch]);
  return (
    <>
      <CssBaseline />
      <MainLayout configData={configData} landingPageData={landingPageData}>
        <AuthGuard from={router.pathname.replace("/", "")} requireToken>
          <CustomContainer>
            <InterestOptions configData={configData} />
          </CustomContainer>
        </AuthGuard>
      </MainLayout>
    </>
  );
};

export default Index;
Index.getLayout = (page) => <ZoneGuard>{page}</ZoneGuard>;
export { getServerSideProps };
