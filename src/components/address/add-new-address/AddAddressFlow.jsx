import React, { useState } from "react";
import dynamic from "next/dynamic";
import AddAddressDrawer from "./AddAddressDrawer";

const MapModal = dynamic(() => import("../../Map/MapModal"));

const STEPS = { map: "map", drawer: "drawer" };

const AddAddressFlow = ({ open, onClose, editAddress, configData, refetch }) => {
  const initialStep = editAddress ? STEPS.drawer : STEPS.map;
  const [step, setStep] = useState(initialStep);
  const [location, setLocation] = useState(
    editAddress
      ? { lat: editAddress?.latitude, lng: editAddress?.longitude, address: editAddress?.address }
      : null
  );
  const [draft, setDraft] = useState(null);

  if (!open) return null;

  const handleLocationPicked = (loc, address, zoneId) => {
    setLocation({ lat: loc?.lat, lng: loc?.lng, address, zoneId });
    setStep(STEPS.drawer);
  };

  const handleEditLocation = (currentDraft) => {
    setDraft(currentDraft);
    setStep(STEPS.map);
  };

  const handleClose = () => {
    setStep(initialStep);
    setDraft(null);
    onClose();
  };

  return (
    <>
      {step === STEPS.map && (
        <MapModal
          open={step === STEPS.map}
          handleClose={handleClose}
          handleLocation={handleLocationPicked}
          variant="pick"
          selectedLocation={
            location?.lat && location?.lng
              ? { lat: location.lat, lng: location.lng }
              : undefined
          }
          fromAddAddress
        />
      )}

      {step === STEPS.drawer && location && (
        <AddAddressDrawer
          open={step === STEPS.drawer}
          onClose={handleClose}
          editAddress={editAddress}
          location={location}
          draft={draft}
          onEditLocation={handleEditLocation}
          configData={configData}
          refetch={refetch}
          onSaved={handleClose}
        />
      )}
    </>
  );
};

export default AddAddressFlow;
