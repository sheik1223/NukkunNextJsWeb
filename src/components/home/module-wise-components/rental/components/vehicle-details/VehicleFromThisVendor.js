import { Grid, Typography } from "@mui/material";
import { Stack } from "@mui/system";
import useGetVehicleFromThisVendor from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/vehicle-from-this-vendor/useGetVehicleFromThisVendor";
import { t } from "i18next";
import CarCard from "../global/CarCard";
import CarCardSkeleton from "../global/SkeletonLoaders/CarCardSkeleton";

const VehicleFromThisVendor = ({ vehicleDetails }) => {
  const provider_id = vehicleDetails?.provider?.id;
  const handleSuccess = (response) => {
  };

  const { data, isLoading } = useGetVehicleFromThisVendor(
    handleSuccess,
    provider_id
  );

  const otherVehicles = data?.vehicles?.filter(
    (vehicle) => String(vehicle?.id) !== String(vehicleDetails?.id)
  );

  if (!isLoading && otherVehicles && otherVehicles.length === 0) {
    return null;
  }

  return (
    <Stack
      sx={{
        mt: "24px",
        p: { xs: "16px", md: "20px" },
        borderRadius: "12px",
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      <Typography
        sx={{
          fontWeight: 700,
          fontSize: { xs: "18px", md: "20px" },
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          color: (theme) => theme.palette.neutral[1050],
          mb: "16px",
        }}
      >
        {t("More From Same Provider")}
      </Typography>

      <Grid container spacing={2.5}>
        {otherVehicles?.length > 0 ? (
          <>
            {otherVehicles.slice(0, 3).map((vehicle) => (
              <Grid item xs={12} sm={6} md={4} lg={12} key={vehicle?.id}>
                <CarCard direction="row" data={vehicle} />
              </Grid>
            ))}
          </>
        ) : (
          <>
            {[...Array(3)].map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={4} lg={12} key={index}>
                  <CarCardSkeleton />
                </Grid>
              );
            })}
          </>
        )}
      </Grid>
    </Stack>
  );
};

export default VehicleFromThisVendor;
