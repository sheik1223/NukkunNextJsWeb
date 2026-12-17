import React, { useEffect, useRef, useState } from "react";
import { notifyLocationChanged } from "utils/locationChange";
import { setZoneId } from "utils/zoneIdStorage";
import {
  alpha,
  Box,
  Button,
  Drawer,
  IconButton,
  Radio,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useGeolocated } from "react-geolocated";
import dynamic from "next/dynamic";
import useGetAddressList from "api-manage/hooks/react-query/address/useGetAddressList";
import useGetGeoCode from "api-manage/hooks/react-query/google-api/useGetGeoCode";
import useGetZoneId from "api-manage/hooks/react-query/google-api/useGetZone";
import { useRouter } from "next/router";
import { toast } from "react-hot-toast";

const MapModal = dynamic(() => import("../../../Map/MapModal"));

const ADDRESS_TYPE_ICON = {
  home: "fi-rr-home",
  office: "fi-rs-building",
  other: "fi-rr-marker",
};

const AddressRow = ({ item, selected, onSelect, theme }) => (
  <Stack
    direction="row"
    alignItems="center"
    gap="12px"
    onClick={() => onSelect(item)}
    sx={{
      width: "100%",
      cursor: "pointer",
      pl: "8px",
      pr: "16px",
      py: "12px",
      borderRadius: "12px",
      border: `1px solid ${
        selected ? theme.palette.primary.main : theme.palette.divider
      }`,
      transition: "border-color 0.15s ease",
    }}
  >
    <Box
      sx={{
        width: "44px",
        height: "44px",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <i
        className={`fi ${ADDRESS_TYPE_ICON[item?.address_type] || "fi-rr-marker"}`}
        style={{
          fontSize: "20px",
          display: "flex",
          lineHeight: 1,
          color: theme.palette.neutral[1050],
        }}
      />
    </Box>
    <Stack flex={1} minWidth={0} gap="4px">
      <Typography
        sx={{
          fontSize: { xs: "14px", sm: "16px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.48px",
          textTransform: "capitalize",
          color: theme.palette.neutral[1050],
        }}
      >
        {item?.address_type}
      </Typography>
      <Typography
        sx={{
          fontSize: { xs: "12px", sm: "14px" },
          lineHeight: 1.2,
          letterSpacing: "-0.42px",
          color: theme.palette.neutral[500],
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {item?.address}
      </Typography>
    </Stack>
    <Radio checked={selected} size="small" tabIndex={-1} sx={{ p: "4px", flexShrink: 0 }} />
  </Stack>
);

const AddressDeliveryDrawer = ({
  open,
  onClose,
  t,
  address,
  setAddress = () => {},
  token,
  currentLatLngForMar,
  // Optional "pick" mode (rental pickup/destination): the chosen place is
  // reported through onPick({ id?, lat, lng, address, address_type? }) and the
  // app's delivery location is left alone (no localStorage writes, no reload).
  onPick = null,
  title = "",
  subtitle = "",
  // Raise when opened from another drawer that already sits above 1300.
  zIndex = 1300,
}) => {
  const pickMode = typeof onPick === "function";
  const theme = useTheme();
  const router = useRouter();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [openMapModal, setOpenMapModal] = useState(false);
  const [location, setLocation] = useState(undefined);
  const [currentLocation, setCurrentLocation] = useState(undefined);
  const [showCurrentLocation, setShowCurrentLocation] = useState(false);
  const [geoLocationEnable, setGeoLocationEnable] = useState(false);
  const [zoneIdEnabled, setZoneIdEnabled] = useState(false);

  const { coords, getPosition, positionError, isGeolocationAvailable } =
    useGeolocated({
      positionOptions: { enableHighAccuracy: false },
      userDecisionTimeout: 5000,
      isGeolocationEnabled: true,
    });
  // Set when "Current Location" is clicked before the browser has answered the
  // permission prompt; the effect below continues once a position arrives.
  const [awaitingPosition, setAwaitingPosition] = useState(false);
  const errorAtClickRef = useRef(undefined);

  const { data, isLoading } = useGetAddressList();
  const addresses = data?.addresses || [];

  const applyCoords = (position) => {
    setLocation({ lat: position?.latitude, lng: position?.longitude });
    setShowCurrentLocation(true);
    setGeoLocationEnable(true);
    setZoneIdEnabled(!pickMode);
  };

  const handleAgreeLocation = () => {
    if (coords) {
      applyCoords(coords);
      return;
    }
    // PERMISSION_DENIED (1) cannot be re-prompted; a dismissed/timed-out
    // prompt can, so ask again and wait for the answer.
    if (!isGeolocationAvailable || positionError?.code === 1) {
      toast.error(t("Please allow browser location permission"));
      return;
    }
    errorAtClickRef.current = positionError;
    setAwaitingPosition(true);
    getPosition?.();
  };

  useEffect(() => {
    if (!awaitingPosition) return;
    if (coords) {
      setAwaitingPosition(false);
      applyCoords(coords);
    } else if (positionError && positionError !== errorAtClickRef.current) {
      setAwaitingPosition(false);
      toast.error(t("Please allow browser location permission"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awaitingPosition, coords, positionError]);

  const { data: zoneData } = useGetZoneId(location, zoneIdEnabled);

  const handleSetLocation = async () => {
    if (currentLocation && location) {
      if (pickMode) {
        onPick({ lat: location.lat, lng: location.lng, address: currentLocation });
        // Reset so the next "Current Location" click reports again.
        setShowCurrentLocation(false);
        setGeoLocationEnable(false);
        setCurrentLocation(undefined);
        setLocation(undefined);
        onClose();
        return;
      }
      // The zone must be stored before anything refetches with the new location.
      if (!zoneData?.zone_id) return;
      localStorage.setItem("zoneid", zoneData.zone_id);
      localStorage.setItem("location", currentLocation);
      localStorage.setItem("currentLatLng", JSON.stringify(location));
      notifyLocationChanged();
    }
  };

  const { data: geoCodeResults } = useGetGeoCode(location, geoLocationEnable);

  useEffect(() => {
    handleSetLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLocation, location, zoneData]);

  useEffect(() => {
    if (geoCodeResults?.results && showCurrentLocation) {
      setCurrentLocation(geoCodeResults?.results?.[0]?.formatted_address);
    }
  }, [geoCodeResults, showCurrentLocation]);

  useEffect(() => {
    if (zoneData) {
      setZoneId(zoneData?.zone_id);
    }
  }, [zoneData]);

  const handleCloseMapModal = () => {
    setOpenMapModal(false);
    onClose();
  };

  const handleLocationSaved = (address) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("locationUpdated", { detail: address })
      );
    }
  };

  const handleMapPick = (pickedLocation, locationName) => {
    if (!pickedLocation) return;
    onPick({
      lat: pickedLocation.lat,
      lng: pickedLocation.lng,
      address: locationName,
    });
  };

  const handleSelectAddress = (item) => {
    if (pickMode) {
      onPick({
        id: item?.id,
        lat: item?.latitude,
        lng: item?.longitude,
        address: item?.address,
        address_type: item?.address_type,
      });
      onClose();
      return;
    }
    localStorage.setItem("location", item?.address);
    localStorage.setItem(
      "currentLatLng",
      JSON.stringify({ lat: item?.latitude, lng: item?.longitude })
    );
    if (item?.zone_ids && item.zone_ids.length > 0) {
      setZoneId(JSON.stringify(item.zone_ids));
    }
    setAddress({
      ...item,
      lat: item?.latitude,
      lng: item?.longitude,
      zone_ids: item?.zone_ids,
    });
    notifyLocationChanged();
  };

  const handleMyAddressClick = () => {
    onClose();
    router.push({ pathname: "/profile", query: { page: "addresses" } });
  };

  return (
    <>
      <Drawer
        anchor={isMobile ? "bottom" : "left"}
        open={open}
        onClose={onClose}
        sx={{
          zIndex,
          "& .MuiDrawer-paper": {
            width: { xs: "100vw", sm: "440px", md: "500px" },
            maxWidth: "100vw",
            height: { xs: "90dvh", sm: "100%" },
            maxHeight: { xs: "90dvh", sm: "100%" },
            borderTopLeftRadius: { xs: "20px", sm: 0 },
            borderTopRightRadius: { xs: "20px", sm: 0 },
            backgroundColor: theme.palette.background.paper,
          },
        }}
      >
        <Stack sx={{ height: "100%" }}>
          <Stack
            direction="row"
            alignItems="flex-start"
            gap="12px"
            sx={{
              px: "12px",
              pt: "8px",
              pb: "12px",
              pr: "6px",
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Stack flex={1} minWidth={0} gap="4px" sx={{ pt: "8px", px: "8px" }}>
              <Typography
                sx={{
                  fontSize: { xs: "16px", sm: "20px" },
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.6px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {title || t("Delivery address")}
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: "12px", sm: "14px" },
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                  color: theme.palette.neutral[500],
                }}
              >
                {subtitle || t("Choose where you want to receive your order")}
              </Typography>
            </Stack>
            <IconButton onClick={onClose} sx={{ p: { xs: "8px", sm: "12px" }, borderRadius: "16px" }}>
              <i
                className="fi fi-rr-cross-circle"
                style={{
                  fontSize: "18px",
                  display: "flex",
                  lineHeight: 1,
                  color: theme.palette.neutral[1050],
                }}
              />
            </IconButton>
          </Stack>

          <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
            {isLoading ? (
              <Stack sx={{ gap: "16px", p: "24px" }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={68} sx={{ borderRadius: "12px" }} />
                ))}
              </Stack>
            ) : addresses.length > 0 ? (
              <Stack sx={{ gap: "16px", p: "24px" }}>
                {addresses.map((item) => (
                  <AddressRow
                    key={item.id}
                    item={item}
                    theme={theme}
                    selected={item.id === address?.id}
                    onSelect={handleSelectAddress}
                  />
                ))}
              </Stack>
            ) : (
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{ gap: "16px", height: "100%", px: "24px", py: "24px", textAlign: "center" }}
              >
                <img
                  src="/static/no-address-data.svg"
                  alt={t("No Saved Address Available")}
                  width={48}
                  height={47}
                />
                <Stack gap="8px">
                  <Typography
                    sx={{
                      fontSize: { xs: "15px", sm: "18px" },
                      fontWeight: 700,
                      lineHeight: 1.1,
                      letterSpacing: "-0.54px",
                      color: theme.palette.neutral[1050],
                    }}
                  >
                    {t("No Saved Address Available")}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "13px", sm: "16px" },
                      lineHeight: 1.3,
                      color: theme.palette.neutral[500],
                    }}
                  >
                    {token ? (
                      <>
                        {t("Set your address from")}{" "}
                        <Box
                          component="span"
                          onClick={handleMyAddressClick}
                          sx={{
                            fontWeight: 600,
                            textDecoration: "underline",
                            color: theme.palette.info?.main || "#3979e0",
                            cursor: "pointer",
                          }}
                        >
                          {t("My Address")}
                        </Box>{" "}
                        {t("page to switch between your places faster.")}
                      </>
                    ) : pickMode ? (
                      t("Use your current location or pick a point on the map.")
                    ) : (
                      t("Set your delivery location to get started.")
                    )}
                  </Typography>
                </Stack>
              </Stack>
            )}
          </Box>

          <Stack
            direction="row"
            gap={{ xs: "10px", sm: "20px" }}
            sx={{
              px: { xs: "16px", sm: "24px" },
              pt: "16px",
              pb: { xs: "16px", sm: "20px" },
              borderTop: `1px solid ${theme.palette.divider}`,
              boxShadow: `0px -1px 2px ${alpha("#000", 0.1)}, 0px -1px 2px ${alpha("#000", 0.05)}`,
            }}
          >
            <Button
              fullWidth
              onClick={handleAgreeLocation}
              startIcon={
                <i
                  className="fi fi-rr-location-crosshairs"
                  style={{ fontSize: "14px", display: "flex", lineHeight: 1 }}
                />
              }
              sx={{
                height: "40px",
                borderRadius: "8px",
                fontSize: { xs: "12px", sm: "16px" },
                fontWeight: 700,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                whiteSpace: "nowrap",
                px: { xs: "8px", sm: "16px" },
                "& .MuiButton-startIcon": { mr: { xs: "4px", sm: "8px" } },
                color: `${theme.palette.primary.contrastText} !important`,
                backgroundColor: theme.palette.primary.main,
                "&:hover": { backgroundColor: theme.palette.primary.dark },
              }}
            >
              {t("Current Location")}
            </Button>
            <Button
              fullWidth
              onClick={() => {
                onClose();
                setOpenMapModal(true);
              }}
              startIcon={
                <i
                  className="fi fi-rr-map"
                  style={{ fontSize: "14px", display: "flex", lineHeight: 1 }}
                />
              }
              sx={{
                height: "40px",
                borderRadius: "8px",
                fontSize: { xs: "12px", sm: "16px" },
                fontWeight: 700,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                whiteSpace: "nowrap",
                px: { xs: "8px", sm: "16px" },
                "& .MuiButton-startIcon": { mr: { xs: "4px", sm: "8px" } },
                color: theme.palette.neutral[1050],
                backgroundColor: theme.palette.neutral[200],
                "&:hover": { backgroundColor: theme.palette.neutral[200], opacity: 0.85 },
              }}
            >
              {t("Set From map")}
            </Button>
          </Stack>
        </Stack>
      </Drawer>

      {openMapModal && (
        <MapModal
          open={openMapModal}
          handleClose={handleCloseMapModal}
          selectedLocation={currentLatLngForMar}
          variant="pick"
          onLocationSaved={handleLocationSaved}
          // In pick mode MapModal only calls handleLocation + handleClose
          // (toparcel/fromReceiver skip its localStorage writes).
          {...(pickMode
            ? { toparcel: "1", fromReceiver: "1", handleLocation: handleMapPick }
            : {})}
        />
      )}
    </>
  );
};

export default AddressDeliveryDrawer;
