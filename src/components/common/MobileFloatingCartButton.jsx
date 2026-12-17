import { Box, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import AllCartDrawer from "components/header/new-navbar/AllCartDrawer";
import useGetGroupedCart from "api-manage/hooks/react-query/add-cart/useGetGroupedCart";
import { getCartListModuleWise } from "helper-functions/getCartListModuleWise";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { shouldShowBottomNav } from "helper-functions/shouldShowBottomNav";

const ALLOWED_ROUTES = new Set([
  "/home/category/[slug]",
  "/search",
]);

const ALLOWED_SECTION_SLUGS = new Set([
  "offers",
  "available-now",
  "free-delivery",
  "top-rated",
  "nearby",
]);

const isAllowedPage = (router) => {
  if (ALLOWED_ROUTES.has(router.pathname)) return true;
  if (router.pathname === "/home/[...slug]") {
    const slug = router.query?.slug;
    const sectionSlug = Array.isArray(slug) ? slug[0] : slug;
    return ALLOWED_SECTION_SLUGS.has(sectionSlug);
  }
  return false;
};

const MobileFloatingCartButton = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const { cartList } = useSelector((state) => state.cart);
  const { refetch: cartListRefetch } = useGetGroupedCart();

  const cartCount = useMemo(() => {
    if (getCurrentModuleType() === ModuleTypes.RENTAL) {
      return cartList?.carts?.length || 0;
    }
    return getCartListModuleWise(cartList)?.length || 0;
  }, [cartList]);

  const visible = isAllowedPage(router) && cartCount > 0;
  const bottomOffset = shouldShowBottomNav(router) ? "80px" : "24px";

  return (
    <>
      <Box
        onClick={() => setCartOpen(true)}
        sx={{
          position: "fixed",
          bottom: bottomOffset,
          left: "50%",
          transform: visible
            ? "translateX(-50%) translateY(0)"
            : "translateX(-50%) translateY(120px)",
          zIndex: 800,
          display: { xs: "flex", md: "none" },
          alignItems: "center",
          gap: "6px",
          px: "16px",
          py: "8px",
          borderRadius: "9999px",
          backgroundColor: "primary.main",
          cursor: "pointer",
          userSelect: "none",
          transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          boxShadow:
            "0px -4px 16px -8px rgba(0,0,0,0.10), 0px -1px 4px -4px rgba(0,0,0,0.05)",
          pointerEvents: visible ? "auto" : "none",
        }}
      >
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 600,
            color: "#fff",
            letterSpacing: "-0.42px",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          {t("View Cart")} ({cartCount})
        </Typography>
      </Box>

      <AllCartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartData={cartList}
        refetch={cartListRefetch}
      />
    </>
  );
};

export default MobileFloatingCartButton;
