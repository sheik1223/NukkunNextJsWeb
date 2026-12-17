import type { TFunction } from "i18next";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { distanceUnitText } from "../utils/distanceUnit";
import {
  buildTripOptions,
  type TripLimits,
  type VehiclePricing,
} from "./vehicleTripOptions";

// "Rental Rules & Policies" on the vehicle details page, built from the vehicle
// details API (RENTAL_API_CHANGES.md §3): `other_charges`, `trip_limits`,
// `round_way_stay_charge` and the per-flow `pricing`. All of it is information
// only; the charges themselves are applied by the cart and at trip completion.

interface OtherCharges {
  customer_bears_fuel_cost?: number | boolean | null;
  customer_bears_toll_cost?: number | boolean | null;
  security_deposit_status?: number | boolean | null;
  security_deposit?: number | string | null;
  extra_time_charge_status?: number | boolean | null;
  extra_time_charge_unit?: "minute" | "hour" | string | null;
  driver_extra_time_charge?: number | string | null;
  self_extra_time_charge?: number | string | null;
}

export interface RentalRuleVehicle extends VehiclePricing {
  other_charges?: OtherCharges | null;
  trip_limits?: TripLimits | null;
}

export interface RentalRule {
  id: string;
  title: string;
  description: string;
}

export type RentalHighlightType = "fuel_included" | "deposit_required";

export interface RentalHighlight {
  type: RentalHighlightType;
  title: string;
  description: string;
}

const toNumber = (value: unknown): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const isOn = (flag: unknown) => flag === true || Number(flag) === 1;
const has = (value: unknown) =>
  value !== null && value !== undefined && value !== "";

const rangeText = (min: unknown, max: unknown, unit: string) => {
  if (has(min) && has(max)) return `${min} – ${max} ${unit}`;
  if (has(min)) return `${min}+ ${unit}`;
  return `≤ ${max} ${unit}`;
};

export const buildRentalRules = (
  vehicle: RentalRuleVehicle | null | undefined,
  t: TFunction,
  /** The driving option picked on the page; rules then cover that option only. */
  driveType?: "driver" | "self" | null,
  configData?: Parameters<typeof distanceUnitText>[0]
): { rules: RentalRule[]; highlights: RentalHighlight[] } => {
  const rules: RentalRule[] = [];
  const highlights: RentalHighlight[] = [];
  const charges = vehicle?.other_charges;
  if (!vehicle) return { rules, highlights };

  const offersDriver =
    (!driveType || driveType === "driver") &&
    buildTripOptions(vehicle, "driver").length > 0;
  const offersSelf =
    (!driveType || driveType === "self") &&
    buildTripOptions(vehicle, "self").length > 0;

  // Extra time: the rate per unit for each offered driving option.
  if (charges && isOn(charges.extra_time_charge_status)) {
    const unit = t(
      charges.extra_time_charge_unit === "hour" ? "hour" : "minute"
    );
    const rates = [
      offersDriver && toNumber(charges.driver_extra_time_charge) > 0
        ? `${getAmountWithSign(
            toNumber(charges.driver_extra_time_charge)
          )}/${unit} (${t("Driver Driven")})`
        : null,
      offersSelf && toNumber(charges.self_extra_time_charge) > 0
        ? `${getAmountWithSign(
            toNumber(charges.self_extra_time_charge)
          )}/${unit} (${t("Self Driven")})`
        : null,
    ].filter(Boolean);
    if (rates.length > 0) {
      rules.push({
        id: "extra_time",
        title: t("Extra Time"),
        description: `${t(
          "Using the vehicle beyond your booked time is charged when the trip ends:"
        )} ${rates.join(", ")}.`,
      });
    }
  }

  if (charges) {
    rules.push({
      id: "toll",
      title: t("Toll Charges"),
      description: isOn(charges.customer_bears_toll_cost)
        ? t("Tolls on the trip are paid by you and added to the final bill.")
        : t("Tolls on the trip are included in the rental fare."),
    });
    if (isOn(charges.customer_bears_fuel_cost)) {
      // Self-driven: the customer refuels as they like (QA HS-RW-045 / 049).
      rules.push(
        driveType === "self"
          ? {
              id: "fuel",
              title: t("Fuel Your Way"),
              description: t("Enjoy the freedom to refuel as you prefer."),
            }
          : {
              id: "fuel",
              title: t("Fuel Cost"),
              description: t(
                "Fuel used on the trip is paid by you and added to the final bill."
              ),
            }
      );
    }
  }

  // Provider trip limits, as the cart enforces them.
  const limits = vehicle.trip_limits;
  if (limits && isOn(limits.status)) {
    if (has(limits.min_duration) || has(limits.max_duration)) {
      rules.push({
        id: "trip_duration",
        title: t("Rental Duration"),
        description: `${t("This provider rents for")} ${rangeText(
          limits.min_duration,
          limits.max_duration,
          t("hours")
        )}.`,
      });
    }
    if (has(limits.min_distance) || has(limits.max_distance)) {
      rules.push({
        id: "trip_distance",
        title: t("Rental Distance"),
        description: `${t("This provider rents for")} ${rangeText(
          limits.min_distance,
          limits.max_distance,
          t(distanceUnitText(configData).short)
        )}.`,
      });
    }
  }

  const stayCharge = toNumber(vehicle.round_way_stay_charge);
  const offersRoundWay = buildTripOptions(vehicle, driveType ?? "driver").some(
    (o) => o.value === "round_way"
  );
  if (offersRoundWay && stayCharge > 0) {
    rules.push({
      id: "round_way_stay",
      title: t("Round Way Stay Charge"),
      description: `${t(
        "Each day between pickup and return on a round way trip costs"
      )} ${getAmountWithSign(stayCharge)}.`,
    });
  }

  if (charges && !isOn(charges.customer_bears_fuel_cost)) {
    highlights.push({
      type: "fuel_included",
      title: t("Fuel Included"),
      description: t("Enjoy your rental with no extra fuel charges."),
    });
  }

  // The security deposit applies to self-driven trips only.
  const deposit = toNumber(charges?.security_deposit);
  if (
    charges &&
    isOn(charges.security_deposit_status) &&
    deposit > 0 &&
    offersSelf
  ) {
    highlights.push({
      type: "deposit_required",
      title: t("Deposit Required"),
      description: `${t(
        "A refundable security deposit of"
      )} ${getAmountWithSign(deposit)} ${t(
        "is paid before a self-driven trip starts."
      )}`,
    });
  }

  return { rules, highlights };
};
