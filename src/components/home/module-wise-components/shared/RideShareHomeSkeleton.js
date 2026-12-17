import { Skeleton as MuiSkeleton } from "@mui/material";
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

// RideShare's home layout is just a hero intro banner (stacked text+image on
// mobile, side-by-side on desktop) followed by the app-download and promo
// banner sections - no category rows or store/vehicle grids.
const RideShareHomeSkeleton = () => {
  return (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <CustomContainer>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: "16px", height: { xs: 280, md: 380 } }}
        />
      </CustomContainer>
      <CustomContainer noMobilePadding>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: "16px", height: { xs: 100, md: 160 } }}
        />
      </CustomContainer>
      <CustomContainer noMobilePadding>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: "16px", height: { xs: 100, md: 160 } }}
        />
      </CustomContainer>
    </Stack>
  );
};

export default RideShareHomeSkeleton;
