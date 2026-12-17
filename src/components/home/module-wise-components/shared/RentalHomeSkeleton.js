import { Skeleton as MuiSkeleton } from "@mui/material";
import { keyframes, styled } from "@mui/material/styles";
import { Stack } from "@mui/system";
import CustomContainer from "../../../container";
import Shimmer from "../../stores-with-filter/Shimmer";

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

// Rental's home layout: image hero with the overlapping search card, a promo
// banner, a vehicle-category slider, then a trending/top-rated vehicle grid.
const RentalHomeSkeleton = () => {
  return (
    <Stack gap={{ xs: "16px", lg: "32px" }}>
      <CustomContainer noMobilePadding>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: { xs: 0, md: "16px" }, height: { xs: 460, md: 402 } }}
        />
      </CustomContainer>
      <CustomContainer>
        <Stack direction="row" spacing={2} sx={{ overflow: "hidden" }}>
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              sx={{
                borderRadius: "12px",
                flexShrink: 0,
                width: { xs: 140, md: 180 },
                height: { xs: 110, md: 130 },
              }}
            />
          ))}
        </Stack>
      </CustomContainer>
      <CustomContainer>
        <Skeleton
          variant="rounded"
          width="100%"
          sx={{ borderRadius: "16px", height: { xs: 160, md: 212 } }}
        />
      </CustomContainer>
      <CustomContainer>
        <Shimmer count={8} />
      </CustomContainer>
    </Stack>
  );
};

export default RentalHomeSkeleton;
