import { Box, Skeleton as MuiSkeleton, useMediaQuery, useTheme } from "@mui/material";
import { keyframes, styled } from "@mui/material/styles";
import { Stack } from "@mui/system";
import CustomContainer from "../../../container";

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Skeleton = styled((props) => (
  <MuiSkeleton animation="wave" {...props} />
))(({ theme }) => ({
  backgroundColor: theme.palette.mode === "dark" ? "#3A3A3C" : "#F2F2F2",
  animation: `${fadeIn} 0.3s ease`,
}));

// Matches FoodCategoryCard's real circular icon shape (56px mobile / 88px
// desktop) instead of the squarish featured-categories Card.
const CategoryRowSkeleton = () => (
  <Stack direction="row" spacing={{ xs: 2, md: 3 }} sx={{ overflow: "hidden" }}>
    {[...Array(6)].map((_, i) => (
      <Stack key={i} alignItems="center" spacing={1} sx={{ flexShrink: 0 }}>
        <Skeleton
          variant="circular"
          sx={{ width: { xs: 56, md: 88 }, height: { xs: 56, md: 88 } }}
        />
        <Skeleton variant="text" width={50} height={18} />
      </Stack>
    ))}
  </Stack>
);

// Matches TopOfferNotifyBanner's rounded icon+text strip (the "Get Groceries
// Up to X% Off?" card) that sits between the category row and the carousel.
const OfferStripSkeleton = () => (
  <Box
    sx={{
      width: "100%",
      display: "flex",
      alignItems: "center",
      gap: { xs: "6px", sm: "8px" },
      borderRadius: { xs: "12px", sm: "16px" },
      padding: { xs: "12px", sm: "16px" },
      backgroundColor: "background.paper",
    }}
  >
    <Skeleton variant="circular" width={32} height={32} sx={{ flexShrink: 0 }} />
    <Stack sx={{ flex: 1, minWidth: 0, gap: "6px" }}>
      <Skeleton variant="text" width="55%" height={18} />
      <Skeleton variant="text" width="80%" height={14} />
    </Stack>
  </Box>
);

// Matches Banners' real BannersWrapper rounded rectangle shape — one large
// visible card plus a sliver of the next one peeking at the edge, clipped by
// an overflow-hidden wrapper so it can never force a half-width overflow.
const PromoBannerRowSkeleton = () => (
  <Box sx={{ overflow: "hidden", width: "100%" }}>
    <Stack direction="row" spacing={2}>
      <Skeleton
        variant="rounded"
        sx={{
          borderRadius: "16px",
          height: 160,
          flex: { xs: "0 0 85%", sm: "1 1 0" },
        }}
      />
      <Skeleton
        variant="rounded"
        sx={{
          borderRadius: "16px",
          height: 160,
          flex: { xs: "0 0 10%", sm: "1 1 0" },
        }}
      />
    </Stack>
  </Box>
);

// Matches the "Todays Deals" horizontal product-card slider that follows the
// banner carousel — a plain rounded image block with a small add-button
// stub in the corner, same proportions as NewProductCard's image area.
const ProductCardRowSkeleton = () => (
  <Box sx={{ overflow: "hidden", width: "100%" }}>
    <Stack direction="row" spacing={{ xs: "12px", md: "20px" }}>
      {[...Array(5)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: "relative",
            flex: { xs: "0 0 46%", sm: "0 0 30%", md: "0 0 18%" },
            aspectRatio: "1 / 1",
          }}
        >
          <Skeleton
            variant="rounded"
            width="100%"
            height="100%"
            sx={{ borderRadius: "12px" }}
          />
          <Skeleton
            variant="rounded"
            sx={{
              position: "absolute",
              bottom: 9,
              right: 9,
              width: 36,
              height: 36,
              borderRadius: "8px",
            }}
          />
        </Box>
      ))}
    </Stack>
  </Box>
);

const SidebarSkeleton = () => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        position: "sticky",
        top: 85,
        borderRadius: "16px",
        backgroundColor: theme.palette.background.paper,
        boxShadow: "0px 1px 4px 0px #0000000d, 0px 1px 4px 0px #0000001a",
        py: 1.5,
        px: "16px",
      }}
    >
      <Stack spacing="14px" sx={{ mb: 2 }}>
        {[...Array(5)].map((_, i) => (
          <Stack key={i} direction="row" alignItems="center" spacing={1.5}>
            <Skeleton variant="circular" width={20} height={20} />
            <Skeleton variant="text" width="60%" height={20} />
          </Stack>
        ))}
      </Stack>
      <Skeleton variant="text" width="50%" height={26} sx={{ mb: 1.5 }} />
      <Stack spacing="14px">
        {[...Array(8)].map((_, i) => (
          <Skeleton
            key={i}
            variant="text"
            width={`${50 + (i % 3) * 20}%`}
            height={20}
          />
        ))}
      </Stack>
    </Box>
  );
};

// Desktop search banner is a tall centered hero card (ModuleSearchBanner),
// but that banner is hidden entirely on mobile (display: xs:none), so the
// mobile skeleton skips it and starts directly at the category row.
const DesktopHomeContentSkeleton = () => (
  <Stack gap={{ xs: "16px", lg: "32px" }}>
    <CustomContainer noMobilePadding>
      <Skeleton
        variant="rounded"
        width="100%"
        height={220}
        sx={{ borderRadius: "16px" }}
      />
    </CustomContainer>
    <CustomContainer>
      <CategoryRowSkeleton />
    </CustomContainer>
    <CustomContainer>
      <OfferStripSkeleton />
    </CustomContainer>
    <CustomContainer>
      <PromoBannerRowSkeleton />
    </CustomContainer>
    <CustomContainer>
      <ProductCardRowSkeleton />
    </CustomContainer>
  </Stack>
);

const MobileHomeContentSkeleton = () => (
  <Stack gap="16px">
    <CustomContainer>
      <CategoryRowSkeleton />
    </CustomContainer>
  </Stack>
);

// Shared fallback for module homes that follow the sidebar (filters +
// categories) + banner -> category -> grid layout: ecommerce (Shop),
// Grocery, Food, Pharmacy and Service. Mirrors ModuleHomeSidebarLayout's
// own grid so the real content doesn't shift when it replaces this skeleton.
// Rental, Parcel and RideShare have distinctly different layouts and use
// their own skeletons.
const ModuleHomeSkeleton = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));

  if (!isDesktop) return <MobileHomeContentSkeleton />;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "246px minmax(0, 1fr)",
        gap: "20px",
        alignItems: "start",
        width: "100%",
        maxWidth: "1320px",
        marginInline: "auto",
        mt: "24px",
        "@media (min-width:1234px) and (max-width:1340px)": {
          maxWidth: "1200px",
        },
      }}
    >
      <SidebarSkeleton />
      <Box sx={{ width: "100%", minWidth: 0, paddingInlineStart: "20px" }}>
        <DesktopHomeContentSkeleton />
      </Box>
    </Box>
  );
};

export default ModuleHomeSkeleton;
