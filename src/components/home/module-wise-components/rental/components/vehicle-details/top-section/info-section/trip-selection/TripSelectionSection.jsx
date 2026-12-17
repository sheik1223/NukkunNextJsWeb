import { Stack } from "@mui/material";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { setRentalSearch } from "redux/slices/rentalSearch";
import { distanceUnitText } from "../../../../utils/distanceUnit";
import {
  buildTripOptions,
  computeTripFare,
  isDistanceTrip,
  searchPatchFor,
  selectionFromSearch,
} from "../../../vehicleTripOptions";
import TripSelection from "./TripSelection";
import TripSelectionModal from "./TripSelectionModal";

// How each trip type looks and is measured. Keys are the search form's trip types.
// `amount` is the starting length (hours/days/months) or distance (platform
// unit, km or mi; `subtitle` and `hint` for those come from `distanceUnitText`);
// `step` is how much the edit modal's - / + changes it.
const TRIP_TYPES = {
  hourly: {
    title: "Hour Wise",
    tripTitle: "Hour Wise Trip",
    subtitle: "Fare Per Hour",
    hint: "Your trip fare will be calculated based on per hour",
    unit: "hour",
    amount: 4,
    step: 1,
  },
  day_wise: {
    title: "Day Wise",
    tripTitle: "Day Wise Trip",
    subtitle: "Fare Per Day",
    hint: "Your trip fare will be calculated based on per day",
    unit: "day",
    amount: 1,
    step: 1,
  },
  month_wise: {
    title: "Month Wise",
    tripTitle: "Month Wise Trip",
    subtitle: "Fare Per Month",
    hint: "Your trip fare will be calculated based on per month",
    unit: "month",
    amount: 1,
    step: 1,
  },
  one_way: {
    title: "One Way",
    tripTitle: "One Way Trip",
    unit: "km",
    amount: 4,
    step: 1,
  },
  round_way: {
    title: "Round Way",
    tripTitle: "Round Way Trip",
    unit: "km",
    amount: 4,
    step: 1,
  },
};

export default function TripSelectionSection({
  vehicleDetails,
  driveType = "driver",
  onSelectedTypeChange,
}) {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const router = useRouter();
  const rentalSearch = useSelector(
    (state) => state?.rentalSearch?.rentalSearch
  );
  const { configData } = useSelector((state) => state.configData);
  const distanceText = distanceUnitText(configData);
  const [tripType, setTripType] = useState(null);
  const [amounts, setAmounts] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Coming from the search, the search (kept in the store) is the selection:
  // it seeds the trip type and length here, and edits are written back so
  // "Rent This Car" books exactly what is shown.
  const fromSearch = router.query?.from === "from_search";
  const searched = fromSearch ? selectionFromSearch(rentalSearch) : null;

  // Rates follow the selected driving option (`pricing.driver` / `pricing.self`).
  const tripOptions = buildTripOptions(vehicleDetails, driveType).map(
    (option) => ({
      ...(isDistanceTrip(option.value)
        ? { subtitle: distanceText.fareTitle, hint: distanceText.fareHint }
        : {}),
      ...TRIP_TYPES[option.value],
      ...option,
    })
  );

  // Searched type first, then a local pick, then the first offered type.
  const currentType = searched ? searched.tripType : tripType;
  const selected =
    tripOptions.find(({ value }) => value === currentType) ?? tripOptions[0];

  const selectedValue = selected?.value ?? null;
  // The top section passes the picked type on to the Trip Information panel.
  useEffect(() => {
    onSelectedTypeChange?.(selectedValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedValue]);

  if (!selected) return null;

  const isDistance = selected.unit === "km";
  const searchedAmount =
    searched?.tripType === selected.value ? searched.amount : null;
  const amount = amounts[selected.value] ?? searchedAmount ?? selected.amount;
  // A searched route fixes the distance; only lengths of time are editable then.
  const canEdit = !(fromSearch && isDistance && searchedAmount != null);

  const writeToSearch = (nextType, nextAmount) => {
    if (!fromSearch) return;
    dispatch(
      setRentalSearch({
        ...(rentalSearch || {}),
        ...searchPatchFor(
          nextType,
          isDistanceTrip(nextType) ? null : nextAmount
        ),
      })
    );
  };

  const handleTypeChange = (next) => {
    setTripType(next);
    const option = tripOptions.find(({ value }) => value === next);
    writeToSearch(next, amounts[next] ?? option?.amount ?? null);
  };

  const handleAmountChange = (next) => {
    setAmounts((current) => ({ ...current, [selected.value]: next }));
    writeToSearch(selected.value, next);
  };

  const fare = computeTripFare(vehicleDetails, selected, amount, {
    driverType: driveType,
    stayDays: searched?.tripType === "round_way" ? searched.stayDays : 0,
  });

  const formatAmount = (unit, count) =>
    ({
      hour: `${count} ${t("hr")}`,
      day: `${count} ${t(count === 1 ? "day" : "days")}`,
      month: `${count} ${t(count === 1 ? "month" : "months")}`,
      // The searched route is exact; show it to two decimals like checkout.
      km: `${Math.round(count * 100) / 100} ${t(distanceText.short)}`,
    }[unit]);

  const modalUnitLabel = {
    hour: t("Hours"),
    day: t("Days"),
    month: t("Months"),
    km: t(distanceText.plural),
  };

  return (
    <>
      {/* From a search only the trip summary shows (Figma 5506-62342);
          otherwise only the "Trip Type" slider (5506-60222). */}
      <Stack gap="16px">
        {fromSearch ? (
          <TripSelection
            title={t(selected.tripTitle)}
            fare={getAmountWithSign(fare.total)}
            originalFare={
              fare.original ? getAmountWithSign(fare.original) : null
            }
            metricLabel={t(isDistance ? "Distance" : "Duration")}
            metricValue={formatAmount(selected.unit, amount)}
            onEdit={canEdit ? () => setIsModalOpen(true) : undefined}
          />
        ) : (
          <TripSelection
            variant="options"
            heading={t("Trip Type")}
            options={tripOptions.map((option) => ({
              value: option.value,
              title: t(option.title),
              subtitle: t(option.subtitle),
              price: getAmountWithSign(option.unitPrice),
              originalPrice: option.originalUnitPrice
                ? getAmountWithSign(option.originalUnitPrice)
                : null,
            }))}
            value={selected.value}
            onChange={handleTypeChange}
          />
        )}
      </Stack>
      <TripSelectionModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={t(selected.tripTitle)}
        subtitle={t(selected.hint)}
        label={t(isDistance ? "Trip Distance" : "Trip Duration")}
        unit={modalUnitLabel[selected.unit]}
        step={selected.step}
        value={amount}
        onConfirm={handleAmountChange}
      />
    </>
  );
}
