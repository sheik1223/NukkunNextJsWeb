import { useRouter } from "next/router";
import { Box } from "@mui/system";
import FooterBottom from "./FooterBottom";
import FooterMiddle from "./footer-middle/FooterMiddle";
import FooterTop from "./footer-top/FooterTop";
import useGetLandingPage from "api-manage/hooks/react-query/useGetLandingPage";
import { useEffect } from "react";
import { shouldShowBottomNav } from "helper-functions/shouldShowBottomNav";
import { MOBILE_NAV_QUERY } from "utils/navBreakpoint";

const FooterComponent = ({ configData }) => {
  const router = useRouter();
  const { data: landingPageData } = useGetLandingPage();

  const isLandingPage = router.pathname === "/";
  const isHomePage = router.pathname === "/home";

  const mobileBottomMargin = !shouldShowBottomNav(router)
    ? "0px"
    : isHomePage
      ? "120px"
      : "65px";

  const mobileBottomClearance = `calc(${mobileBottomMargin} + var(--store-cart-bar-height, 0px))`;

  return (
    /* Outer wrapper — #f7f7f7 background */
    <Box
      id="site-footer"
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
        mt: { xs: "1.5rem", sm: "3rem", md: isLandingPage ? "2rem" : "4rem" },
        // MainLayout shows the bottom tab bar up to the mobile nav width.
        mb: 0,
        [`@media ${MOBILE_NAV_QUERY}`]: { mb: mobileBottomClearance },
      }}
    >
      {/* Main white card — top corners 60px rounded */}
      <Box
        sx={{
          backgroundColor: "background.paper",
          borderRadius: { xs: "20px 20px 0px 0px", md: "60px 60px 4px 4px" },
          px: { xs: "20px", md: "64px" },
          pt: { xs: "20px", md: "64px" },
          pb: { xs: "20px", md: "48px" },
          display: "flex",
          flexDirection: "column",
          gap: { xs: "24px", md: "48px" },
        }}
      >
        <FooterTop landingPageData={landingPageData} />
        <FooterMiddle
          configData={configData}
          landingPageData={landingPageData}
        />
      </Box>

      {/* Footer bottom bar — #f2f2f2, no radius */}
      <FooterBottom configData={configData} />
    </Box>
  );
};

export default FooterComponent;
