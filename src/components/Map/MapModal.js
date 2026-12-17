import React, { memo, useEffect, useState } from "react";
import { notifyLocationChanged } from "utils/locationChange";
import { setZoneId as persistZoneId } from "../../utils/zoneIdStorage";
import {
  Autocomplete,
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Drawer,
  IconButton,
  InputAdornment,
  Modal,
  Skeleton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  CustomBoxWrapper,
  LocationView,
  PrimaryButton,
  WrapperCurrentLocationPick,
} from "./map.style";
import { SearchLocationTextField } from "../landing-page/hero-section/HeroSection.style";
import UseCurrentLocation from "./UseCurrentLocation";
import CloseIcon from "@mui/icons-material/Close";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
  CustomTypographyGray,
} from "src/styled-components/CustomStyles.style";
import RoomIcon from "@mui/icons-material/Room";
import { useTranslation } from "react-i18next";
import useGetAutocompletePlace from "../../api-manage/hooks/react-query/google-api/usePlaceAutoComplete";
import useGetGeoCode from "../../api-manage/hooks/react-query/google-api/useGetGeoCode";
import useGetZoneId from "../../api-manage/hooks/react-query/google-api/useGetZone";
import useGetPlaceDetails from "../../api-manage/hooks/react-query/google-api/useGetPlaceDetails";
import { useDispatch, useSelector } from "react-redux";
import GoogleMapComponent from "./GoogleMapComponent";
import toast from "react-hot-toast";
import "simplebar-react/dist/simplebar.min.css";
import SimpleBar from "simplebar-react";

import { useGeolocated } from "react-geolocated";
import { FacebookCircularProgress } from "../loading-spinners/FacebookLoading";
import { setWishList } from "src/redux/slices/wishList";
import { useWishListGet } from "src/api-manage/hooks/react-query/wish-list/useWishListGet";
import { getToken } from "src/helper-functions/getToken";
import ModalExtendShrink from "./ModalExtendShrink";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { useGetWishList } from "api-manage/hooks/react-query/rental-wishlist/useGetWishlist";
import { useRouter } from "next/router";
import { ModuleSelection } from "../landing-page/hero-section/module-selection";
import { module_select_success } from "src/utils/toasterMessages";

