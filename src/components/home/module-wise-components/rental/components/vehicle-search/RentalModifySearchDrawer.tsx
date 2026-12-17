import React from "react";
import {
  alpha,
  Box,
  Button,
  Drawer,
  IconButton,
  Radio,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import dayjs, { type Dayjs } from "dayjs";
import { LoadingButton } from "@mui/lab";
import RentalDateTimeModal from "components/home/module-wise-components/rental/components/global/RentalDateTimeModal";
import AddressDeliveryDrawer from "components/header/top-navbar/address-reselect/AddressDeliveryDrawer";
import { getToken } from "helper-functions/getToken";
import {
  useRentalSearchForm,
  isDirectionalTrip,
  type DriverType,
  type LocationField,
  type TripType,
} from "components/home/module-wise-components/rental/components/home/useRentalSearchForm";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toSearchQuery, withoutSearchQuery } from "../utils/rentalSearchUrl";
import { distanceUnitText } from "../utils/distanceUnit";
import RentalDriverToggle from "../global/RentalDriverToggle";

// Figma 5506-59768 "Sidebar - Trip Info": the search summary's "Modify
// Search" opens this side panel with the full search form; confirming writes
// the store and the results list refetches in place.
// Figma 5506-61470 is the same panel as "Trip Information" on the vehicle
// details page: "Rent This Car" opens it and its button continues to checkout.

export type TripPanelVariant = "modify" | "trip-info";

type RevealField = "pickup" | "destination" | "duration" | "date";
// Fields in the order the form shows them: the first with a message is shown.
const REVEAL_ORDER: RevealField[] = ["pickup", "duration", "destination", "date"];

interface Props {
  open: boolean;
  onClose: () => void;
  variant?: TripPanelVariant;
  /** Trip types the vehicle offers, overall or per driving option; omit to offer every type. */
  allowedTripTypes?: TripType[] | Record<DriverType, TripType[]>;
  /** Driving options the vehicle can be booked with; omit to offer both. */
  allowedDriverTypes?: DriverType[];
  /** Returns a trip-limit problem for a duration trip, or null when it is fine. */
  validateTrip?: (
    tripType: TripType,
    amount: number
  ) => { key: string; min: number | null; max: number | null } | null;
  /** Runs after the search has been saved to the store. */
  onSubmitted?: () => void;
  /** Keep the panel open after submitting; the parent closes it when its follow-up work ends. */
  keepOpenOnSubmit?: boolean;
  /** Shows a loader on the submit button and locks the panel while the parent works. */
  submitting?: boolean;
  /** Driving option / trip type to start from instead of the stored search's. */
  /**
   * Fixes the driving option: it is shown but can't be switched here (the
   * vehicle page owns the choice). Also the option the panel starts on.
   */
  lockedDriverType?: DriverType;
  initialDriverType?: DriverType;
  initialTripType?: TripType;
  /** The provider takes instant trips only (Scheduled Trip OFF): start = now. */
  instantOnly?: boolean;
  /** Vehicles being booked, picked on the page; separate from the trip's length. */
  vehicleCount?: number;
}

const PANEL_COPY: Record<
  TripPanelVariant,
  { title: string; subtitle: string; submit: string }
> = {
  modify: {
    title: "Modify Search Summary",
    subtitle: "Choose your preferable trip type at best price",
    submit: "Modify Search",
  },
  "trip-info": {
    title: "Trip Information",
    subtitle: "Choose your preferable trip type, date & time.",
    submit: "Continue To Checkout",
  },
};

const DRIVER_OPTIONS: { value: DriverType; label: string; icon: string }[] = [
  { value: "driver", label: "Driver Driven", icon: "fi fi-rr-circle-user" },
  { value: "self", label: "Self Driven", icon: "fi fi-rr-steering-wheel" },
];

// Title, fare hint and, for duration trips, the stepper label of each option.
const TRIP_TYPE_COPY: Record<
  TripType,
  { label: string; hint?: string; stepper?: string }
