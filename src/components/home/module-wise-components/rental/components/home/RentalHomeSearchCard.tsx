import React from "react";
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import RentalDateTimeModal from "components/home/module-wise-components/rental/components/global/RentalDateTimeModal";
import AddressDeliveryDrawer from "components/header/top-navbar/address-reselect/AddressDeliveryDrawer";
import { getToken } from "helper-functions/getToken";
import {
  useRentalSearchForm,
  type DriverType,
  type LocationField,
  type TripType,
} from "./useRentalSearchForm";
import { toSearchQuery } from "../utils/rentalSearchUrl";
import RentalDriverToggle from "../global/RentalDriverToggle";

const TRIP_TYPE_OPTIONS: { value: TripType; label: string }[] = [
  { value: "hourly", label: "Hour Wise" },
  { value: "day_wise", label: "Day Wise" },
  { value: "month_wise", label: "Month Wise" },
  { value: "one_way", label: "One Way" },
  { value: "round_way", label: "Round Way" },
];

const DRIVER_OPTIONS: { value: DriverType; label: string; icon: string }[] = [
  { value: "driver", label: "Driver", icon: "fi fi-rr-circle-user" },
  { value: "self", label: "Self", icon: "fi fi-rr-steering-wheel" },
];

const iconStyle = (size: number): React.CSSProperties => ({
  fontSize: `${size}px`,
  display: "flex",
  lineHeight: 1,
});

const TripSelectIcon = ({ className }: { className?: string }) => (
  <i
    className={`${className || ""} fi fi-rr-angle-small-down`}
    style={{ ...iconStyle(16), pointerEvents: "none" }}
  />
);