const MapModal = ({
  open,
  handleClose,
  locationLoading,
  toparcel,
  handleLocation,
  disableAutoFocus,
  fromReceiver,
  fromStore,
  selectedLocation,
  fromparcel,
  fromAddAddress,
  variant,
  onLocationSaved,
  alwaysInlineOnLocationSaved,
}) => {
  const theme = useTheme();
  const router = useRouter();

  const isXSmall = useMediaQuery(theme.breakpoints.down("sm"));
  const { configData } = useSelector((state) => state.configData);
  const { t } = useTranslation();
  const [searchKey, setSearchKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [geoLocationEnable, setGeoLocationEnable] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [placeDetailsEnabled, setPlaceDetailsEnabled] = useState(false);
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [placeId, setPlaceId] = useState("");
  const [placeDescription, setPlaceDescription] = useState(undefined);
  const [location, setLocation] = useState(
    selectedLocation ? selectedLocation : configData?.default_location
  );
  const { selectedModule } = useSelector((state) => state.utilsData);
  const [zoneId, setZoneId] = useState(undefined);
  const [isLoadingCurrentLocation, setLoadingCurrentLocation] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({});
  const [rerenderMap, setRerenderMap] = useState(false);
  const [zoomToLocationToken, setZoomToLocationToken] = useState(0);
  const [zoneIdEnabled, setZoneIdEnabled] = useState(true);
  const [loadingAuto, setLoadingAuto] = useState(false);
  const [isDisablePickButton, setDisablePickButton] = useState(false);
  const [pickMapBoxHeightPx, setPickMapBoxHeightPx] = useState(null);
  const [openModuleSelection, setOpenModuleSelection] = useState(false);

  useEffect(() => {
    if (variant !== "pick" || !open || !isXSmall) return;
    const measure = () => setPickMapBoxHeightPx(Math.round(window.innerHeight * 0.92));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [variant, open, isXSmall]);
  const [isModalExpand, setIsModalExpand] = useState(false);
  const [currentLocationValue, setCurrentLactionValue] = useState({
    description: null,
  });
  const { data: places, isLoading: placesIsLoading } = useGetAutocompletePlace(
    searchKey,
    enabled
  );

  const dispatch = useDispatch();
  const { coords, isGeolocationAvailable, isGeolocationEnabled, getPosition } =
    useGeolocated({
      positionOptions: {
        enableHighAccuracy: false,
      },
      userDecisionTimeout: 5000,
      isGeolocationEnabled: true,
    });

  useEffect(() => {
    if (!places) return;
    // Support both API shapes — `suggestions` (Places Autocomplete v2)
    // and `predictions` (legacy). Never leave `predictions` undefined or
    // the Autocomplete crashes on `.map()`.
    const list = Array.isArray(places?.suggestions)
      ? places.suggestions.map((item) => ({
          place_id: item?.placePrediction?.placeId,
          description: `${
            item?.placePrediction?.structuredFormat?.mainText?.text ?? ""
          }${
            item?.placePrediction?.structuredFormat?.secondaryText?.text
              ? `, ${item.placePrediction.structuredFormat.secondaryText.text}`
              : ""
          }`,
        }))
      : Array.isArray(places?.predictions)
      ? places.predictions.map((item) => ({
          place_id: item?.place_id,
          description: item?.description ?? "",
        }))
      : [];
    setPredictions(list);
  }, [places]);
  const { data: geoCodeResults, refetch: refetchCurrentLocation } =
    useGetGeoCode(location, geoLocationEnable);
  useEffect(() => {
    if (geoCodeResults) {
      setCurrentLactionValue({
        description: geoCodeResults?.results?.[0]?.formatted_address,
      });
    } else {
      setCurrentLactionValue({
        description: "",
      });
    }
  }, [geoCodeResults]);

  // Reflect the resolved address in the search input — fires on initial
  // geocode, after picking a suggestion (which triggers a new geocode),
  // after dragging the pin, and after the "use current location" button.
  useEffect(() => {
    const desc = currentLocationValue?.description;
    if (desc) setSearchKey(desc);
  }, [currentLocationValue?.description]);
  const {
    data: zoneData,
    error: errorLocation,
    isLoading,
  } = useGetZoneId(location, zoneIdEnabled);
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (zoneData) {
        setZoneId(zoneData?.zone_id);
        if (fromReceiver !== "1" && toparcel !== "1" && !fromAddAddress) {
          persistZoneId(zoneData?.zone_id);
        }
      }
      if (!zoneData) {
        setZoneId(undefined);
      }
    }
  }, [zoneData]);
  const successHandler = () => {
    setLoadingAuto(false);
  };

  const { isLoading: isLoading2, data: placeDetails } = useGetPlaceDetails(
    placeId,
    placeDetailsEnabled,
    successHandler
  );
  //

  useEffect(() => {
    // place-api-details answers 200 with `{ error: { … } }` for a place id
    // Google no longer recognises. That body is truthy but carries no
    // `location`, and writing it here parks `location` as `{lat: undefined}`
    // — which keeps the Pick/Discover button disabled with no way to recover.
    const lat = placeDetails?.location?.latitude;
    const lng = placeDetails?.location?.longitude;
    if (lat !== undefined && lng !== undefined) {
      setLocation({ lat, lng });
    }
  }, [placeDetails]);
  useEffect(() => {
    if (placeDescription) {
      setCurrentLocation(placeDescription);
    }
  }, [placeDescription]);
  useEffect(() => {
    if (coords) {
      setCurrentLocation({
        lat: coords.latitude,
        lng: coords.longitude,
      });
    }
  }, []);

  const handleLocationSelection = (value) => {
    setPlaceId(value?.place_id);
    setPlaceDescription(value?.description);
  };
  const handleLocationSet = (values) => {
    setLocation(values);
  };

  // get module from localstorage
  const moduleType = getCurrentModuleType();
  const onSuccessHandler = (response) => {
    dispatch(setWishList(response));
  };
  const { refetch: wishlistRefetch } = useWishListGet(
    {},
    false,
    onSuccessHandler
  );
  const { refetch: rentalWishlistRefetch } = useGetWishList(onSuccessHandler);
  const handlePickLocationOnClick = () => {
    if (zoneId && geoCodeResults && location) {
      if (getToken()) {
        if (moduleType === "rental") {
          rentalWishlistRefetch();
        } else {
          wishlistRefetch();
        }
      }
      if (fromReceiver !== "1" && toparcel !== "1" && !fromAddAddress) {
        persistZoneId(zoneId);
      }
      if (fromReceiver !== "1" && toparcel !== "1" && !fromAddAddress) {
        localStorage.setItem(
          "location",
          geoCodeResults?.results?.[0]?.formatted_address
        );
        localStorage.setItem("currentLatLng", JSON.stringify(location));
      } else if (!fromAddAddress) {
        toast.success(t("New location has been set."));
      }

      if (fromAddAddress) {
        handleLocation(
          location,
          geoCodeResults?.results?.[0]?.formatted_address,
          zoneId
        );
      } else if (toparcel === "1") {
        handleLocation(location, geoCodeResults?.results?.[0]?.formatted_address);
        handleClose();
      } else {
        if (fromStore) {
          if (fromparcel) {
            localStorage.setItem(
              "location",
              geoCodeResults?.results?.[0]?.formatted_address
            );
            localStorage.setItem("currentLatLng", JSON.stringify(location));
            handleClose();
          } else {
            handleClose();
            notifyLocationChanged();
          }
        } else if (location && selectedModule && !alwaysInlineOnLocationSaved) {
          handleClose();
          notifyLocationChanged();
          if (onLocationSaved) {
            setTimeout(() => {
              onLocationSaved?.(geoCodeResults?.results?.[0]?.formatted_address);
            }, 300);
          }
        } else {
          if (onLocationSaved) {
            handleClose();
            setTimeout(() => {
              onLocationSaved?.(geoCodeResults?.results?.[0]?.formatted_address);
            }, 300);
          } else {
            setOpenModuleSelection(true);
          }
        }
      }
    }
  };

  const handleCloseModuleModal = (item) => {
    if (item) {
      toast.success(t(module_select_success));
      router.push("/home", undefined, { shallow: true });
    }
    setOpenModuleSelection(false);
    handleClose?.();
  };

  if (variant === "pick") {
    const notReady =
      isLoading ||
      !geoCodeResults?.results?.[0]?.formatted_address ||
      !zoneId;

    const pickContent = (
      <>
        <Stack
            direction="row"
            alignItems="flex-start"
            gap="12px"
            sx={{
              position: { xs: "absolute", sm: "static" },
              top: 0,
              left: 0,
              right: 0,
              zIndex: 2,
              bgcolor: theme.palette.background.paper,
              px: "12px",
              pt: "8px",
              pb: "12px",
              pr: "6px",
              flexShrink: 0,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Stack flex={1} minWidth={0} gap="4px" sx={{ pt: "8px", px: "8px" }}>
              <Typography
                sx={{
                  fontSize: "20px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.6px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {t("Pick a location")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "14px",
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                  color: theme.palette.neutral[500],
                }}
              >
                {t("Drag the pin or search to set your address")}
              </Typography>
            </Stack>
            <IconButton onClick={handleClose} sx={{ p: "12px", borderRadius: "16px" }}>
              <i
                className="fi fi-rr-cross-circle"
                style={{
                  fontSize: "20px",
                  display: "flex",
                  lineHeight: 1,
                  color: theme.palette.neutral[1050],
                }}
              />
            </IconButton>
          </Stack>

          <Box
            sx={{
              position: { xs: "absolute", sm: "relative" },
              top: { xs: 0, sm: "auto" },
              left: { xs: 0, sm: "auto" },
              right: { xs: 0, sm: "auto" },
              bottom: { xs: 0, sm: "auto" },
              zIndex: 1,
              flex: { xs: "none", sm: "none" },
              minHeight: 0,
              height: { xs: "100%", sm: "450px" },
            }}
          >
            {!!location && (!isXSmall || pickMapBoxHeightPx) ? (
              <GoogleMapComponent
                mapmodal
                setDisablePickButton={setDisablePickButton}
                setLocationEnabled={setLocationEnabled}
                setLocation={handleLocationSet}
                setCurrentLocation={setCurrentLocation}
                locationLoading={locationLoading}
                location={location}
                setPlaceDetailsEnabled={setPlaceDetailsEnabled}
                placeDetailsEnabled={placeDetailsEnabled}
                locationEnabled={locationEnabled}
                setPlaceDescription={setPlaceDescription}
                height={isXSmall ? `${pickMapBoxHeightPx}px` : "450px"}
                maxHeight={isXSmall ? `${pickMapBoxHeightPx}px` : "450px"}
                left={isXSmall ? "16px" : undefined}
                bottom={isXSmall ? "96px" : undefined}
                zoomToLocationToken={zoomToLocationToken}
              />
            ) : (
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{ position: "absolute", inset: 0 }}
              >
                <FacebookCircularProgress />
                <CustomTypographyGray nodefaultfont="true">
                  {t("Please wait sometimes")}
                </CustomTypographyGray>
              </Stack>
            )}

            <Box
              sx={{
                position: "absolute",
                top: { xs: "76px", sm: "20px" },
                left: "50%",
                transform: "translateX(-50%)",
                width: { xs: "calc(100% - 32px)", sm: "680px" },
                maxWidth: "calc(100% - 32px)",
                zIndex: 5,
              }}
            >
              {loadingAuto ? (
                <Skeleton width="100%" height="44px" variant="rectangular" />
              ) : (
                <Autocomplete
                  fullWidth
                  freeSolo
                  id="combo-box-demo-pick-variant"
                  getOptionLabel={(option) =>
                    typeof option === "string" ? option : option?.description || ""
                  }
                  filterOptions={(x) => x}
                  options={predictions || []}
                  onChange={(event, value) => {
                    if (value) {
                      if (typeof value === "string") {
                        setLoadingAuto(true);
                        handleLocationSelection(predictions?.[0]);
                      } else {
                        handleLocationSelection(value);
                      }
                    }
                    setPlaceDetailsEnabled(true);
                  }}
                  inputValue={searchKey}
                  onInputChange={(event, newInputValue, reason) => {
                    if (reason === "reset") return;
                    setSearchKey(newInputValue);
                    setEnabled(!!newInputValue);
                  }}
                  clearOnBlur={false}
                  value={currentLocationValue}
                  loading={placesIsLoading}
                  loadingText={t("Search suggestions are loading...")}
                  slotProps={{ popper: { sx: { zIndex: 1700 } } }}
                  componentsProps={{ popper: { sx: { zIndex: 1700 } } }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={null}
                      placeholder={t("Search location")}
                      sx={{
                        width: "100%",
                        backgroundColor: theme.palette.background.paper,
                        borderRadius: "8px",
                        boxShadow: "0px 0px 8px rgba(0,0,0,0.1)",
                        "& .MuiOutlinedInput-root": {
                          height: "44px",
                          borderRadius: "8px",
                          gap: "8px",
                          pl: "16px !important",
                          pr: "16px !important",
                          color: theme.palette.neutral[1050],
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: `${theme.palette.divider} !important`,
                          borderWidth: "1px !important",
                        },
                        "& .MuiOutlinedInput-input, & .MuiAutocomplete-input": {
                          p: "0 !important",
                        },
                      }}
                      InputProps={{
                        ...params.InputProps,
                        startAdornment: (
                          <InputAdornment position="start" sx={{ m: 0 }}>
                            <i
                              className="fi fi-rr-marker"
                              style={{
                                fontSize: "16px",
                                display: "flex",
                                lineHeight: 1,
                                color: theme.palette.neutral[500],
                              }}
                            />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end" sx={{ m: 0 }}>
                            <i
                              className="fi fi-rr-search"
                              style={{
                                fontSize: "16px",
                                display: "flex",
                                lineHeight: 1,
                                color: theme.palette.neutral[500],
                              }}
                            />
                          </InputAdornment>
                        ),
                      }}
                      onChange={(event) => {
                        setSearchKey(event.target.value);
                        setEnabled(!!event.target.value);
                      }}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") setSearchKey(e.target.value);
                      }}
                    />
                  )}
                />
              )}
            </Box>

            <Box
              sx={{
                position: "absolute",
                right: "16px",
                bottom: { xs: "96px", sm: "16px" },
                zIndex: 5,
              }}
            >
              <UseCurrentLocation
                setLoadingCurrentLocation={setLoadingCurrentLocation}
                setLocationEnabled={setLocationEnabled}
                setLocation={setLocation}
                coords={coords}
                refetchCurrentLocation={refetchCurrentLocation}
                setRerenderMap={setRerenderMap}
                isLoadingCurrentLocation={isLoadingCurrentLocation}
                isGeolocationEnabled={isGeolocationEnabled}
                fromMapModal={true}
                onZoomRequest={() => setZoomToLocationToken((prev) => prev + 1)}
              />
            </Box>
          </Box>

          <Stack
            gap="8px"
            sx={{
              position: { xs: "absolute", sm: "static" },
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 2,
              bgcolor: theme.palette.background.paper,
              flexShrink: 0,
              px: { xs: "16px", sm: "32px" },
              pt: "16px",
              pb: { xs: "16px", sm: "20px" },
              borderTop: `1px solid ${theme.palette.divider}`,
            }}
          >
            {!isLoading &&
              geoCodeResults?.results?.[0]?.formatted_address &&
              !zoneId && (
                <Typography
                  color="error"
                  sx={{ fontSize: "13px", textAlign: "center" }}
                >
                  {t("Sorry, we are not available in this area yet.")}
                </Typography>
              )}
            <Button
              fullWidth
              onClick={() => {
                if (notReady) return;
                handlePickLocationOnClick();
              }}
              sx={{
                height: "40px",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                gap: "8px",
                color: `${theme.palette.primary.contrastText} !important`,
                backgroundColor: theme.palette.primary.main,
                "&:hover": { backgroundColor: theme.palette.primary.dark },
              }}
            >
              {isLoading && <CircularProgress size={16} color="inherit" />}
              {t("Confirm Location")}
            </Button>
          </Stack>
        </>
      );

    if (isXSmall) {
      return (
        <Drawer
          anchor="bottom"
          open={open}
          onClose={handleClose}
          sx={{
            zIndex: 1600,
            "& .MuiDrawer-paper": {
              height: "92dvh",
              maxHeight: "92dvh",
              borderTopLeftRadius: "20px",
              borderTopRightRadius: "20px",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            },
          }}
        >
          {pickContent}
        </Drawer>
      );
    }

    return (
      <Modal
        open={open}
        onClose={handleClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{ backdrop: { timeout: 500 } }}
        sx={{ zIndex: 1600 }}
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { sm: "90%", md: "800px" },
            height: "auto",
            maxHeight: "90vh",
            maxWidth: "100vw",
            bgcolor: theme.palette.background.paper,
            borderRadius: "20px",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            outline: "none",
          }}
        >
          {pickContent}
        </Box>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
        // CustomModal (used by GetLocationAlert + others) pins itself at
        // zIndex: 1500. Sit above that so the map isn't covered by the
        // dialog that opened it.
        sx={{ zIndex: 1600 }}
      >
        <CustomBoxWrapper
          expand={isModalExpand ? "true" : "false"}
          sx={{
            display: openModuleSelection ? "none" : "inherit",
            padding: isModalExpand ? 0 : { xs: "15px", md: "1.5rem" },
            borderRadius: isModalExpand ? "0px" : { xs: "8px", md: "20px" },
            minHeight: "400px",
            // Fullscreen when expanded: pin to the viewport so width/height 100%
            // actually fills. A plain `position: relative` box wouldn't expand
            // reliably. Collapsed keeps the centered dialog from map.style.
            ...(isModalExpand
              ? {
                  position: "fixed",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  maxWidth: "none",
                  transform: "none",
                  m: 0,
                }
              : { position: "relative" }),
          }}
        >
          <IconButton
            onClick={handleClose}
            sx={{ position: "absolute", top: 5, right: 8, zIndex: 999 }}
          >
            <CloseIcon sx={{ fontSize: { xs: "18px", md: "24px" } }} />
          </IconButton>
          <CustomStackFullWidth spacing={2}>
            <SimpleBar
              style={{
                maxHeight: isModalExpand ? "100vh" : "65vh",
                paddingRight: isModalExpand ? "0px" : "15px",
              }}
            >
              {/* Header hidden in fullscreen — expanded view is just the map,
                  search bar, and close button. */}
              {!isModalExpand && (
                <>
                  <Typography
                    fontSize={{ xs: "14px", md: "1rem" }}
                    fontWeight={500}
                  >
                    {t("Pick Location")}
                  </Typography>
                  <Typography
                    fontSize={{ xs: "12px", md: "14px" }}
                    fontWeight={400}
                    color={theme.palette.neutral[500]}
                  >
                    {t(
                      "Sharing your location improves search accuracy and delivery estimates for smoother order delivery."
                    )}
                  </Typography>
                </>
              )}
              <CustomStackFullWidth
                sx={{
                  position: { xs: "relative", md: "absolute" },
                  width: { xs: "100%", md: "90%" },
                  // Fullscreen: float the search near the top edge over the map;
                  // collapsed keeps the original 20% offset next to the header.
                  top: { md: isModalExpand ? "16px" : "20%" },
                  zIndex: 999,
                  maxWidth: { xs: "100%", md: "600px" },
                  right: { md: isModalExpand ? "60px" : "5%" },
                  mt: { xs: 1, md: 0 },
                  px: { xs: isModalExpand ? "12px" : 0, md: 0 },
                }}
              >
                {loadingAuto ? (
                  <Skeleton width="100%" height="40px" variant="rectangular" />
                ) : (
                  <Autocomplete
                    fullWidth
                    freeSolo
                    id="combo-box-demo"
                    getOptionLabel={(option) =>
                      typeof option === "string"
                        ? option
                        : option?.description || ""
                    }
                    // Server-side suggestions: skip MUI's client-side
                    // substring filter so backend results render as-is.
                    filterOptions={(x) => x}
                    options={predictions || []}
                    onChange={(event, value) => {
                      if (value) {
                        if (typeof value === "string") {
                          setLoadingAuto(true);
                          handleLocationSelection(predictions?.[0]);
                        } else {
                          handleLocationSelection(value);
                        }
                      }
                      setPlaceDetailsEnabled(true);
                    }}
                    // Controlled input — without this, the input text snaps
                    // back to `currentLocationValue.description` (geocoded
                    // address) whenever it resolves, swallowing the user's
                    // typing. `searchKey` is the source of truth here.
                    inputValue={searchKey}
                    onInputChange={(event, newInputValue, reason) => {
                      if (reason === "reset") return;
                      setSearchKey(newInputValue);
                      setEnabled(!!newInputValue);
                    }}
                    clearOnBlur={false}
                    value={currentLocationValue}
                    loading={placesIsLoading}
                    loadingText={t("Search suggestions are loading...")}
                    // The parent Modal pins itself at zIndex 1600. MUI's
                    // Autocomplete popper defaults to theme.zIndex.modal
                    // (1300), so the suggestion dropdown was rendering
                    // BEHIND the modal — visible in the DOM but hidden
                    // from view. Float it above the modal.
                    slotProps={{ popper: { sx: { zIndex: 1700 } } }}
                    componentsProps={{
                      popper: { sx: { zIndex: 1700 } },
                    }}
                    renderInput={(params) => (
                      <SearchLocationTextField
                        sx={{
                          borderRadius: "4px",
                          border: (theme) =>
                            `1px solid ${theme.palette.neutral[200]}`,
                          "& .MuiOutlinedInput-root": {
                            height: "40px",
                          },
                        }}
                        frommap="true"
                        label={null}
                        {...params}
                        placeholder={t("Search location")}
                        onChange={(event) => {
                          setSearchKey(event.target.value);
                          if (event.target.value) {
                            setEnabled(true);
                          } else {
                            setEnabled(false);
                          }
                        }}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            setSearchKey(e.target.value);
                          }
                        }}
                      />
                    )}
                  />
                )}
              </CustomStackFullWidth>
              <CustomBoxFullWidth
                sx={{
                  mt: isModalExpand ? 0 : 1,
                  color: (theme) => theme.palette.neutral[1000],
                  p: isModalExpand ? 0 : "5px",
                  position: "relative",
                }}
              >
                {/* Address bar hidden in fullscreen — expanded view keeps only
                    the map, search bar, and close button. */}
                {!isModalExpand && (
                  <LocationView>
                    {geoCodeResults?.results?.length > 0 ? (
                      <>
                        <RoomIcon fontSize="small" color="primary" />
                        <Typography>
                          {geoCodeResults?.results?.[0]?.formatted_address}
                        </Typography>
                      </>
                    ) : (
                      <>
                        <Skeleton variant="rounded" width={300} height={20} />
                      </>
                    )}
                  </LocationView>
                )}
                {!!location ? (
                  <GoogleMapComponent
                    mapmodal
                    setDisablePickButton={setDisablePickButton}
                    setLocationEnabled={setLocationEnabled}
                    setLocation={handleLocationSet}
                    setCurrentLocation={setCurrentLocation}
                    locationLoading={locationLoading}
                    location={location}
                    setPlaceDetailsEnabled={setPlaceDetailsEnabled}
                    placeDetailsEnabled={placeDetailsEnabled}
                    locationEnabled={locationEnabled}
                    setPlaceDescription={setPlaceDescription}
                    isModalExpand={isModalExpand}
                    setIsModalExpand={setIsModalExpand}
                    zoomToLocationToken={zoomToLocationToken}
                  />
                ) : (
                  <CustomStackFullWidth
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      minHeight: "300px",
                    }}
                  >
                    <FacebookCircularProgress />
                    <CustomTypographyGray nodefaultfont="true">
                      {t("Please wait sometimes")}
                    </CustomTypographyGray>
                  </CustomStackFullWidth>
                )}
                <WrapperCurrentLocationPick
                  alignItems="center"
                  isXsmall={isXSmall}
                  spacing={{ xs: 1, md: 2 }}
                >
                  <ModalExtendShrink
                    isModalExpand={isModalExpand}
                    setIsModalExpand={setIsModalExpand}
                    t={t}
                  />
                  <UseCurrentLocation
                    setLoadingCurrentLocation={setLoadingCurrentLocation}
                    setLocationEnabled={setLocationEnabled}
                    setLocation={setLocation}
                    coords={coords}
                    refetchCurrentLocation={refetchCurrentLocation}
                    setRerenderMap={setRerenderMap}
                    isLoadingCurrentLocation={isLoadingCurrentLocation}
                    isGeolocationEnabled={isGeolocationEnabled}
                    fromMapModal={true}
                    onZoomRequest={() =>
                      setZoomToLocationToken((prev) => prev + 1)
                    }
                  />
                </WrapperCurrentLocationPick>
              </CustomBoxFullWidth>
            </SimpleBar>
            {/* Footer actions hidden in fullscreen — the shrink control on the
                map returns to the normal view to pick the location. */}
            {!isModalExpand && (
              <CustomStackFullWidth
                alignItems="center"
                justifyContent="flex-end"
                direction={{ xs: "column", md: "row" }}
                sx={{
                  gap: "1rem",
                  paddingInlineEnd: "1rem",
                  width: "100%",
                }}
              >
                <Button
                  onClick={handleClose}
                  variant="outlined"
                  sx={{
                    width: { xs: "100%", md: "auto" }, // 👈 full width only mobile
                    minWidth: { md: "150px" },
                    backgroundColor: (theme) => theme.palette.neutral[300],
                    color: (theme) => theme.palette.neutral[1000],
                  }}
                >
                  {t("Cancel")}
                </Button>

                {errorLocation?.response?.data ? (
                  <Button
                    aria-label="picklocation"
                    disabled={locationLoading}
                    variant="contained"
                    color="error"
                    sx={{
                      width: { xs: "100%", md: "auto" }, // 👈 full width only mobile
                      minWidth: { md: "150px" },
                    }}
                    onClick={() => {
                      if (zoneId) {
                        persistZoneId(zoneId);
                      }
                      handleClose();
                    }}
                  >
                    {errorLocation?.response?.data?.errors[0]?.message}
                  </Button>
                ) : (
                  <>
                    {!isLoading &&
                      geoCodeResults?.results?.[0]?.formatted_address &&
                      !zoneId && (
                        <Typography
                          color="error"
                          sx={{ fontSize: "14px", textAlign: "center" }}
                        >
                          {t("Sorry, we are not available in this area yet.")}
                        </Typography>
                      )}
                    <Button
                      variant="contained"
                      sx={{
                        width: { xs: "100%", md: "auto" }, // 👈 full width only mobile
                        minWidth: { md: "150px" },
                        gap: "8px",
                      }}
                      onClick={() => {
                        const notReady =
                          isLoading ||
                          !geoCodeResults?.results?.[0]?.formatted_address ||
                          !zoneId;
                        if (notReady) return;
                        handlePickLocationOnClick();
                      }}
                    >
                      {isLoading && (
                        <CircularProgress size={16} color="inherit" />
                      )}
                      {t("Pick Locations")}
                    </Button>
                  </>
                )}
              </CustomStackFullWidth>
            )}
          </CustomStackFullWidth>
        </CustomBoxWrapper>
      </Modal>
      {openModuleSelection && (
        <ModuleSelection
          location={currentLocation}
          closeModal={handleCloseModuleModal}
          disableAutoFocus={disableAutoFocus}
          zoneId={zoneId}
          autoSelect
        />
      )}
    </>
  );
};

export default memo(MapModal);
