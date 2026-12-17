import React, {useEffect} from "react";
import { Stack } from "@mui/system";
import MapComponent from "components/Map/location-view/MapComponent";
import { IconButton } from "@mui/material";
import GpsFixedIcon from "@mui/icons-material/GpsFixed";

const TrackOrderMap = ({
  trackOrderData,
  userLocation,
  getCurrentLocation,
  mapContainerStyle,
  inSheet,
}) => {
  const [dLat, setDLat] = React.useState({
    lat: 0,
    lng: 0,
  });

  useEffect(() => {
    if (trackOrderData?.delivery_man) {
      setDLat({
        lat: trackOrderData.delivery_man.lat,
        lng: trackOrderData.delivery_man.lng,
      });
    }
  }, [trackOrderData?.delivery_man?.lat]);
  const riderPosition = inSheet
    ? {
        lat: trackOrderData?.delivery_man?.lat ?? 0,
        lng: trackOrderData?.delivery_man?.lng ?? 0,
      }
    : dLat;
  return (
    <Stack
      paddingInline={inSheet ? "0px" : { xs: "0px", md: "25px" }}
      position="relative"
      width="100%"

    >
      <MapComponent
        latitude={userLocation.lat}
        longitude={userLocation?.lng}
        deliveryManLat={
          trackOrderData?.delivery_man!==null
            ? riderPosition?.lat
            : trackOrderData?.module_type === "parcel"
            ? trackOrderData?.receiver_details?.latitude
            : trackOrderData?.store?.latitude
        }
        deliveryManLng={
          trackOrderData?.delivery_man!==null
            ? riderPosition?.lng
            : trackOrderData?.module_type === "parcel"
            ? trackOrderData?.receiver_details?.longitude
            : trackOrderData?.store?.longitude
        }
        isStore={trackOrderData?.order_status === "picked_up" || trackOrderData?.order_status === "handover" ? false : true}
        store={trackOrderData?.store}
        deliveryMan={trackOrderData?.delivery_man}
        receiver={trackOrderData?.delivery_address}
        mapContainerStyle={mapContainerStyle}
      />

    </Stack>
  );
};

export default TrackOrderMap;
