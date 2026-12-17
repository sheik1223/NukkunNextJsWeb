import React from "react";
import { Box } from "@mui/material";
import RentalFilterLayout from "../global/RentalFilterLayout";
import RentalSearchSummaryCard, {
  useFromCategory,
} from "./RentalSearchSummaryCard";
import RentalSearchMobileHeader from "./RentalSearchMobileHeader";
import { search_api } from "components/home/module-wise-components/rental/rental-api-manage/ApiRoutes";
import useScrollToTop from "api-manage/hooks/custom-hooks/useScrollToTop";
import CustomContainer from "components/container";

// Figma 5506-59477: search summary card, results header, four-column grid.
// Phones (Figma 5506-126748): the summary moves into the sticky page header.
const VehicleSearchPage = () => {
  useScrollToTop();
  const fromCategory = useFromCategory();

  return (
    <Box>
      <RentalSearchMobileHeader />
      {!fromCategory && (
        <CustomContainer
          sx={{ display: { xs: "none", md: "block" }, mt: "24px" }}
        >
          <RentalSearchSummaryCard />
        </CustomContainer>
      )}
      <RentalFilterLayout api_endpoint={search_api} />
    </Box>
  );
};

export default VehicleSearchPage;
