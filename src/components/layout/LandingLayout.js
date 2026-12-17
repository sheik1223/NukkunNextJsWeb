import { NoSsr, Stack, styled } from "@mui/material";
import HeaderComponent from "../header";
import FooterComponent from "../footer";
import PropTypes from "prop-types";
import useGetLandingPage from "api-manage/hooks/react-query/useGetLandingPage";
import VendorRegistrationSuccessModal from "components/store-resgistration/VendorRegistrationSuccessModal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";

export const MainLayoutRoot = styled(Stack)(({ theme }) => ({
  backgroundColor: theme.palette.background.default,
  minHeight: "100vh",
}));

export const LandingLayout = ({ children, configData, landingPageData }) => {
  const { data } = useGetLandingPage();
  const router = useRouter();
  const [vendorSuccessOpen, setVendorSuccessOpen] = useState(false);

  useEffect(() => {
    if (router.query.vendor_registered === "success") {
      setVendorSuccessOpen(true);
    }
  }, [router.query.vendor_registered]);

  const closeVendorSuccessModal = () => {
    setVendorSuccessOpen(false);
    const { vendor_registered, ...rest } = router.query;
    router.replace(
      { pathname: router.pathname, query: rest },
      undefined,
      { shallow: true },
    );
  };

  return (
    <MainLayoutRoot justifyContent="space-between">
      <header>
        <HeaderComponent configData={configData} />
      </header>
      {children}
      <footer>
        <FooterComponent configData={configData} landingPageData={data} />
      </footer>
      {vendorSuccessOpen && (
        <VendorRegistrationSuccessModal
          open={vendorSuccessOpen}
          onClose={closeVendorSuccessModal}
        />
      )}
    </MainLayoutRoot>
  );
};

LandingLayout.propTypes = {
  children: PropTypes.node,
};
