import React, { useState } from "react";

import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { t } from "i18next";
import DialogContent from "@mui/material/DialogContent";
import FormLabel from "@mui/material/FormLabel";
import FormControlLabel from "@mui/material/FormControlLabel";
import RadioGroup from "@mui/material/RadioGroup";
import FormControl from "@mui/material/FormControl";
import Radio from "@mui/material/Radio";
import Checkbox from "@mui/material/Checkbox";
import DialogActions from "@mui/material/DialogActions";
import { Button, Stack } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";

import { WrapperForCustomDialogConfirm } from "../../custom-dialog/confirm/CustomDialogConfirm.style";
import { CustomStackFullWidth } from "../../../styled-components/CustomStyles.style";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import toast from "react-hot-toast";
import CustomTextFieldWithFormik from "../../form-fields/CustomTextFieldWithFormik";

const CancelOrder = ({
  cancelReason,
  orderLoading,
  setCancelReason,
  cancelReasonsData,
  setModalOpen,
  handleOnSuccess,
  additionalInfo,
  setAdditionalInfo,
  isParcel,
  orderStatus,
  setReturnFareOpenModal,
  configData,
  loading,
  cancelLoading,
  orderId
}) => {
  const commentFieldKey = `cancel-order-comment-${orderId ?? "closed"}`;
  const [value, setValue] = useState();
  const handleChange = (newValue) => {
    if (typeof newValue === 'object' && newValue.target) {
      // For radio buttons
      setCancelReason(newValue.target.value);
    } else {
      // For multi-select arrays
      setCancelReason(newValue);
    }
  };
  const onClose = () => {
    setModalOpen(false);
  };

  const hanleClick = () => {
    setReturnFareOpenModal(true)
    setModalOpen(false)
  }
  return (
    <>
      {isParcel ? (
        <WrapperForCustomDialogConfirm width="27rem">
          <CustomStackFullWidth spacing={1}>

            <DialogContent sx={{ padding: "10px 24px" }}>
              <CustomStackFullWidth>
                <FormControl component="fieldset">
                  <Typography fontWeight="500" fontSize="14px" paddingY=".5rem">
                    {t("Please select cancellation reason")}
                  </Typography>
                  <Stack spacing={1}>
                    {cancelReasonsData &&
                      cancelReasonsData?.data?.length > 0 &&
                      cancelReasonsData?.data?.map((reason) => {
                        return (
                          <FormControlLabel
                            key={reason?.id}
                            checked={
                              Array.isArray(cancelReason)
                                ? cancelReason.includes(reason.reason)
                                : cancelReason === reason.reason
                            }
                            onChange={(event) => {
                              const isChecked = event.target.checked;
                              const reasonValue = reason.reason;

                              if (Array.isArray(cancelReason)) {
                                // Multi-select mode
                                if (isChecked) {
                                  setCancelReason([...cancelReason, reasonValue]);
                                } else {
                                  setCancelReason(cancelReason.filter(r => r !== reasonValue));
                                }
                              } else {
                                // Convert to array for multi-select
                                if (isChecked) {
                                  setCancelReason(cancelReason ? [cancelReason, reasonValue] : [reasonValue]);
                                } else {
                                  setCancelReason([]);
                                }
                              }
                            }}
                            control={<Checkbox />}
                            label={reason.reason}
                            labelPlacement="start"
                            sx={{
                              justifyContent: "space-between",
                              marginLeft: 0,
                              marginRight: 0,
                              border: (theme) => (Array.isArray(cancelReason)
                                ? cancelReason.includes(reason.reason)
                                : cancelReason === reason.reason)
                                ? "none"
                                : `1px solid ${theme.palette.divider}`,
                              borderRadius: "10px",
                              padding: "2px 12px",
                              transition: "all 0.2s ease-in-out",
                              boxShadow: (theme) => (Array.isArray(cancelReason)
                                ? cancelReason.includes(reason.reason)
                                : cancelReason === reason.reason)
                                ? `0 2px 8px ${theme.palette.action.selected}`
                                : "none",
                              backgroundColor: (theme) => (Array.isArray(cancelReason)
                                ? cancelReason.includes(reason.reason)
                                : cancelReason === reason.reason)
                                ? theme.palette.action.selected
                                : "transparent",
                              "& .MuiFormControlLabel-label": {
                                color: (theme) => (Array.isArray(cancelReason)
                                  ? cancelReason.includes(reason.reason)
                                  : cancelReason === reason.reason)
                                  ? theme.palette.text.primary
                                  : theme.palette.text.secondary,
                                fontWeight: (Array.isArray(cancelReason)
                                  ? cancelReason.includes(reason.reason)
                                  : cancelReason === reason.reason)
                                  ? "500"
                                  : "normal"
                              },
                              "&:hover": {
                                backgroundColor: (theme) => theme.palette.action.hover
                              }
                            }}
                          />
                        );
                      })}
                  </Stack>
                </FormControl>
                <Typography mt="10px" mb="6px" fontWeight="600" fontSize="14px">{t("Comments")}</Typography>
                <CustomTextFieldWithFormik
                  key={commentFieldKey}
                  id="outlined-multiline-static"
                  placeholder={t("Type here your cancel reason...")}
                  multiline
                  rows={4}
                  value={additionalInfo}
                  onChangeHandler={(val) => setAdditionalInfo(val)}
                />
              </CustomStackFullWidth>
            </DialogContent>
            <DialogActions sx={{ paddingX: "20px" }}>
              <Stack
                direction="column"
                alignItems="center"
                justifyContent="center"
                width="100%"
                spacing={2}
              >
                {orderStatus === "pending" || (configData?.parcel_cancellation_basic_setup && configData?.parcel_cancellation_basic_setup?.return_fee_status !== "1") ? (
                  <LoadingButton
                    loading={orderLoading}
                    onClick={handleOnSuccess}
                    variant="contained"
                    sx={{ width: "100%" }}
                  >
                    {t("Submit")}
                  </LoadingButton>
                ) : (
                  <LoadingButton
                    loading={orderLoading}
                    onClick={hanleClick}
                    variant="contained"
                    sx={{ width: "100%" }}
                  >
                    {t("Next")}
                  </LoadingButton>
                )}

                <Typography onClick={() => setModalOpen(false)} fontWeight="600" sx={{ textDecoration: "underline", cursor: "pointer", color: theme=>theme.palette.neutral[1000] }} variant="body2" >{t("Continue Delivery")}</Typography>
              </Stack>

            </DialogActions>
          </CustomStackFullWidth>
        </WrapperForCustomDialogConfirm>
      ) : (
        <WrapperForCustomDialogConfirm width="28rem">
          <CustomStackFullWidth spacing={1.5}>
            <DialogTitle id="alert-dialog-title" sx={{ padding: "16px 24px 0" }}>
              <Typography textAlign="center" variant="h6" fontWeight="600" noWrap>
                {t("What’s Wrong With This Order?")}
              </Typography>
            </DialogTitle>
            <DialogContent sx={{ padding: "10px 24px" }}>
              <CustomStackFullWidth spacing={1}>
                <FormControl component="fieldset" fullWidth>
                  {cancelReasonsData?.data?.length > 0 && (
                    <Typography fontWeight="600" variant="h6" paddingY=".5rem">
                      {t("Cancel Reason")}
                    </Typography>
                  )}

                  <RadioGroup
                    aria-label="gender"
                    name="gender1"
                    value={cancelReason}
                    onChange={handleChange}
                  >
                    <Stack spacing={1}>
                      {cancelReasonsData &&
                        cancelReasonsData?.data?.length > 0 &&
                        cancelReasonsData?.data?.map((reason) => {
                          const isSelected = reason.reason == cancelReason;
                          return (
                            <FormControlLabel
                              key={reason?.id}
                              value={reason.reason}
                              checked={isSelected ? cancelReason : false}
                              editable={true}
                              control={<Radio />}
                              label={reason.reason}
                              labelPlacement="start"
                              sx={{
                                justifyContent: "space-between",
                                marginLeft: 0,
                                marginRight: 0,
                                border: (theme) => isSelected
                                  ? "none"
                                  : `1px solid ${theme.palette.divider}`,
                                borderRadius: "10px",
                                padding: "2px 12px",
                                transition: "all 0.2s ease-in-out",
                                backgroundColor: (theme) => isSelected
                                  ? theme.palette.action.selected
                                  : "transparent",
                                "& .MuiFormControlLabel-label": {
                                  color: (theme) => isSelected
                                    ? theme.palette.text.primary
                                    : theme.palette.text.secondary,
                                  fontWeight: isSelected ? "500" : "normal"
                                },
                                "&:hover": {
                                  backgroundColor: (theme) => theme.palette.action.hover
                                }
                              }}
                            />
                          );
                        })}
                    </Stack>
                  </RadioGroup>
                </FormControl>
                <Typography mt="10px" mb="6px" fontWeight="600" fontSize="14px">{t("Comments")}</Typography>
                <CustomTextFieldWithFormik
                  key={commentFieldKey}
                  id="outlined-multiline-static"
                  placeholder={t("Type here your cancel reason...")}
                  multiline
                  rows={4}
                  value={additionalInfo}
                  onChangeHandler={(val) => setAdditionalInfo(val)}
                />

              </CustomStackFullWidth>
            </DialogContent>
            <DialogActions sx={{ padding: "8px 20px 20px" }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="center"
                width="100%"
                spacing={2}
              >
                <Button
                  variant="contained"
                  onClick={onClose}
                  sx={{
                    width: "100%",
                    backgroundColor: (theme) => theme.palette.neutral[300],
                    color: (theme) => theme.palette.neutral[1000],

                    "&:hover": {
                      backgroundColor: (theme) => theme.palette.neutral[400],
                    },
                  }}
                >
                  {t("Back")}
                </Button>
                <LoadingButton
                  loading={cancelLoading || orderLoading}
                  onClick={handleOnSuccess}
                  variant="contained"
                  sx={{ width: "100%" }}
                >
                  {t("Submit")}
                </LoadingButton>
              </Stack>
            </DialogActions>
          </CustomStackFullWidth>
        </WrapperForCustomDialogConfirm>
      )}
    </>
  );
};

export default CancelOrder;