> = {
  hourly: { label: "Hour Wise", hint: "Fare per hour", stepper: "Trip Time" },
  day_wise: {
    label: "Day Wise",
    hint: "Fare per day",
    stepper: "Trip Duration",
  },
  month_wise: {
    label: "Month Wise",
    hint: "Fare per month",
    stepper: "Trip Duration",
  },
  // Their hint follows the platform's distance unit (`distanceUnitText`).
  one_way: { label: "One Way" },
  round_way: { label: "Round Way" },
};

const DRAWER_WIDTH = 500;

const iconStyle = (size: number): React.CSSProperties => ({
  fontSize: `${size}px`,
  display: "flex",
  lineHeight: 1,
});

const RentalModifySearchDrawer = ({
  open,
  onClose,
  variant = "modify",
  allowedTripTypes,
  allowedDriverTypes,
  validateTrip,
  onSubmitted,
  keepOpenOnSubmit = false,
  submitting = false,
  initialDriverType,
  initialTripType,
  lockedDriverType,
  instantOnly = false,
  vehicleCount,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  // The vehicle page's Trip Information panel keeps its form between opens,
  // so reopening shows the last values (QA HS-RW-052 / 055); Modify Search
  // starts fresh from the stored search each time.
  const keepValues = variant === "trip-info";
  const [opened, setOpened] = React.useState(open);
  React.useEffect(() => {
    if (open) setOpened(true);
  }, [open]);

  return (
    <Drawer
      anchor={theme.direction === "rtl" ? "left" : "right"}
      open={open}
      keepMounted={keepValues}
      onClose={submitting ? undefined : onClose}
      // The site navbar sits above MUI's drawer layer; lift the panel over it.
      sx={{ zIndex: theme.zIndex.modal + 1 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: DRAWER_WIDTH },
          maxWidth: "100%",
          backgroundColor: theme.palette.background.paper,
          boxShadow: `0px 16px 16px ${alpha(theme.palette.common.black, 0.3)}`,
        },
      }}
    >
      {(open || (keepValues && opened)) && (
        <ModifySearchForm
          open={open}
          onClose={onClose}
          variant={variant}
          allowedTripTypes={allowedTripTypes}
          allowedDriverTypes={allowedDriverTypes}
          validateTrip={validateTrip}
          onSubmitted={onSubmitted}
          keepOpenOnSubmit={keepOpenOnSubmit}
          submitting={submitting}
          initialDriverType={initialDriverType}
          initialTripType={initialTripType}
          lockedDriverType={lockedDriverType}
          instantOnly={instantOnly}
          vehicleCount={vehicleCount}
        />
      )}
    </Drawer>
  );
};

