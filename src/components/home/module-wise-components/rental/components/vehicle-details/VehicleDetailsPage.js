import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import { Box } from "@mui/material";
import { Stack } from "@mui/system";
import useScrollToTop from "api-manage/hooks/custom-hooks/useScrollToTop";
import CustomPageBreadCrumb from "components/common/CustomPageBreadCrumb";
import CustomContainer from "components/container";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import { useGetVehicleDetails } from "../../rental-api-manage/hooks/react-query/details/useGetVehicleDetails";
import PopularProviders from "../global/PopularProviders";
import VehicleDetailsReview from "./VehicleDetailsReview";
import VehicleFeatures from "./VehicleFeatures";
import VehicleFromThisVendor from "./VehicleFromThisVendor";
import VehicleRentalRules from "./VehicleRentalRules";
import VisitVendor from "./VisitVendor";
import VehicleDetailsTopSection from "./top-section/VehicleDetailsTopSection";
import { rentalSearchHref } from "../utils/rentalSearchUrl";

const VehicleDetailsPage = ({ vehicleDetailsData }) => {
  useScrollToTop();
  const { t } = useTranslation();
  const router = useRouter();
  const { id, from } = router.query;
  const { cartList } = useSelector((state) => state.cart);
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );

  const [selectedPricing, setSelectedPricing] = useState("hourly");
  const [typeWisePrice, setTypeWisePrice] = useState(null);
  // Driving option picked in the top section; rules and banners follow it.
  const [selectedDriveType, setSelectedDriveType] = useState(null);
  const { data: vehicleDetailsQuery } = useGetVehicleDetails(id, {
    enabled: !vehicleDetailsData && Boolean(id),
  });
  // From a search, ask whether the provider is open at the searched pickup
  // time (opening hours are checked at pickup only, QA HS-RW-116).
  const searchedPickup =
    from === "from_search" && rentalSearch?.selectedDate
      ? dayjs(rentalSearch.selectedDate).format("YYYY-MM-DD HH:mm:ss")
      : null;
  const { data: datedDetails } = useGetVehicleDetails(
    id,
    { enabled: Boolean(id && searchedPickup), onError: () => {} },
    searchedPickup
  );
  const baseDetails = vehicleDetailsData || vehicleDetailsQuery;
  // Without a date the API's `is_open` is about right now, which says nothing
  // about a trip that hasn't got a time yet: "closed at the selected time" may
  // only follow from a time the customer actually selected.
  const vehicleDetails = baseDetails
    ? {
        ...baseDetails,
        provider: {
          ...baseDetails.provider,
          is_open: datedDetails?.provider?.is_open,
        },
      }
    : baseDetails;

  const isProductExist = () => {
    return cartList?.carts?.find(
      (item) => item.vehicle?.id === vehicleDetails?.id
    );
  };

  const priceForType = (tripType) => {
    if (tripType === "hourly") return vehicleDetails?.hourly_price;
    if (tripType === "distance_wise") return vehicleDetails?.distance_price;
    if (tripType === "day_wise") return vehicleDetails?.day_wise_price;
    return null;
  };

  useEffect(() => {
    if (!vehicleDetails) return;

    // When the user arrived from the search flow, the search-bar trip type
    // drives both the selected pricing and the per-unit price — regardless
    // of whether this vehicle is already in the cart.
    if (from === "from_search" && rentalSearch?.tripType) {
      const tripType = rentalSearch.tripType;
      setSelectedPricing(tripType);
      setTypeWisePrice(priceForType(tripType));
      return;
    }

    if (isProductExist()) {
      const rentalType = cartList?.user_data?.rental_type;
      setTypeWisePrice(priceForType(rentalType));
      setSelectedPricing(rentalType);
    } else if (rentalSearch) {
      setSelectedPricing(rentalSearch?.tripType);
    } else {
      setSelectedPricing(null);
    }
  }, [rentalSearch?.tripType, cartList, from, vehicleDetails]);

  if (!vehicleDetails) {
    return null;
  }
  const moduleParam =
    typeof router.query.module === "string" ? router.query.module : "rental";
  const homeHref = `/home?module=${moduleParam}`;
  const providerName =
    vehicleDetails?.provider?.name ??
    vehicleDetails?.provider_name ??
    vehicleDetails?.vendor_name;
  const providerId =
    vehicleDetails?.provider?.id ?? vehicleDetails?.provider_id;
  const providerHref = providerId
    ? `/rental/provider/${providerId}?module=${moduleParam}`
    : undefined;

  const breadcrumbItems = [
    {
      key: "home",
      label: t("Home"),
      icon: <HomeOutlinedIcon style={{ fontSize: "14px" }} />,
      onRedirect: homeHref,
    },
    // From search: Home > Search > vehicle; Search reopens the same results
    // (the search lives in the store) (QA HS-RW-042).
    ...(from === "from_search"
      ? [
          {
            key: "search",
            label: t("Search"),
            onRedirect: rentalSearchHref(moduleParam, rentalSearch),
          },
        ]
      : providerName
      ? [
          {
            key: "provider",
            label: providerName,
            ...(providerHref ? { onRedirect: providerHref } : {}),
          },
        ]
      : []),
    {
      key: "vehicle",
      label: vehicleDetails?.name,
    },
  ];

  return (
    <CustomContainer>
      <CustomStackFullWidth>
        <Box
          sx={{
            mt: { xs: "16px", md: "calc(24px - (5.4rem - 64px))" },
            mb: "12px",
          }}
        >
          <CustomPageBreadCrumb items={breadcrumbItems} />
        </Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", lg: "row" },
            alignItems: { lg: "flex-start" },
            gap: "32px",
          }}
        >
          <Box sx={{ flex: { lg: "1 1 0" }, minWidth: 0, width: "100%" }}>
            <Stack sx={{ position: "sticky", top: "100px" }}>
              <VehicleDetailsTopSection
                vehicleDetails={vehicleDetails}
                onDriveTypeResolved={setSelectedDriveType}
                // handleSelect={handleSelect}
                selectedPricing={selectedPricing}
                tripHours={rentalSearch?.duration}
                typeWisePrice={typeWisePrice}
                userData={cartList?.carts?.length > 0 && cartList?.user_data}
                from={from}
                rentalSearch={rentalSearch}
              />
              <VehicleDetailsReview
                vehicleDetails={vehicleDetails}
                borderRadius="10px"
              />
              <VehicleFeatures
                vehicleDetails={vehicleDetails}
                sx={{ mt: { xs: "16px", md: "24px" } }}
              />
              <VehicleRentalRules
                vehicleDetails={vehicleDetails}
                driveType={selectedDriveType}
                sx={{ mt: { xs: "16px", md: "24px" } }}
              />
            </Stack>
          </Box>
          <Box
            sx={{
              width: "100%",
              maxWidth: { lg: "416px" },
              flexShrink: { lg: 0 },
            }}
          >
            <Stack sx={{ position: "sticky", top: "100px" }}>
              <VisitVendor vehicleDetails={vehicleDetails} />
              <VehicleFromThisVendor vehicleDetails={vehicleDetails} />
            </Stack>
          </Box>
        </Box>

        <Box
          sx={{
            mt: { xs: "24px", md: "40px" },
            mb: { xs: "24px", md: "40px" },
          }}
        >
          <PopularProviders />
        </Box>
      </CustomStackFullWidth>
    </CustomContainer>
  );
};

export default VehicleDetailsPage;
