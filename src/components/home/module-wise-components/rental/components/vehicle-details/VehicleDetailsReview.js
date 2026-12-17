import { useMemo, useState } from "react";
import { Box } from "@mui/material";
import DetailsAndReviews from "components/product-details/details-and-reviews/DetailsAndReviews";
import { ReviewsSection } from "components/product-details/ProductReviewsSection";
import useGetVehicleReview from "../../rental-api-manage/hooks/react-query/details/useGetVehicleReview";

const REVIEWS_PAGE_LIMIT = 10;
// Reviews shown before "See More".
const REVIEWS_COLLAPSED = 5;

// Vehicle details text, then its reviews as on product pages. The rating's
// "(N Reviews)" link scrolls to `#vehicle-reviews`.
const VehicleDetailsReview = ({ vehicleDetails }) => {
  const [limit, setLimit] = useState(REVIEWS_PAGE_LIMIT);
  const { data } = useGetVehicleReview({
    productId: vehicleDetails?.id,
    offSet: 1,
    page_limits: limit,
  });
  // Vehicle reviews carry their photos as `*_full_url`.
  const reviews = useMemo(
    () =>
      (data?.reviews ?? data?.data ?? []).map((review) => ({
        ...review,
        attachment: review?.attachment_full_url ?? review?.attachment,
        reply_attachment:
          review?.reply_attachment_full_url ?? review?.reply_attachment,
      })),
    [data]
  );
  const totalCount = Number(data?.total_size) || reviews.length;

  return (
    <>
      <Box sx={{ mt: { xs: "16px", md: "24px" } }}>
        <DetailsAndReviews
          title="Vehicle Details"
          description={vehicleDetails?.description}
        />
      </Box>
      <Box sx={{ mt: reviews.length ? { xs: "16px", md: "24px" } : 0 }}>
        <ReviewsSection
          id="vehicle-reviews"
          reviews={reviews}
          storename={vehicleDetails?.provider?.name}
          collapsedCount={REVIEWS_COLLAPSED}
          totalCount={totalCount}
          // "See More" opens every review, so fetch the ones not loaded yet.
          onExpand={() => {
            if (totalCount > reviews.length) setLimit(totalCount);
          }}
        />
      </Box>
    </>
  );
};

export default VehicleDetailsReview;
