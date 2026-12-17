import { Skeleton as MuiSkeleton } from "@mui/material";
import { keyframes, styled } from "@mui/material/styles";
import { Stack } from "@mui/system";
import CustomContainer from "../../../container";
import ParcelCategoryShimmer from "../../../parcel/parcel-category/ParcelCategoryShimmer";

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

// Parcel's home layout: on desktop a tall ModuleSearchBanner hero wraps the
// pickup/drop form; on mobile only the compact form itself shows (banner
// hidden). Both are followed by the category grid.
const ParcelHomeSkeleton = () => {
  return (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <CustomContainer noMobilePadding>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: "16px", height: { xs: 140, md: 220 } }}
        />
      </CustomContainer>
      <CustomContainer>
        <ParcelCategoryShimmer />
      </CustomContainer>
    </Stack>
  );
};

export default ParcelHomeSkeleton;