// Mounted only while the drawer is open so the form always starts from the
// search currently in the store.
const ModifySearchForm = ({
  open,
  onClose,
  variant,
  allowedTripTypes,
  allowedDriverTypes,
  validateTrip,
  onSubmitted,
  keepOpenOnSubmit,
  submitting,
  initialDriverType,
  initialTripType,
  lockedDriverType,
  instantOnly,
  vehicleCount,
}: Required<Pick<Props, "open" | "onClose" | "variant">> &
  Pick<
    Props,
    | "allowedTripTypes"
    | "allowedDriverTypes"
    | "validateTrip"
    | "onSubmitted"
    | "keepOpenOnSubmit"
    | "submitting"
    | "initialDriverType"
    | "initialTripType"
    | "lockedDriverType"
    | "instantOnly"
    | "vehicleCount"
  >) => {
  const theme = useTheme();
  const { t } = useTranslation();
  // Edits stay local until "Modify Search"; the results list refetches once.
  const form = useRentalSearchForm({
    restoreFromStore: true,
    syncOnChange: false,
  });
  const {
    driverType,
    tripType,
    duration,
    selectedDate,
    returnDate,
    pickup,
    destination,
    pickupAddressId,
    destinationAddressId,
    addressDrawerOpen,
    setAddressDrawerOpen,
    dateModalOpen,
    setDateModalOpen,
    isDirectional,
    isRoundWay,
    availableTripTypes,
    enabledDriverTypes,
    fieldErrors,
    handleTripTypeChange,
    handleDriverTypeChange,
    handleDurationChange,
    handleDatesConfirm,
    restoreTripFromStore,
    openAddressDrawer,
    handleAddressPicked,
    commitSearch,
    durationUnit,
    dateLabel,
    dateText,
    isDestinationTarget,
    mapStartLocation,
  } = form;

  const router = useRouter();
  const copy = PANEL_COPY[variant];
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  // Bumped by a submit that stops on a field (see the effect below).
  const [revealRequest, setRevealRequest] = React.useState<{
    field?: RevealField;
    n: number;
  } | null>(null);
  // Instant-only provider (Scheduled Trip OFF): every trip starts now. Round
  // way still opens the picker, for its return; other types have nothing to pick.
  const startsNow = instantOnly && !isRoundWay;

  // Start from the page's picks once, after the form has restored the stored
  // search. Driving option first: it decides which trip types exist.
  // One way / round way then show the Destination field.
  React.useEffect(() => {
    const startDriverType = lockedDriverType ?? initialDriverType;
    if (startDriverType && startDriverType !== driverType) {
      handleDriverTypeChange(startDriverType);
    }
    if (initialTripType) {
      handleTripTypeChange(initialTripType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The panel keeps its own trip type between opens (QA HS-RW-052 / 055), but
  // the page's "Trip Type" slider owns the choice: when it has moved since we
  // last seeded, reopening follows it again. The form stays mounted here, so
  // the effect above never runs a second time to pick the change up.
  const seededTripType = React.useRef(initialTripType);
  React.useEffect(() => {
    if (!open || !initialTripType) return;
    if (initialTripType === seededTripType.current) return;
    seededTripType.current = initialTripType;
    handleTripTypeChange(initialTripType);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialTripType]);
  // Likewise from a search, where the page's Edit writes the length to the store:
  // a change there since the last open wins over what this form kept.
  const storedSearch = useSelector(
    (state: any) => state?.rentalSearch?.rentalSearch
  );
  const { configData } = useSelector((state: any) => state.configData);
  const distanceText = distanceUnitText(configData);
  const storedTrip = [
    storedSearch?.tripType,
    storedSearch?.trip_direction,
    storedSearch?.duration_unit,
    storedSearch?.duration,
  ].join("|");
  const seededStoredTrip = React.useRef(storedTrip);
  React.useEffect(() => {
    if (!open || storedTrip === seededStoredTrip.current) return;
    seededStoredTrip.current = storedTrip;
    restoreTripFromStore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, storedTrip]);
  // Instant-only provider: the start is now, also on a round trip (its return
  // is kept; the form moves it past the start when needed).
  React.useEffect(() => {
    if (instantOnly) handleDatesConfirm(dayjs(), returnDate ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instantOnly, isRoundWay]);
  // The panel can switch driving option itself now (QA HS-RW-053/003: a
  // vehicle with Self fares must let Round Way -> Self through, resetting to
  // Hourly the same way a direct trip-type switch already does). Reopening
  // still catches up to a driving-option change made on the page meanwhile,
  // the same way the trip-type seeding above does — but a switch the user
  // makes inside the panel itself is no longer immediately reverted.
  const seededDriverType = React.useRef(lockedDriverType);
  React.useEffect(() => {
    if (!open || !lockedDriverType) return;
    if (lockedDriverType === seededDriverType.current) return;
    seededDriverType.current = lockedDriverType;
    if (lockedDriverType !== driverType) {
      handleDriverTypeChange(lockedDriverType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lockedDriverType]);
  const allowedForDriver = Array.isArray(allowedTripTypes)
    ? allowedTripTypes
    : allowedTripTypes?.[driverType];
  const tripTypes =
    allowedForDriver && allowedForDriver.length > 0
      ? availableTripTypes.filter((type) => allowedForDriver.includes(type))
      : availableTripTypes;
  const driverOptions = DRIVER_OPTIONS.filter(
    (option) =>
      enabledDriverTypes.includes(option.value) &&
      (!allowedDriverTypes || allowedDriverTypes.includes(option.value))
  );

  // A driving option the vehicle doesn't offer falls back to the first one it does.
  React.useEffect(() => {
    if (
      driverOptions.length > 0 &&
      !driverOptions.some((o) => o.value === driverType)
    ) {
      handleDriverTypeChange(driverOptions[0].value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driverOptions.map((o) => o.value).join(","), driverType]);

  // A stored trip type the vehicle (or the driving option) doesn't offer
  // falls back to the first one it does.
  React.useEffect(() => {
    if (tripTypes.length > 0 && !tripTypes.includes(tripType)) {
      handleTripTypeChange(tripTypes[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripTypes.join(","), tripType]);

  const textNeutral =
    theme.palette.customColor?.textNeutral ?? theme.palette.neutral[1050];
  const textSecondary =
    theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500];
  const fieldBorder = theme.palette.customColor?.tagBg ?? theme.palette.divider;

  const sectionTitleSx = {
    fontSize: "18px",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.54px",
    color: theme.palette.neutral[1050],
  };

  const fieldSx = {
    display: "flex",
    alignItems: "center",
    gap: 1,
    height: "44px",
    width: "100%",
    boxSizing: "border-box",
    px: 2,
    border: `1px solid ${fieldBorder}`,
    borderRadius: "8px",
    backgroundColor: theme.palette.background.paper,
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left",
    "&:hover": { borderColor: textNeutral },
    "&:focus-visible": {
      outline: "none",
      borderColor: theme.palette.primary.main,
    },
  };

  const fieldTextSx = {
    flex: 1,
    minWidth: 0,
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: 1.2,
    letterSpacing: "-0.48px",
    color: theme.palette.neutral[1050],
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  // 32px hit area for touch while the icon keeps its 16px footprint in the row.
  const stepperButtonSx = {
    p: 1,
    m: -1,
    width: "32px",
    height: "32px",
    flexShrink: 0,
    color: theme.palette.neutral[1050],
    "&:hover": {
      backgroundColor: "transparent",
      color: theme.palette.primary.main,
    },
    "&.Mui-disabled": { color: theme.palette.neutral[1050] },
  };

  const handleSubmit = () => {
    if (submitting) return;
    if (!isDirectional && validateTrip) {
      const problem = validateTrip(tripType, Number(duration));
      if (problem) {
        setRevealRequest((current) => ({
          field: "duration",
          n: (current?.n ?? 0) + 1,
        }));
        const range = [problem.min, problem.max]
          .filter((v) => v != null)
          .join(" – ");
        toast.error(
          `${t(
            problem.key === "distance"
              ? "This provider rents for this distance range only"
              : "This provider rents for this duration range only"
          )}${
            range
              ? ` (${range} ${t(
                  problem.key === "distance" ? distanceText.short : "hours"
                )})`
              : ""
          }`,
          { id: "trip-limits" }
        );
        return;
      }
    }
    const search = commitSearch();
    if (!search) {
      // The first field with a message is scrolled to once it renders.
      setRevealRequest((current) => ({ n: (current?.n ?? 0) + 1 }));
    }
    if (search) {
      // Modify Search on the results page keeps the URL in step with the
      // search (QA HS-RW-039); filters in `?filters=` are kept.
      if (
        variant === "modify" &&
        router.pathname === "/rental/vehicle-search"
      ) {
        router.replace(
          {
            pathname: router.pathname,
            query: {
              ...withoutSearchQuery(router.query),
              ...toSearchQuery(search),
            },
          },
          undefined,
          { shallow: true, scroll: false }
        );
      }
      if (!keepOpenOnSubmit) onClose();
      onSubmitted?.();
    }
  };

  // A submit that stops on a field brings that field into view inside the
  // scrolling form, if it isn't already ("nearest" leaves a visible one).
  React.useEffect(() => {
    if (!revealRequest) return;
    const field =
      revealRequest.field ?? REVEAL_ORDER.find((key) => fieldErrors[key]);
    if (!field) return;
    const target = scrollAreaRef.current?.querySelector<HTMLElement>(
      `[data-trip-field="${field}"]`
    );
    target?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealRequest]);

  // A field's message after a submit (inline, QA HS-RW-040 / 053).
  const renderFieldError = (message?: string) =>
    message ? (
      <Typography
        role="alert"
        sx={{
          fontSize: "12px",
          lineHeight: 1.3,
          color: theme.palette.error.main,
        }}
      >
        {message}
      </Typography>
    ) : null;

  const renderLocationField = (
    field: LocationField,
    label: string,
    placeholder: string,
    icon: string,
    required = false
  ) => {
    const text =
      (field === "pickup" ? pickup : destination)?.location_name || "";
    return (
      <Stack spacing={1.5} data-trip-field={field}>
        <Typography sx={sectionTitleSx}>
          {t(label)}
          {required ? (
            <Box component="span" sx={{ color: theme.palette.error.main }}>
              {" "}
              *
            </Box>
          ) : null}
        </Typography>
        <Box
          component="button"
          type="button"
          aria-label={t(label)}
          title={text || undefined}
          onClick={() => openAddressDrawer(field)}
          sx={fieldSx}
        >
          <i
            className={icon}
            style={{ ...iconStyle(16), color: theme.palette.neutral[1050] }}
          />
          <Typography
            component="span"
            sx={{
              ...fieldTextSx,
              color: text
                ? theme.palette.neutral[1050]
                : theme.palette.neutral[450],
            }}
          >
            {text || t(placeholder)}
          </Typography>
        </Box>
        {renderFieldError(fieldErrors[field])}
      </Stack>
    );
  };

  const renderStepper = (stepperLabel: string) => (
    <Stack spacing={0.75} sx={{ width: "100%" }}>
      <Stack direction="row" alignItems="center" gap="2px">
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 400,
            lineHeight: 1.1,
            letterSpacing: "-0.48px",
            color: textNeutral,
            textTransform: "capitalize",
          }}
        >
          {t(stepperLabel)}
        </Typography>
        <Typography
          component="span"
          aria-hidden
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            lineHeight: 1.1,
            color: theme.palette.error.danger ?? theme.palette.error.main,
          }}
        >
          *
        </Typography>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ ...fieldSx, cursor: "default" }}
      >
        <IconButton
          aria-label={t("Decrease")}
          onClick={() => handleDurationChange(-1)}
          disabled={duration <= 1}
          sx={stepperButtonSx}
        >
          <i className="fi fi-rr-minus" style={iconStyle(16)} />
        </IconButton>
        <Typography sx={{ ...fieldTextSx, textAlign: "center" }}>
          {duration} {t(durationUnit)}
        </Typography>
        <IconButton
          aria-label={t("Increase")}
          onClick={() => handleDurationChange(1)}
          sx={stepperButtonSx}
        >
          <i className="fi fi-rr-plus" style={iconStyle(16)} />
        </IconButton>
      </Stack>
    </Stack>
  );

  return (
    <Stack sx={{ height: "100%", minHeight: 0 }}>
      {/* Heading */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        sx={{
          pt: 1,
          pb: 1.5,
          pl: 1.5,
          pr: 0,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Stack sx={{ flex: 1, minWidth: 0, px: 2, pt: 1, gap: "4px" }}>
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.6px",
              color: theme.palette.neutral[1050],
            }}
          >
            {t(copy.title)}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              lineHeight: 1.2,
              letterSpacing: "-0.42px",
              color: textSecondary,
            }}
          >
            {t(copy.subtitle)}
          </Typography>
        </Stack>
        <IconButton
          aria-label={t("Close")}
          onClick={onClose}
          disabled={submitting}
          sx={{
            p: 1.5,
            borderRadius: "16px",
            color: theme.palette.neutral[1050],
          }}
        >
          <i className="fi fi-rr-cross-circle" style={iconStyle(20)} />
        </IconButton>
      </Stack>

      {/* Scrollable section */}
      {/* Children must not shrink: once the form overflows, flex would squash
          the overflow-hidden driver toggle down to 0px instead of scrolling. */}
      <Stack
        ref={scrollAreaRef}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          px: 3,
          py: 2,
          gap: 3,
          "& > *": { flexShrink: 0 },
        }}
      >
        <RentalDriverToggle
          // The page owns a locked choice: only that option shows, not a disabled other.
          options={
            lockedDriverType
              ? driverOptions.filter((o) => o.value === lockedDriverType)
              : driverOptions
          }
          value={lockedDriverType ?? driverType}
          onChange={handleDriverTypeChange}
          optionSx={{ gap: 1, height: "40px", px: 2.5 }}
          iconSx={{ fontSize: "20px" }}
          labelSx={{
            fontSize: "16px",
            lineHeight: 1.1,
            letterSpacing: "-0.48px",
          }}
        />

        {vehicleCount ? (
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography sx={sectionTitleSx}>{t("Number of Vehicles")}</Typography>
            <Typography sx={sectionTitleSx}>{vehicleCount}</Typography>
          </Stack>
        ) : null}

        {renderLocationField(
          "pickup",
          "Pickup Location",
          "Enter pickup location",
          "fi fi-rr-marker"
        )}

        <Stack spacing={2}>
          <Typography sx={sectionTitleSx}>{t("Select Trip Type")}</Typography>
          <Stack
            role="radiogroup"
            aria-label={t("Select Trip Type")}
            sx={{
              p: 2,
              gap: 2,
              borderRadius: "16px",
              backgroundColor: theme.palette.background.default,
            }}
          >
            {tripTypes.map((type, index) => {
              const selected = type === tripType;
              const copy = TRIP_TYPE_COPY[type];
              const showStepper =
                selected && !isDirectionalTrip(type) && copy.stepper;
              return (
                <React.Fragment key={type}>
                  {index > 0 && (
                    <Box
                      sx={{
                        height: "1px",
                        width: "100%",
                        backgroundColor: alpha(fieldBorder, 0.5),
                      }}
                    />
                  )}
                  <Stack spacing={1.5}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={2}
                      onClick={() => !selected && handleTripTypeChange(type)}
                      sx={{ cursor: selected ? "default" : "pointer" }}
                    >
                      <Stack sx={{ flex: 1, minWidth: 0, gap: "2px" }}>
                        <Typography
                          sx={{
                            fontSize: "16px",
                            fontWeight: 700,
                            lineHeight: 1.1,
                            letterSpacing: "-0.48px",
                            color: theme.palette.neutral[1050],
                            textTransform: "capitalize",
                            py: "2px",
                          }}
                        >
                          {t(copy.label)}
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "14px",
                            fontWeight: 400,
                            lineHeight: 1.2,
                            letterSpacing: "-0.42px",
                            color: textSecondary,
                          }}
                        >
                          {t(copy.hint ?? distanceText.fareSubtitle)}
                        </Typography>
                      </Stack>
                      <Radio
                        checked={selected}
                        onChange={() => handleTripTypeChange(type)}
                        value={type}
                        name="rental-trip-type"
                        inputProps={{ "aria-label": t(copy.label) }}
                        sx={{
                          p: 0,
                          color: theme.palette.neutral[450],
                          "&.Mui-checked": {
                            color: theme.palette.primary.main,
                          },
                          "& .MuiSvgIcon-root": { fontSize: "20px" },
                        }}
                      />
                    </Stack>
                    {showStepper ? (
                      <Stack spacing={1.5} data-trip-field="duration">
                        {renderStepper(copy.stepper as string)}
                        {renderFieldError(fieldErrors.duration)}
                      </Stack>
                    ) : null}
                    {/* Destination sits under the chosen distance option (QA HS-RW-034). */}
                    {selected && isDirectionalTrip(type)
                      ? renderLocationField(
                          "destination",
                          "Destination",
                          "Where to Go",
                          "fi fi-rr-navigation",
                          true
                        )
                      : null}
                  </Stack>
                </React.Fragment>
              );
            })}
          </Stack>
        </Stack>

        <Stack spacing={2} data-trip-field="date">
          <Typography sx={sectionTitleSx}>{t(dateLabel)}</Typography>
          <Box
            component="button"
            type="button"
            aria-label={t(dateLabel)}
            // Instant-only: the trip starts now, so there is nothing to pick.
            disabled={startsNow}
            onClick={() => setDateModalOpen(true)}
            sx={{
              ...fieldSx,
              ...(startsNow ? { cursor: "default", opacity: 0.8 } : {}),
            }}
          >
            <Typography component="span" sx={fieldTextSx}>
              {dateText}
            </Typography>
            <i
              className="fi fi-rr-calendar-lines"
              style={{ ...iconStyle(16), color: theme.palette.neutral[1050] }}
            />
          </Box>
          {instantOnly ? (
            <Typography
              sx={{
                fontSize: "12px",
                color: theme.palette.customColor.textSecondary,
              }}
            >
              {t(
                "This provider takes instant trips only. Your trip starts now."
              )}
            </Typography>
          ) : null}
          {renderFieldError(fieldErrors.date)}
        </Stack>
      </Stack>

      {/* Action bar */}
      <Box
        sx={{
          px: 4,
          py: 2.5,
          backgroundColor: theme.palette.background.paper,
          boxShadow: `0px -1px 2px ${alpha(theme.palette.common.black, 0.05)}`,
        }}
      >
        <LoadingButton
          variant="contained"
          fullWidth
          loading={submitting}
          onClick={handleSubmit}
          sx={{
            height: "44px",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.48px",
            textTransform: "capitalize",
            boxShadow: "none",
            "&:hover": { boxShadow: "none" },
          }}
        >
          {t(copy.submit)}
        </LoadingButton>
      </Box>

      <RentalDateTimeModal
        open={dateModalOpen}
        mode={isRoundWay ? "range" : "single"}
        value={selectedDate}
        endValue={returnDate}
        // No scheduled booking: the start stays "now", only the return moves.
        startLocked={instantOnly}
        onClose={() => setDateModalOpen(false)}
        onConfirm={(start: Dayjs, end?: Dayjs) => {
          // The schedule check is on the start date, round trips included.
          if (instantOnly && start.isAfter(dayjs().add(10, "minute"))) {
            toast.error(
              t(
                "This provider takes instant trips only. Your trip starts now."
              ),
              { id: "rental-instant-only" }
            );
            handleDatesConfirm(dayjs(), end);
            return;
          }
          handleDatesConfirm(start, end);
        }}
      />

      <AddressDeliveryDrawer
        open={addressDrawerOpen}
        onClose={() => setAddressDrawerOpen(false)}
        t={t}
        token={getToken()}
        title={t(isDestinationTarget ? "Destination" : "Pickup location")}
        subtitle={t(
          isDestinationTarget
            ? "Choose where your trip ends"
            : "Choose where your trip starts"
        )}
        address={{
          id: isDestinationTarget ? destinationAddressId : pickupAddressId,
        }}
        currentLatLngForMar={mapStartLocation}
        onPick={handleAddressPicked}
        // Open above this drawer (modal + 1), not behind its backdrop.
        zIndex={theme.zIndex.modal + 2}
      />
    </Stack>
  );
};

export default RentalModifySearchDrawer;
