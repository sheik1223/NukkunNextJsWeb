import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import Dialog from "@mui/material/Dialog";
import { Button, IconButton, Stack } from "@mui/material";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import { useFormik } from "formik";
import LoadingButton from "@mui/lab/LoadingButton";
import * as Yup from "yup";
import { WrapperForCustomDialogConfirm } from "../../../custom-dialog/confirm/CustomDialogConfirm.style";
import { CustomStackFullWidth } from "../../../../styled-components/CustomStyles.style";
import CustomSelectWithFormik from "../../../custom-select/CustomSelectWithFormik";
import CustomTextFieldWithFormik from "../../../form-fields/CustomTextFieldWithFormik";
import MultiFileUploader from "../../../multi-file-uploader/MultiFileUploader";
import { useGetRefundReasons } from "../../../../api-manage/hooks/react-query/refund-request/useGetRefundReasons";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import CloseIcon from "@mui/icons-material/Close";
import { useTheme } from "@emotion/react";
const acceptedFileInputFormat =
  "application/pdf,image/*,text/plain,.doc, .docx,.txt";
const supportedFormatMultiImages = [
  "jpg",
  "jpeg",
  "gif",
  "png",
  "pdf",
  "doc",
  "docx",
  "deb",
];
const RefundModal = (props) => {
  const {
    open,
    onClick,
    onClose,
    onSuccess,
    dialogTexts,
    formSubmit,
    refundIsLoading,
    isBooking,
  } = props;
  const { data: reasonsData, refetch } = useGetRefundReasons();
  const theme = useTheme();
  const isLoggedIn = useIsLoggedIn();
  useEffect(() => {
    if (isBooking) return;
    if (isLoggedIn) {
      refetch();
    }

  }, [isBooking, isLoggedIn]);

  const { t } = useTranslation();
  const RefundRequestFormik = useFormik({
    initialValues: {
      customer_reason: "",
      customer_note: "",
      identity_image: "",
    },
    // validationSchema: Yup.object({
    //   customer_reason: Yup.string().required(t("Please select a reason")),
    // }),
    // validationSchema: ValidationSchemaForRestaurant(),
    onSubmit: async (values, helpers) => {
      try {
        formSubmitOnSuccess(values);
      } catch (err) { }
    },
  });

  useEffect(() => {
    if (open) {
      RefundRequestFormik.resetForm();
    }
  }, [open]);

  let reasonsOption = [];
  if (reasonsData && reasonsData?.refund_reasons?.length > 0) {
    reasonsData?.refund_reasons?.forEach((reason) => {
      let obj = {
        label: reason.reason,
        value: reason.reason,
      };
      reasonsOption.push(obj);
    });
  }
  const noteHandler = (value) => {
    RefundRequestFormik.setFieldValue("customer_note", value);
  };
  const reasonsHandler = (value) => {
    RefundRequestFormik.setFieldValue("customer_reason", value);
  };
  const fileImagesHandler = (files) => {
    RefundRequestFormik.setFieldValue("identity_image", files);
  };
  const formSubmitOnSuccess = (values) => {
    formSubmit(values);
  };
  // const imageUrl = `${productImageUrl}/${review.food_image}`
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      PaperProps={{
        sx: {
          borderRadius: "16px",
          width: { xs: "100%", sm: "480px" },
          margin: { xs: "16px", sm: "32px" },
        },
      }}
    >
      <IconButton
        onClick={() => onClose()}
        sx={{
          zIndex: "99",
          position: "absolute",
          top: 12,
          right: 12,
          backgroundColor: theme.palette.neutral[100],
          borderRadius: "50%",
          width: "32px",
          height: "32px",
          [theme.breakpoints.down("md")]: {
            top: 10,
            right: 10,
          },
        }}
      >
        <CloseIcon sx={{ fontSize: "18px", color: theme.palette.text.primary }} />
      </IconButton>
      <WrapperForCustomDialogConfirm width="100%">
        <CustomStackFullWidth spacing={1}>
          <Stack alignItems="start" justifyContent="center">
            <DialogTitle
              id="alert-dialog-title"
              sx={{
                padding: { xs: "16px 20px 4px", sm: "20px 24px 6px" },
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "16px", sm: "18px" },
                  fontWeight: 700,
                  letterSpacing: "-0.3px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {t("What’s Wrong With This Order? ")}
              </Typography>
            </DialogTitle>
          </Stack>
          <DialogContent
            sx={{ padding: { xs: "8px 20px 20px", sm: "10px 24px 24px" } }}
          >
            <CustomStackFullWidth>
              <form noValidate onSubmit={RefundRequestFormik.handleSubmit}>
                <Stack spacing={2.5}>
                  <CustomStackFullWidth>
                    {reasonsOption?.length>0 ?(
                      <CustomSelectWithFormik
                        selectFieldData={reasonsOption}
                        inputLabel={t("Select an option")}
                        passSelectedValue={reasonsHandler}
                        touched={RefundRequestFormik.touched.customer_reason}
                        errors={RefundRequestFormik.errors.customer_reason}
                        fieldProps={RefundRequestFormik.getFieldProps(
                          "customer_reason"
                        )}
                      />
                    ):null}

                  </CustomStackFullWidth>
                  <CustomStackFullWidth>
                    <CustomTextFieldWithFormik
                      type="text"
                      label={t("Note")}
                      touched={RefundRequestFormik.touched.customer_note}
                      errors={RefundRequestFormik.errors.customer_note}
                      fieldProps={RefundRequestFormik.getFieldProps(
                        "customer_note"
                      )}
                      onChangeHandler={noteHandler}
                      value={RefundRequestFormik.values.customer_note}
                      multiline="true"
                      rows="2"
                    />
                  </CustomStackFullWidth>
                  <CustomStackFullWidth paddingTop="12px">
                    <MultiFileUploader
                      fileImagesHandler={fileImagesHandler}
                      totalFiles={RefundRequestFormik.values.identity_image}
                      maxFileSize={20000000}
                      supportedFileFormats={supportedFormatMultiImages}
                      acceptedFileInputFormat={acceptedFileInputFormat}
                      labelText={t("File Upload")}
                      width="8rem"
                      gridControl="true"
                    />
                  </CustomStackFullWidth>
                  <CustomStackFullWidth>
                    <DialogActions sx={{ padding: "4px 0px 0px" }}>
                      <Stack
                        alignItems="center"
                        justifyContent="center"
                        width="100%"
                      >
                        <LoadingButton
                          type="submit"
                          variant="contained"
                          sx={{
                            width: "100%",
                            height: "44px",
                            borderRadius: "10px",
                            fontSize: "15px",
                            fontWeight: 600,
                            textTransform: "none",
                          }}
                          loading={refundIsLoading}
                        >
                          {t("Submit Refund Request")}
                        </LoadingButton>
                      </Stack>
                    </DialogActions>
                  </CustomStackFullWidth>
                </Stack>
              </form>
            </CustomStackFullWidth>
          </DialogContent>
        </CustomStackFullWidth>
      </WrapperForCustomDialogConfirm>
    </Dialog>
  );
};

RefundModal.propTypes = {};

export default RefundModal;
