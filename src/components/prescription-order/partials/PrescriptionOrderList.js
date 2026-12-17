import { Grid, Skeleton, Stack } from "@mui/material";
import { data_limit } from "api-manage/ApiRoutes";
import CustomEmptyResult from "components/custom-empty-result";
import CustomPagination from "components/custom-pagination";
import { CustomPaper } from "components/my-orders/order";
import nodata from "components/loyalty-points/assets/Search.svg";
import { CustomBoxFullWidth } from "styled-components/CustomStyles.style";
import PrescriptionOrderCard from "./PrescriptionOrderCard";

const Shimmer = () => (
  <CustomBoxFullWidth>
    <Grid container spacing={3}>
      {[...Array(3)].map((_, i) => (
        <Grid item xs={12} key={i}>
          <CustomPaper>
            <Stack gap="12px">
              <Skeleton variant="text" width="220px" height={28} />
              <Skeleton variant="rectangular" width="100%" height={160} />
            </Stack>
          </CustomPaper>
        </Grid>
      ))}
    </Grid>
  </CustomBoxFullWidth>
);

const PrescriptionOrderList = ({
  orders = [],
  isMock,
  isLoading,
  totalSize = 0,
  offset,
  setOffset,
}) => {
  if (isLoading) return <Shimmer />;

  if (orders.length === 0) {
    return (
      <CustomEmptyResult
        image={nodata}
        label="No Prescription Orders Found"
        width="128px"
        height="128px"
      />
    );
  }

  return (
    <Stack gap={{ xs: "16px", md: "32px" }}>
      {orders.map((order) => (
        <PrescriptionOrderCard key={order.id} order={order} isMock={isMock} />
      ))}

      {totalSize > data_limit && (
        <CustomPagination
          total_size={totalSize}
          page_limit={data_limit}
          offset={offset}
          setOffset={setOffset}
        />
      )}
    </Stack>
  );
};

export default PrescriptionOrderList;
