const useOrderFeatureFlags = (configData, storeData) => {
  const canPrescriptionOrder =
    Boolean(configData?.prescription_order_status) &&
    Boolean(storeData?.prescription_order);
  const canRepeatOrder =
    Boolean(configData?.repeat_order_status) &&
    Boolean(storeData?.repeat_order);
  const canScheduleOrder =
    Boolean(configData?.schedule_order) && Boolean(storeData?.schedule_order);

  return { canPrescriptionOrder, canRepeatOrder, canScheduleOrder };
};

export default useOrderFeatureFlags;
