import React from "react";
import ClosedNowOverlay from "./ClosedNowOverlay";

const ClosedNow = ({ active, open, borderRadius }) => {
  const isManuallyClosed = active !== undefined && active !== null && !active;
  const isScheduleClosed = open === 0;
  if (isManuallyClosed || isScheduleClosed) {
    return <ClosedNowOverlay borderRadius={borderRadius} />;
  }
  return null;
};

ClosedNow.propTypes = {};

export default ClosedNow;
