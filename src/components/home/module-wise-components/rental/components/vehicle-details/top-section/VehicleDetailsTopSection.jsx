import { Box } from "@mui/system";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setRentalSearch } from "redux/slices/rentalSearch";
import { bookableDriverTypes } from "../vehicleTripOptions";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import VehicleDetailsRentThisCar from "../VehicleDetailsRentThisCar";
import DriveSelectionSection from "./info-section/drive-selection/DriveSelectionSection";
import TripSelectionSection from "./info-section/trip-selection/TripSelectionSection";
import VehicleInfo from "./info-section/VehicleInfo";
import VehicleImageGallery from "./VehicleImageGallery";

const VehicleDetailsTopSection = ({
  vehicleDetails,
  selectedPricing,
  handleSelect,
  typeWisePrice,
  userData,
  from,
  onDriveTypeResolved,
}) => {
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  const { configData } = useSelector((state) => state.configData);
  const dispatch = useDispatch();
  const router = useRouter();
  const fromSearch = router.query?.from === "from_search";
  const [localDriveType, setLocalDriveType] = useState(null);
  const [pageTripType, setPageTripType] = useState(null);

  // Driving option shared by the drive card, the trip fares and the booking.
  // Only flows the vehicle and the platform allow are offered; coming from a
  // search its choice is used and changes are written back to it.
  const driverTypes = bookableDriverTypes(
    vehicleDetails,
    configData?.rental_trip_types
  );
  const searchedDriveType = fromSearch ? rentalSearch?.driver_type : null;
  const driveType =
    [searchedDriveType, localDriveType].find((type) =>
      driverTypes.includes(type)
    ) ?? driverTypes[0];
  // Let the page's rules and banners follow the chosen option.
  useEffect(() => {
    onDriveTypeResolved?.(driveType ?? null);
  }, [driveType, onDriveTypeResolved]);
  const handleDriveTypeChange = (next) => {
    setLocalDriveType(next);
    if (fromSearch) {
      dispatch(setRentalSearch({ ...(rentalSearch || {}), driver_type: next }));
    }
  };

  return (
    <CustomStackFullWidth
      sx={{
        backgroundColor: { xs: "transparent", md: "background.paper" },
        p: { xs: "0px", md: "20px" },
        borderRadius: "12px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { md: "flex-start" },
          gap: { xs: "16px", md: "24px" },
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: { md: "400px" },
            flexShrink: { md: 0 },
          }}
        >
          <VehicleImageGallery
            vehicleDetails={vehicleDetails}
            driveType={driveType}
          />
        </Box>
        <Box
          sx={{
            flex: { md: "1 1 0" },
            minWidth: 0,
            width: "100%",
            p: { xs: "16px", md: 0 },
            borderRadius: { xs: "12px", md: 0 },
            backgroundColor: { xs: "background.paper", md: "transparent" },
          }}
        >
          {/* Figma: 20px between groups from a search (5506-62342), 24px otherwise (5506-60222). */}
          <VehicleInfo
            vehicleDetails={vehicleDetails}
            gapBelow={fromSearch ? "20px" : "24px"}
          />
          <DriveSelectionSection
            driverTypes={driverTypes}
            driveType={driveType}
            onDriveTypeChange={handleDriveTypeChange}
            fromSearch={fromSearch}
          />
          <TripSelectionSection
            vehicleDetails={vehicleDetails}
            driveType={driveType}
            onSelectedTypeChange={setPageTripType}
          />
          <VehicleDetailsRentThisCar
            isFixed={false}
            mobileFooter
            marginTop={fromSearch ? "20px" : "24px"}
            vehicleDetails={vehicleDetails}
            typeWisePrice={typeWisePrice}
            userData={userData}
            selectedPricing={selectedPricing}
            from={from}
            driveType={driveType}
            driverTypes={driverTypes}
            pageTripType={pageTripType}
            fullWidth
          />
        </Box>
      </Box>
    </CustomStackFullWidth>
  );
};

export default VehicleDetailsTopSection;
