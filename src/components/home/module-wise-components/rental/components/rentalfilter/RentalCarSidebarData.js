import React, { useEffect, useState } from "react";
import { Box, Button, Grid, Skeleton, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useInView } from "react-intersection-observer";
import { CustomBoxFullWidth } from "styled-components/CustomStyles.style";
import EmptySearchResults from "components/EmptySearchResults";
import DotSpin from "components/DotSpin";
import CarCard from "../global/CarCard";
import RentalModifySearchDrawer from "../vehicle-search/RentalModifySearchDrawer";

// Figma 5506-59497: four "Vehicle Card V2" per row with 20px gaps.
const GRID_ITEM = { xs: 12, sm: 6, md: 4, lg: 3 };
const SKELETON_COUNT = 8;

const VehicleCardSkeleton = () => (
  <Stack sx={{ gap: "8px" }}>
    <Skeleton variant="rounded" height={136} sx={{ borderRadius: "12px" }} />
    <Skeleton variant="text" width="60%" />
    <Skeleton variant="text" width="80%" />
    <Skeleton variant="text" width="50%" />
  </Stack>
);

const RentalCarSidebarData = ({
  data,
  isFetching,
  setInViewport,
  from,
  onClearFilters,
}) => {
  const [modifyOpen, setModifyOpen] = useState(false);
  const { t } = useTranslation();
  const { ref, inView } = useInView();

  useEffect(() => {
    setInViewport?.(inView);
  }, [inView, setInViewport]);

  const total = data?.pages?.[0]?.total_size;
  const vehicles = data?.pages?.flatMap((page) => page?.vehicles || []) || [];
  const initialLoading = !data && isFetching;

  return (
    <CustomBoxFullWidth sx={{ pb: "40px" }}>
      {initialLoading ? (
        <Grid container spacing={2.5}>
          {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <Grid item key={index} {...GRID_ITEM}>
              <VehicleCardSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : data && total === 0 ? (
        <Box sx={{ pt: "20px", mt: { xs: 0, md: "60px" } }}>
          <EmptySearchResults isRental text="Rental Car Not Found!" />
          {/* No match: change the search, or drop the filters (QA HS-RW-019). */}
          <Stack direction="row" justifyContent="center" gap={1.5} mt={2}>
            {from === "from_search" && (
              <Button variant="contained" onClick={() => setModifyOpen(true)}>
                {t("Modify Search")}
              </Button>
            )}
            {onClearFilters && (
              <Button variant="outlined" onClick={onClearFilters}>
                {t("Clear filters")}
              </Button>
            )}
          </Stack>
          <RentalModifySearchDrawer
            open={modifyOpen}
            onClose={() => setModifyOpen(false)}
          />
        </Box>
      ) : (
        <Grid container spacing={2.5}>
          {vehicles.map((vehicle) => (
            <Grid item key={vehicle.id} {...GRID_ITEM}>
              <CarCard data={vehicle} from={from} fullWidth />
            </Grid>
          ))}
        </Grid>
      )}
      {!initialLoading && isFetching && (
        <Stack alignItems="center" mt={5}>
          <DotSpin />
        </Stack>
      )}
      <Stack alignItems="center" ref={ref} />
    </CustomBoxFullWidth>
  );
};

export default RentalCarSidebarData;
