import React from "react";
import AddressDeliveryDrawer from "./AddressDeliveryDrawer";

const AddressReselectPopover = (props) => {
  const { onClose, open, t, address, setAddress, token, currentLatLngForMar } = props;

  return (
    <AddressDeliveryDrawer
      open={open}
      onClose={onClose}
      t={t}
      address={address}
      setAddress={setAddress}
      token={token}
      currentLatLngForMar={currentLatLngForMar}
    />
  );
};

AddressReselectPopover.propTypes = {};

export default AddressReselectPopover;
