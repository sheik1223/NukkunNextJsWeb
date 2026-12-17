import { Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import DriveSelection from "./DriveSelection";
import { Typography } from "@mui/material";
import {
  buildTripOptions,
  selectionFromSearch,
} from "../../../vehicleTripOptions";

// `value` is the API's `driven_by`
const DRIVE_FLOWS = [
  {
    value: "driver",
    title: "Driver Driven",
    description: "Rent a vehicle with a Professional driver",
    icon: "/static/rental/driver-driven.svg",
  },
  {
    value: "self",
    title: "Self Driven",
    description: "Drive the vehicle yourself",
    icon: "/static/rental/self-driven.svg",
  },
];

/**
 * Driving option of the vehicle. Controlled by the top section, which owns the
 * selection (seeded from the search) and the flows the vehicle can be booked
 * with (`pricing.{driver|self}` + `config.rental_trip_types`).
 */
export default function DriveSelectionSection({
  driverTypes = ["driver", "self"],
  driveType,
  onDriveTypeChange,
  fromSearch = false,
  vehicleDetails,
}) {
  const { t } = useTranslation();
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  // One way / round way are driver-only (API concepts): on such a search Self
  // is shown but can't be picked, instead of silently switching the trip.
  const searchedDistanceTrip =
    fromSearch && rentalSearch?.tripType === "distance_wise";
  // From a search, the other option is offered only if this vehicle has a
  // fare for the searched trip type (QA HS-RW-096).
  const searchedType = fromSearch
    ? selectionFromSearch(rentalSearch)?.tripType
    : null;
  const supportsSearchedType = (flow) =>
    !searchedType ||
    !vehicleDetails ||
    buildTripOptions(vehicleDetails, flow).some(
      (option) => option.value === searchedType
    );

  const driveOptions = DRIVE_FLOWS.filter(({ value }) =>
    driverTypes.includes(value)
  ).map((flow) => {
    const needsDriver = searchedDistanceTrip && flow.value === "self";
    const noFare = !needsDriver && !supportsSearchedType(flow.value);
    return {
      ...flow,
      title: t(flow.title),
      description: t(flow.description),
      disabled: needsDriver || noFare,
      disabledReason: needsDriver
        ? t("One way and round way trips need a driver")
        : noFare
        ? t("Not offered for the searched trip type")
        : undefined,
    };
  });

  const selectedDrive =
    driveOptions.find(({ value }) => value === driveType) ?? driveOptions[0];

  // No bookable option at all (admin / provider turned them off).
  if (!selectedDrive)
    return (
      <Typography
        role="status"
        sx={{
          mb: { xs: "16px", md: "24px" },
          px: "12px",
          py: "10px",
          borderRadius: "8px",
          fontSize: "14px",
          color: (theme) => theme.palette.error.dangerText,
          backgroundColor: (theme) => theme.palette.error.dangerTertiary,
        }}
      >
        {t("This vehicle is not available for booking right now.")}
      </Typography>
    );

  const selection = { options: driveOptions, value: selectedDrive.value };

  return (
    <>
      {/* From a search (Figma 5506-62342) only the summary card shows, with no
          pencil: the search fixed the driving option, and Modify Search is
          where it changes. Otherwise (5506-60222) only the list. */}
      <Stack
        gap="16px"
        sx={{ mb: fromSearch ? "20px" : { xs: "16px", md: "24px" } }}
      >
        {fromSearch ? (
          <DriveSelection
            icon={selectedDrive.icon}
            title={selectedDrive.title}
            description={selectedDrive.description}
          />
        ) : (
          <DriveSelection
            variant="options"
            heading={t("Driven By")}
            {...selection}
            onChange={onDriveTypeChange}
          />
        )}
      </Stack>
    </>
  );
}
