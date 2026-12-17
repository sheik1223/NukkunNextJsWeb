import {
  Box,
  IconButton,
  Link as MuiLink,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import CustomImageContainerJs from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { chargedDistance, roundWayStayCharge } from "../checkoutHeplerFunction";
import {
  fromApiTripType,
  hasFlowPricing,
  type VehiclePricing,
} from "../../vehicle-details/vehicleTripOptions";
import { useSelector } from "react-redux";
import Link from "next/link";
import { useFixedBarClearance } from "../../utils/useFixedBarClearance";
import { useState } from "react";
import type { FC, ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";

const CustomImageContainer = CustomImageContainerJs as unknown as FC<any>;

interface CartVehicle {
  name?: string;
  round_way_stay_charge?: number | string;
  thumbnail_full_url?: string;
  hourly_price?: number | string;
  day_wise_price?: number | string;
  distance_price?: number | string;
  driver_discount?: number | string;
  driver_discount_type?: string;
  self_discount?: number | string;
  self_discount_type?: string;
  pricing?: Partial<
    Record<
      "driver" | "self",
      { types?: { trip_type?: string; price?: number | string }[] }
    >
  >;
}

interface CartLine {
  id?: number;
  quantity?: number;
  price?: number | string;
  vehicle?: CartVehicle;
}

interface CartUserData {
  rental_type?: string;
  driven_by?: string | null;
  pickup_time?: string | null;
  return_at?: string | null;
  duration?: number | string | null;
  estimated_hours?: number | string | null;
  distance?: number | string | null;
}

interface Props {
  carts?: CartLine[];
  userData?: CartUserData | null;
  tripCost: number;
  tripDiscount: number;
  couponDiscount?: number;
  proDiscount?: number;
  taxAmount?: number;
  taxIncluded?: boolean;
  additionalCharge?: number;
  totalPrice: number;
  isLoading?: boolean;
  /** The amounts are still being worked out; Confirm waits for them. */
  billLoading?: boolean;
  /** The cart can't be booked; the amounts may still show (a held bill). */
  confirmDisabled?: boolean;
  onConfirm: () => void;
  /** Extra notes shown above the terms (cashback offer, …). */
  children?: ReactNode;
}

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const UNIT_SUFFIX: Record<string, string> = {
  hourly: "hr",
  day_wise: "day",
  monthly: "month",
};

// Rate per unit before the discount, and the units the line is charged for.
// The rate comes from the booked option's own fares (`pricing.{driver|self}`,
// API §3); the old flat fields mirror driver rates only (QA HS-RW-060).
const lineRate = (line: CartLine, userData: CartUserData) => {
  const type = userData.rental_type ?? "hourly";
  const vehicle = line.vehicle ?? {};
  const drivenBy = userData.driven_by === "self" ? "self" : "driver";
  const duration = toNumber(userData.duration);
  const hours = toNumber(userData.estimated_hours);
  const flowRate = toNumber(
    vehicle.pricing?.[drivenBy]?.types?.find((row) => row?.trip_type === type)
      ?.price
  );
  const legacy = (value: unknown) =>
    drivenBy === "driver" ? toNumber(value) : 0;
  if (type === "hourly")
    return {
      rate: flowRate || legacy(vehicle.hourly_price),
      units: duration || hours,
    };
  if (type === "day_wise")
    return {
      rate: flowRate || legacy(vehicle.day_wise_price),
      units: duration || hours / 24,
    };
  if (type === "monthly") return { rate: flowRate, units: duration };
  return {
    rate: flowRate || legacy(vehicle.distance_price),
    units: chargedDistance(userData.distance),
  };
};

// The booked option's discounted rate per unit, as the search card, the
// vehicle page and the trip's Vehicle Info card show it (e.g. round way
// ৳2.00 → ৳1.80 /mi at 10% off). Dividing the line price by the units instead
// is wrong whenever the line holds more than rate × units, e.g. a round-way
// stay charge that the percent discount also covers. Null on older backends
// without per-flow pricing.
const flowUnitPrice = (
  line: CartLine,
  userData: CartUserData
): number | null => {
  const vehicle = line.vehicle as VehiclePricing | undefined;
  if (!hasFlowPricing(vehicle)) return null;
  const tripType = fromApiTripType(userData.rental_type ?? "hourly");
  if (!tripType) return null;
  const drivenBy = userData.driven_by === "self" ? "self" : "driver";
  const flow = vehicle?.pricing?.[drivenBy];
  const row = flow?.types?.find(
    (type) => fromApiTripType(type.trip_type) === tripType
  );
  const price = toNumber(row?.price);
  if (!row || price <= 0) return null;
  if (row.discounted_price != null && row.discounted_price !== "") {
    return toNumber(row.discounted_price);
  }
  // A row without its own discounted price: the option's percent discount.
  // A fixed amount is off the whole trip (its own Trip Discount row).
  const discount = toNumber(flow?.discount);
  return flow?.discount_type === "percent" && discount > 0
    ? Math.max(0, price - (price * discount) / 100)
    : price;
};

// `get-cart` normally returns a trimmed vehicle without `pricing`. In that
// case, recover the displayed rate from the server-priced cart line instead
// of using the legacy flat vehicle rates (which only mirror driver defaults).
const lineUnitPrices = (
  line: CartLine,
  userData: CartUserData,
  units: number
): { price: number; discountedPrice: number } | null => {
  if (line.price == null || units <= 0) return null;

  const discounted = Number(line.price);
  if (!Number.isFinite(discounted)) return null;

  const quantity = toNumber(line.quantity) || 1;
  const vehicle = line.vehicle ?? {};
  const drivenBy = userData.driven_by === "self" ? "self" : "driver";
  const discountType = vehicle[`${drivenBy}_discount_type`];
  const discount = toNumber(vehicle[`${drivenBy}_discount`]);

  let saved = 0;
  if (discountType === "percent" && discount > 0 && discount < 100) {
    saved = (discounted * discount) / (100 - discount);
  } else if (
    (discountType === "amount" || discountType === "fixed") &&
    discount > 0
  ) {
    saved = discount * quantity;
  }

  const lineCost = discounted + saved;
  const stayPerVehicle =
    toNumber(roundWayStayCharge(line, userData)) / quantity;
  const price = Math.max(0, (lineCost / quantity - stayPerVehicle) / units);
  const paidShare = lineCost > 0 ? discounted / lineCost : 1;

  return {
    price,
    discountedPrice: price * paidShare,
  };
};

/** Billing sidebar of the rental checkout (Figma 5506-63313). */
const RentalCheckoutBilling = ({
  carts,
  userData,
  tripCost,
  tripDiscount,
  couponDiscount = 0,
  proDiscount = 0,
  taxAmount = 0,
  taxIncluded = false,
  additionalCharge = 0,
  totalPrice,
  isLoading = false,
  billLoading = false,
  confirmDisabled = false,
  onConfirm,
  children,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const textDefault = theme.palette.neutral[1050];
  const textSecondary = theme.palette.customColor.textSecondary;
  const { configData } = useSelector((state: any) => state.configData);
  const suffix = UNIT_SUFFIX[userData?.rental_type ?? ""];
  const unit = suffix ? t(suffix) : configData?.distance_unit_label || t("km");

  // The site footer keeps clear of the fixed phone bar, so the page needs no
  // blank space of its own above the footer.
  const mobileBarRef = useFixedBarClearance();
  // Phones can fold the line items away; the total stays in view.
  const [summaryOpen, setSummaryOpen] = useState(true);

  // The cart line prices include the round-way stay charge; phones list it on
  // its own row, so it is taken out of the Trip Cost shown above it.
  const stayCharge = (carts ?? []).reduce(
    (sum, line) => sum + toNumber(roundWayStayCharge(line, userData)),
    0
  );
  const showStay = stayCharge > 0 && tripCost >= stayCharge;
  const additionalChargeLabel = configData?.additional_charge_name
    ? t(configData.additional_charge_name)
    : t("Additional Charges");

  const rows: {
    key: string;
    label: string;
    amount: number;
    sign?: "+" | "-";
    bold?: boolean;
    show: boolean;
  }[] = [
    {
      key: "cost",
      label: t("Trip Cost"),
      amount: showStay ? tripCost - stayCharge : tripCost,
      bold: true,
      show: true,
    },
    {
      key: "stay",
      label: t("Stay Charge"),
      amount: stayCharge,
      sign: "+" as const,
      show: showStay,
    },
    {
      key: "discount",
      label: t("Trip Discount"),
      amount: Math.min(tripDiscount, tripCost),
      sign: "-" as const,
      show: true,
    },
    {
      key: "coupon",
      label: t("Coupon Discount"),
      amount: couponDiscount,
      sign: "-" as const,
      show: couponDiscount > 0,
    },
    {
      key: "pro",
      label: t("Pro Discount"),
      amount: proDiscount,
      sign: "-" as const,
      show: proDiscount > 0,
    },
    {
      key: "tax",
      label: taxIncluded ? `${t("VAT/TAX")} (${t("Included")})` : t("VAT/TAX"),
      amount: taxAmount,
      sign: taxIncluded ? undefined : ("+" as const),
      show: taxAmount > 0,
    },
    {
      key: "charges",
      label: additionalChargeLabel,
      amount: additionalCharge,
      sign: "+" as const,
      show: additionalCharge > 0,
    },
  ].filter((row) => row.show);

  // "+ ₺5" on wide screens, "(+) ₺5" on phones.
  const amountText = (row: { amount: number; sign?: "+" | "-" }) => (
    <>
      {row.sign && (
        <>
          <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
            {row.sign}{" "}
          </Box>
          <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>
            ({row.sign}){" "}
          </Box>
        </>
      )}
      {getAmountWithSign(row.amount)}
    </>
  );

  // Before every discount, for the struck-through total.
  const totalBeforeDiscounts =
    tripCost + (taxIncluded ? 0 : taxAmount) + additionalCharge;

  const policyLink = (href: string, label: string) => (
    <Link href={href} passHref legacyBehavior>
      <MuiLink
        target="_blank"
        rel="noopener noreferrer"
        underline="always"
        sx={{ color: textDefault, textDecorationColor: "currentColor" }}
      >
        {label}
      </MuiLink>
    </Link>
  );

  const policyNote = (
    <Box
      sx={{
        px: { xs: "16px", md: "12px" },
        py: { xs: "12px", md: "8px" },
        borderRadius: { xs: "16px", md: "8px" },
        backgroundColor: theme.palette.warning.lighter,
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "14px", md: "12px" },
          lineHeight: 1.3,
          color: { xs: textDefault, md: textSecondary },
          "& a": { fontWeight: { xs: 600, md: 400 } },
        }}
      >
        {t("By continuing, you will agree with")}{" "}
        {policyLink("/privacy-policy", t("Privacy Policy"))},{" "}
        {policyLink("/terms-and-conditions", t("Terms & Conditions"))}{" "}
        {t("and")} {policyLink("/refund-policy", t("Refund Policy"))}
      </Typography>
    </Box>
  );

  const mobilePolicyNote = (
    <Box
      sx={{
        px: "16px",
        py: "12px",
        borderRadius: "16px",
        backgroundColor: theme.palette.warning.lighter,
      }}
    >
      <Typography
        sx={{ fontSize: "14px", lineHeight: 1.3, color: textDefault }}
      >
        {t("By placing the booking you are agreed to the")}{" "}
        {policyLink("/terms-and-conditions", t("Terms and conditions"))}
      </Typography>
    </Box>
  );

  // Total and Confirm Booking: the card's footer on wide screens, a bar fixed
  // to the bottom on phones (Figma 5506-128591 has no footer in the card).
  const totalLabel = (sx?: Record<string, unknown>) => (
    <Typography
      sx={{ fontSize: "14px", lineHeight: 1.3, color: textDefault, ...sx }}
    >
      {t("Total")}
    </Typography>
  );
  const totalBefore = !billLoading &&
    totalBeforeDiscounts - totalPrice > 0.005 && (
      <Typography
        sx={{
          fontSize: "14px",
          lineHeight: 1.2,
          letterSpacing: "-0.42px",
          textDecoration: "line-through",
          color: textSecondary,
        }}
      >
        {getAmountWithSign(totalBeforeDiscounts)}
      </Typography>
    );
  const totalAmount = billLoading ? (
    <Skeleton variant="text" width={90} sx={{ fontSize: "18px" }} />
  ) : (
    <Typography
      sx={{
        fontSize: "18px",
        fontWeight: 700,
        lineHeight: 1.1,
        letterSpacing: "-0.54px",
        color: textDefault,
      }}
    >
      {getAmountWithSign(totalPrice)}
    </Typography>
  );

  const actionBar = (
    sx: Record<string, unknown>,
    // Phones: the total on the left and the button on its right.
    { compact = false, barRef }: { compact?: boolean; barRef?: Ref<HTMLDivElement> } = {}
  ) => (
    <Stack
      ref={barRef}
      direction={compact ? "row" : "column"}
      alignItems={compact ? "center" : "stretch"}
      justifyContent="space-between"
      gap="12px"
      sx={{
        px: "16px",
        pt: "16px",
        pb: "20px",
        borderTop: `1px solid ${theme.palette.customColor.tagBg}`,
        backgroundColor: theme.palette.background.paper,
        ...sx,
      }}
    >
      {compact ? (
        <Stack gap="4px" sx={{ minWidth: 0 }}>
          {totalLabel()}
          <Stack direction="row" alignItems="center" flexWrap="wrap" columnGap="4px">
            {totalAmount}
            {totalBefore}
          </Stack>
        </Stack>
      ) : (
        <Stack direction="row" alignItems="center" gap="4px">
          {totalLabel({ flex: 1 })}
          {totalBefore}
          {totalAmount}
        </Stack>
      )}
      <LoadingButton
        variant="contained"
        fullWidth={!compact}
        loading={isLoading}
        disabled={
          !carts?.length || billLoading || confirmDisabled
        }
        onClick={onConfirm}
        sx={{
          height: "44px",
          flexShrink: 0,
          whiteSpace: "nowrap",
          px: "20px",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.42px",
          textTransform: "capitalize",
          boxShadow: "none",
          "&:hover": { boxShadow: "none" },
        }}
      >
        {t("Confirm Booking")}
      </LoadingButton>
    </Stack>
  );

  return (
    <>
      <Stack
        sx={{
          width: "100%",
          overflow: "hidden",
          borderRadius: "16px",
          backgroundColor: theme.palette.background.paper,
          boxShadow: {
            xs: "none",
            md: `0px 0px 16px -1px ${alpha(theme.palette.common.black, 0.1)}`,
          },
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: "20px", pt: "16px", pb: "4px" }}
        >
          <Typography
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.54px",
              color: textDefault,
            }}
          >
            <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
              {t("Billing")}
            </Box>
            <Box component="span" sx={{ display: { xs: "inline", md: "none" } }}>
              {t("Billing Summary")}
            </Box>
          </Typography>
          <IconButton
            size="small"
            aria-label={t("Billing Summary")}
            aria-expanded={summaryOpen}
            onClick={() => setSummaryOpen((open) => !open)}
            sx={{ display: { xs: "inline-flex", md: "none" }, color: textDefault }}
          >
            <ExpandLessRoundedIcon
              sx={{
                transition: "transform 0.2s",
                transform: summaryOpen ? "none" : "rotate(180deg)",
              }}
            />
          </IconButton>
        </Stack>

        <Stack
          gap="16px"
          sx={{
            px: { xs: "16px", md: "20px" },
            pt: { xs: "16px", md: "24px" },
            pb: { xs: "20px", md: "16px" },
          }}
        >
          <Stack gap="24px">
            <Stack gap="16px">
              {!carts && <Skeleton variant="rounded" height={50} />}
              {carts?.map((line, index) => {
                const { rate: listedRate, units } = lineRate(
                  line,
                  userData ?? {}
                );
                const quantity = toNumber(line.quantity) || 1;
                const quotedUnitPrice = flowUnitPrice(line, userData ?? {});
                const derived =
                  quotedUnitPrice == null
                    ? lineUnitPrices(line, userData ?? {}, units)
                    : null;
                const lineUnits = units * quantity;
                const fallbackRate =
                  listedRate ||
                  (lineUnits > 0
                    ? (carts?.length === 1 && tripCost > 0
                        ? tripCost - roundWayStayCharge(line, userData)
                        : toNumber(line.price)) / lineUnits
                    : 0);
                const rate = derived?.price ?? fallbackRate;
                const unitPrice =
                  quotedUnitPrice ?? derived?.discountedPrice ?? rate;
                const showOriginal = rate > 0 && rate - unitPrice > 0.005;
                return (
                  <Stack
                    key={line.id ?? index}
                    direction="row"
                    alignItems="center"
                    gap="8px"
                  >
                    <Box
                      sx={{
                        width: 70,
                        height: 50,
                        flexShrink: 0,
                        borderRadius: "8px",
                        overflow: "hidden",
                      }}
                    >
                      <CustomImageContainer
                        src={line.vehicle?.thumbnail_full_url}
                        alt={line.vehicle?.name}
                        width="70px"
                        height="50px"
                        objectfit="cover"
                      />
                    </Box>
                    <Stack gap="4px" flex={1} minWidth={0}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: "14px",
                          lineHeight: 1.2,
                          letterSpacing: "-0.42px",
                          color: textDefault,
                        }}
                      >
                        {line.vehicle?.name}
                      </Typography>
                      <Stack
                        direction="row"
                        alignItems="center"
                        flexWrap="wrap"
                        columnGap="4px"
                        rowGap="2px"
                      >
                        {/* The original rate struck through, then the
                            discounted rate and its unit. */}
                        {showOriginal && (
                          <Typography
                            sx={{
                              fontSize: "12px",
                              lineHeight: 1.3,
                              textDecoration: "line-through",
                              color: textSecondary,
                            }}
                          >
                            {getAmountWithSign(rate)}
                          </Typography>
                        )}
                        <Typography
                          sx={{
                            fontSize: "14px",
                            fontWeight: 700,
                            lineHeight: 1.1,
                            letterSpacing: "-0.42px",
                            color: textDefault,
                          }}
                        >
                          {getAmountWithSign(unitPrice)}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "12px",
                            lineHeight: 1.3,
                            color: textSecondary,
                          }}
                        >
                          /{unit}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Box
                      sx={{
                        minWidth: 32,
                        height: 30,
                        px: "6px",
                        alignSelf: "flex-start",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: theme.palette.background.secondary,
                        fontSize: "16px",
                        fontWeight: 700,
                        lineHeight: 1.1,
                        color: textDefault,
                      }}
                    >
                      {quantity}
                    </Box>
                  </Stack>
                );
              })}
            </Stack>

            <Box
              sx={{
                display: { xs: "none", md: "block" },
                height: "1px",
                backgroundColor: theme.palette.background.secondary,
              }}
            />

            <Stack
              gap="12px"
              sx={{ display: { xs: summaryOpen ? "flex" : "none", md: "flex" } }}
            >
              {billLoading &&
                [0, 1, 2].map((row) => (
                  <Skeleton key={row} variant="text" sx={{ fontSize: "14px" }} />
                ))}
              {!billLoading && rows.map((row) => (
                <Stack
                  key={row.key}
                  direction="row"
                  alignItems="center"
                  gap="20px"
                >
                  <Typography
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      fontSize: "14px",
                      lineHeight: 1.3,
                      color: textSecondary,
                    }}
                  >
                    {row.label}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: { xs: row.bold ? 700 : 400, md: 400 },
                      lineHeight: 1.3,
                      whiteSpace: "nowrap",
                      color: textDefault,
                    }}
                  >
                    {amountText(row)}
                  </Typography>
                </Stack>
              ))}
            </Stack>

            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                display: { xs: "flex", md: "none" },
                pt: "12px",
                borderTop: `1px solid ${theme.palette.background.secondary}`,
              }}
            >
              <Typography
                sx={{ fontSize: "14px", fontWeight: 700, color: textDefault }}
              >
                {t("Total")}
              </Typography>
              {billLoading ? (
                <Skeleton variant="text" width={90} sx={{ fontSize: "18px" }} />
              ) : (
                <Typography
                  sx={{ fontSize: "18px", fontWeight: 700, color: textDefault }}
                >
                  {getAmountWithSign(totalPrice)}
                </Typography>
              )}
            </Stack>
          </Stack>

          {children}

          <Box sx={{ display: { xs: "none", md: "block" } }}>{policyNote}</Box>
        </Stack>

        {actionBar({ display: { xs: "none", md: "flex" } })}
      </Stack>
      <Box
        sx={{ display: { xs: "block", md: "none" }, width: "100%", mt: "16px" }}
      >
        {mobilePolicyNote}
      </Box>
      {actionBar(
        {
          display: { xs: "flex", md: "none" },
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: theme.zIndex.appBar,
          pb: "calc(20px + env(safe-area-inset-bottom))",
        },
        { barRef: mobileBarRef }
      )}
    </>
  );
};

export default RentalCheckoutBilling;