const RentalHomeSearchCard = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const router = useRouter();

  // Coming back via "Modify Search" restores the search that is in the store;
  // every other home visit starts from fresh defaults.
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
    openAddressDrawer,
    handleAddressPicked,
    handleSwapLocations,
    commitSearch,
    durationUnit,
    dateLabel,
    dateText,
    isDestinationTarget,
    mapStartLocation,
  } = useRentalSearchForm({
    restoreFromStore: router.query?.modify_search === "1",
    ready: router.isReady,
  });
  const tripTypeOptions = TRIP_TYPE_OPTIONS.filter((option) =>
    availableTripTypes.includes(option.value)
  );

  const handleSearchClick = () => {
    const search = commitSearch();
    if (!search) return;
    router.push({
      pathname: "/rental/vehicle-search",
      query: {
        from: "from_search",
        ...(router.query.module ? { module: router.query.module } : {}),
        // The search itself, so reload / Back / shared links keep it.
        ...toSearchQuery(search),
      },
    });
  };

  const textNeutral =
    theme.palette.customColor?.textNeutral ?? theme.palette.neutral[1050];
  const lightBorder = theme.palette.customColor?.tagBg ?? theme.palette.divider;
  // Phones (Figma 5506-119485) draw every field with the light #E0E0E0 border.
  const inputBorder = {
    xs: `1px solid ${lightBorder}`,
    md: `1px solid ${theme.palette.neutral[450]}`,
  };
  // Phones use 40px fields and 14px text; desktop keeps 44px / 16px.
  const fieldHeight = { xs: "40px", md: "44px" };

  const tripTypeFieldSx = {
    height: { xs: "36px", md: "40px" },
    width: { xs: "auto", md: "200px" },
    // Wide enough for "Round Way" beside its arrow; narrower phones wrap the
    // field onto its own row instead of running the text under the arrow.
    flex: { xs: "1 1 118px", md: "0 0 auto" },
    minWidth: { xs: "118px", md: "200px" },
    borderRadius: "8px",
    backgroundColor: theme.palette.background.default,
  };

  const tripTypeTextSx = {
    fontSize: "14px",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.42px",
    color: theme.palette.neutral[1050],
    textTransform: "capitalize",
  };

  const labelSx = {
    fontSize: { xs: "14px", md: "16px" },
    fontWeight: 400,
    lineHeight: 1.1,
    letterSpacing: { xs: "-0.42px", md: "-0.48px" },
    color: textNeutral,
    textTransform: "capitalize",
    whiteSpace: "nowrap",
  };

  const inputTextSx = {
    fontSize: { xs: "14px", md: "16px" },
    fontWeight: 400,
    lineHeight: "44px",
    letterSpacing: { xs: "-0.42px", md: "-0.48px" },
    color: theme.palette.neutral[1050],
  };

  // Figma: a filled field has the #A3A3A3 border, an empty one the lighter #E0E0E0.
  const locationFieldSx = (filled: boolean) => ({
    display: "flex",
    alignItems: "center",
    gap: 1,
    height: fieldHeight,
    width: "100%",
    boxSizing: "border-box",
    px: 2,
    border: filled ? inputBorder : `1px solid ${lightBorder}`,
    borderRadius: "8px",
    backgroundColor: theme.palette.background.paper,
    cursor: "pointer",
    fontFamily: "inherit",
    textAlign: "left",
    "&:hover": { borderColor: textNeutral },
    "&:focus-visible": { outline: "none", borderColor: theme.palette.primary.main },
  });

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

  // A field's message after a submit (inline, instead of a toast). On desktop
  // the fields share one row, bottom-aligned, so the message hangs below its
  // field instead of making that column taller and pushing its neighbours down.
  const renderFieldError = (message?: string) =>
    message ? (
      <Typography
        role="alert"
        sx={{
          position: { xs: "static", md: "absolute" },
          top: "100%",
          insetInlineStart: 0,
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
    icon: string
  ) => {
    const value = field === "pickup" ? pickup : destination;
    const text = value?.location_name || "";
    return (
      <Stack spacing={0.75} sx={{ position: "relative", flex: 1, minWidth: 0 }}>
        <Typography sx={labelSx}>{t(label)}</Typography>
        <Box
          component="button"
          type="button"
          aria-label={t(label)}
          // Long addresses are cut with an ellipsis; the full text on hover.
          title={text || undefined}
          onClick={() => openAddressDrawer(field)}
          sx={locationFieldSx(Boolean(text))}
        >
          <i
            className={icon}
            style={{ ...iconStyle(16), color: theme.palette.neutral[1050] }}
          />
          <Typography
            component="span"
            sx={{
              ...inputTextSx,
              flex: 1,
              minWidth: 0,
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              color: text ? theme.palette.neutral[1050] : theme.palette.neutral[450],
            }}
          >
            {text || t(placeholder)}
          </Typography>
        </Box>
        {renderFieldError(fieldErrors[field])}
      </Stack>
    );
  };

  return (
    <Box
      sx={{
        position: "relative",
        zIndex: 2,
        mx: { xs: 2, md: 6 },
        mt: { xs: "-60px", md: "-90px" },
        p: { xs: "20px", md: 3 },
        borderRadius: { xs: "16px", md: "12px" },
        border: { xs: `1px solid ${lightBorder}`, md: "none" },
        backgroundColor: theme.palette.background.paper,
        boxShadow: {
          xs: "none",
          md: "0px 1px 4px 0px rgba(0,0,0,0.10), 0px 1px 4px 0px rgba(0,0,0,0.05)",
        },
      }}
    >
      <Stack>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap={{ xs: "wrap", md: "nowrap" }}
          gap={{ xs: 1.5, md: 1.5 }}
        >
          {/* Only the options the admin keeps ON and bookable (API §1). */}
          <RentalDriverToggle
            options={DRIVER_OPTIONS.filter((option) =>
              enabledDriverTypes.includes(option.value)
            )}
            value={driverType}
            onChange={handleDriverTypeChange}
            sx={{ flexShrink: 0 }}
            optionSx={{
              gap: { xs: "6px", md: 1 },
              height: { xs: "36px", md: "40px" },
              width: { xs: "auto", md: "120px" },
              px: { xs: 1.25, md: 2.5 },
            }}
            iconSx={{ fontSize: { xs: "16px", md: "20px" } }}
            labelSx={{
              fontSize: { xs: "14px", md: "16px" },
              lineHeight: { xs: 1.2, md: 1.1 },
              letterSpacing: { xs: "-0.42px", md: "-0.48px" },
            }}
          />

          {/* One trip type leaves nothing to choose, so no dropdown. */}
          {tripTypeOptions.length <= 1 ? (
            <Typography
              sx={{
                ...tripTypeFieldSx,
                display: "flex",
                alignItems: "center",
                boxSizing: "border-box",
                px: "12px",
                ...tripTypeTextSx,
              }}
            >
              {t(tripTypeOptions[0]?.label || "")}
            </Typography>
          ) : (
          <Select
            value={tripType}
            onChange={(event) =>
              handleTripTypeChange(event.target.value as TripType)
            }
            variant="standard"
            disableUnderline
            IconComponent={TripSelectIcon}
            renderValue={(value) =>
              t(TRIP_TYPE_OPTIONS.find((o) => o.value === value)?.label || "")
            }
            MenuProps={{
              // Figma "List": 200px panel, 6px gutter, 36px rows 2px apart.
              PaperProps: {
                sx: {
                  mt: 0.5,
                  width: "200px",
                  p: "6px",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 12px rgba(0,0,0,0.10)",
                  backgroundColor: theme.palette.background.paper,
                },
              },
              MenuListProps: {
                sx: { p: 0, display: "flex", flexDirection: "column", gap: "2px" },
              },
            }}
            sx={{
              ...tripTypeFieldSx,
              "&:before, &:after": { display: "none" },
              "& .MuiSelect-select": {
                display: "flex",
                alignItems: "center",
                height: { xs: "36px !important", md: "40px !important" },
                minHeight: { xs: "36px !important", md: "40px !important" },
                boxSizing: "border-box",
                padding: "8px 32px 8px 12px !important",
                ...tripTypeTextSx,
                borderRadius: "8px",
                "&:focus": { backgroundColor: "transparent" },
              },
              "& .MuiSelect-icon": {
                right: "8px",
                color: theme.palette.neutral[1050],
              },
            }}
          >
            {tripTypeOptions.map((option) => {
              const selected = option.value === tripType;
              return (
                <MenuItem
                  key={option.value}
                  value={option.value}
                  sx={{
                    height: "36px",
                    minHeight: "36px",
                    px: 1.5,
                    py: 1,
                    gap: 1,
                    borderRadius: "4px",
                    justifyContent: "space-between",
                    fontSize: "16px",
                    fontWeight: selected ? 700 : 400,
                    lineHeight: 1.1,
                    letterSpacing: "-0.48px",
                    color: theme.palette.neutral[1050],
                    textTransform: "capitalize",
                    "&:hover": { backgroundColor: theme.palette.background.default },
                    "&.Mui-selected": {
                      backgroundColor: theme.palette.background.secondary,
                      "&:hover, &.Mui-focusVisible": {
                        backgroundColor: theme.palette.background.secondary,
                      },
                    },
                  }}
                >
                  {t(option.label)}
                  {selected && (
                    <i
                      className="fi fi-rr-check"
                      style={{ ...iconStyle(16), color: theme.palette.neutral[1050] }}
                    />
                  )}
                </MenuItem>
              );
            })}
          </Select>
          )}
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ xs: "stretch", md: "flex-end" }}
          gap={{ xs: 2.5, md: 2.5 }}
          sx={{ mt: { xs: 2.5, md: 3 } }}
        >
          {/* Pickup (+ swap + destination for one way / round way) */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "flex-end" }}
            gap={{ xs: 1, md: 1 }}
            sx={{ flex: 1, minWidth: 0 }}
          >
            {renderLocationField("pickup", "Pickup", "Enter pickup location", "fi fi-rr-marker")}
            {isDirectional && (
              <>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: { xs: "24px", md: "44px" },
                    flexShrink: 0,
                  }}
                >
                  <IconButton
                    aria-label={t("Swap pickup and destination")}
                    onClick={handleSwapLocations}
                    sx={{
                      p: 1,
                      m: -1,
                      width: "32px",
                      height: "32px",
                      color: theme.palette.neutral[1050],
                      transform: { xs: "rotate(90deg)", md: "none" },
                      "&:hover": {
                        backgroundColor: "transparent",
                        color: theme.palette.primary.main,
                      },
                    }}
                  >
                    <i className="fi fi-rr-exchange" style={iconStyle(16)} />
                  </IconButton>
                </Box>
                {renderLocationField(
                  "destination",
                  "Destination",
                  "Where to Go",
                  "fi fi-rr-navigation"
                )}
              </>
            )}
          </Stack>

          <Stack
            direction={{ xs: "column", md: "row" }}
            gap={{ xs: 2.5, md: 2.5 }}
            sx={{ width: { xs: "100%", md: "auto" } }}
          >
            {!isDirectional && (
              <Stack
                spacing={0.75}
                sx={{
                  position: "relative",
                  flex: { xs: "0 0 auto", md: "0 0 200px" },
                  minWidth: 0,
                }}
              >
                <Typography sx={labelSx}>{t("Select Trip Duration")}</Typography>
                <Stack
                  direction="row"
                  alignItems="center"
                  sx={{
                    height: fieldHeight,
                    boxSizing: "border-box",
                    borderRadius: "8px",
                    border: inputBorder,
                    backgroundColor: theme.palette.background.paper,
                    px: 2,
                    gap: 1,
                  }}
                >
                  <IconButton
                    aria-label={t("Decrease")}
                    onClick={() => handleDurationChange(-1)}
                    disabled={duration <= 1}
                    sx={stepperButtonSx}
                  >
                    <i className="fi fi-rr-minus" style={iconStyle(16)} />
                  </IconButton>
                  <Typography
                    sx={{
                      ...inputTextSx,
                      flex: 1,
                      textAlign: "center",
                      lineHeight: 1.2,
                      whiteSpace: "nowrap",
                    }}
                  >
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
                {renderFieldError(fieldErrors.duration)}
              </Stack>
            )}

            <Stack
              spacing={0.75}
              sx={{ position: "relative", flex: "0 0 auto", minWidth: 0 }}
            >
              <Typography sx={labelSx}>{t(dateLabel)}</Typography>
              <Box
                component="button"
                type="button"
                onClick={() => setDateModalOpen(true)}
                aria-label={t(dateLabel)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  height: fieldHeight,
                  width: "100%",
                  boxSizing: "border-box",
                  px: 2,
                  border: inputBorder,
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
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    ...inputTextSx,
                    flex: 1,
                    minWidth: 0,
                    fontSize: { xs: "14px", md: "16px" },
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  <bdi>{dateText}</bdi>
                </Typography>
                <i
                  className="fi fi-rr-calendar-lines"
                  style={{ ...iconStyle(16), color: theme.palette.neutral[1050] }}
                />
              </Box>
              {renderFieldError(fieldErrors.date)}
            </Stack>
          </Stack>
        </Stack>

        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems={{ xs: "stretch", md: "center" }}
          gap={{ xs: 1.5, md: 2.5 }}
          sx={{ mt: { xs: 2.5, md: "14px" } }}
        >
          {/* Figma's phone card has no hint line. */}
          <Typography
            sx={{
              display: { xs: "none", md: "block" },
              flex: 1,
              fontSize: { xs: "13px", md: "16px" },
              lineHeight: 1.2,
              letterSpacing: "-0.48px",
              color: theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500],
            }}
          >
            {t(
              "Give information & click search button to find vehicle for your trip."
            )}
          </Typography>
          <Button
            variant="contained"
            onClick={handleSearchClick}
            sx={{
              height: fieldHeight,
              px: 4,
              borderRadius: "8px",
              fontSize: { xs: "14px", md: "16px" },
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: { xs: "-0.42px", md: "-0.48px" },
              textTransform: "capitalize",
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: "none",
              "&:hover": { boxShadow: "none" },
            }}
          >
            {t("Search Vehicle")}
          </Button>
        </Stack>
      </Stack>

      <RentalDateTimeModal
        open={dateModalOpen}
        mode={isRoundWay ? "range" : "single"}
        value={selectedDate}
        endValue={returnDate}
        onClose={() => setDateModalOpen(false)}
        onConfirm={handleDatesConfirm}
      />

      <AddressDeliveryDrawer
        open={addressDrawerOpen}
        onClose={() => setAddressDrawerOpen(false)}
        t={t}
        token={getToken()}
        title={t(isDestinationTarget ? "Destination" : "Pickup location")}
        subtitle={t(
          isDestinationTarget ? "Choose where your trip ends" : "Choose where your trip starts"
        )}
        address={{ id: isDestinationTarget ? destinationAddressId : pickupAddressId }}
        currentLatLngForMar={mapStartLocation}
        onPick={handleAddressPicked}
      />
    </Box>
  );
};

export default RentalHomeSearchCard;
