import React from "react";
import {
  Box,
  Button,
  CircularProgress,
  Drawer,
  Grid,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import CustomTextFieldWithFormik from "../../form-fields/CustomTextFieldWithFormik";
import CustomPhoneInput from "../../custom-component/CustomPhoneInput";
import ValidationSchemaForAddAddress from "./ValidationSchemaForAddAddress";
import usePostAddress from "api-manage/hooks/react-query/address/usePostAddress";
import useUpdatedAddress from "api-manage/hooks/react-query/address/useUpdatedAddress";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { getLanguage } from "helper-functions/getLanguage";

const ADDRESS_TYPES = [
  { value: "home", label: "Home", icon: "fi-rr-home" },
  { value: "office", label: "Office", icon: "fi-rs-building" },
  { value: "other", label: "Other", icon: "fi-rr-marker" },
];

const AddAddressDrawer = ({
  open,
  onClose,
  editAddress,
  location,
  draft,
  onEditLocation,
  configData,
  refetch,
  onSaved,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const lanDirection = getLanguage() ? getLanguage() : "ltr";

  const { mutate: addAddress, isLoading: adding } = usePostAddress();
  const { mutate: updateAddress, isLoading: updating } = useUpdatedAddress();

  const formik = useFormik({
    initialValues: {
      address: location?.address ?? editAddress?.address ?? "",
      address_type: draft?.address_type ?? editAddress?.address_type ?? "home",
      contact_person_name:
        draft?.contact_person_name ?? editAddress?.contact_person_name ?? "",
      contact_person_number:
        draft?.contact_person_number ?? editAddress?.contact_person_number ?? "",
      road: draft?.road ?? editAddress?.road ?? "",
      house: draft?.house ?? editAddress?.house ?? "",
      floor: draft?.floor ?? editAddress?.floor ?? "",
      additional_information:
        draft?.additional_information ?? editAddress?.additional_information ?? "",
      latitude: location?.lat,
      longitude: location?.lng,
    },
    enableReinitialize: true,
    validationSchema: ValidationSchemaForAddAddress(),
    onSubmit: (values) => {
      if (editAddress?.id) {
        const newValue = { ...values, id: editAddress.id };
        updateAddress(newValue, {
          onSuccess: (response) => {
            toast.success(response?.message);
            refetch?.();
            onSaved?.();
          },
          onError: onErrorResponse,
        });
        return;
      }
      addAddress(values, {
        onSuccess: (response) => {
          if (response) {
            toast.success(response?.message);
            refetch?.();
            onSaved?.();
          }
        },
        onError: onErrorResponse,
      });
    },
  });

  const handleEditLocationClick = () => {
    onEditLocation?.({
      address_type: formik.values.address_type,
      contact_person_name: formik.values.contact_person_name,
      contact_person_number: formik.values.contact_person_number,
      road: formik.values.road,
      house: formik.values.house,
      floor: formik.values.floor,
      additional_information: formik.values.additional_information,
    });
  };

  return (
    <Drawer
      anchor={isMobile ? "bottom" : "left"}
      open={open}
      onClose={onClose}
      sx={{
        zIndex: 1300,
        "& .MuiDrawer-paper": {
          width: { xs: "100vw", sm: "460px", md: "500px" },
          maxWidth: "100vw",
          height: { xs: "90dvh", sm: "100%" },
          maxHeight: { xs: "90dvh", sm: "100%" },
          borderTopLeftRadius: { xs: "20px", sm: 0 },
          borderTopRightRadius: { xs: "20px", sm: 0 },
          backgroundColor: theme.palette.background.paper,
        },
      }}
    >
      <Stack sx={{ height: "100%" }} component="form" onSubmit={formik.handleSubmit}>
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
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.6px",
                color: theme.palette.neutral[1050],
              }}
            >
              {editAddress ? t("Edit Address") : t("Add New Address")}
            </Typography>
            <Typography
              sx={{
                fontSize: "14px",
                lineHeight: 1.2,
                letterSpacing: "-0.42px",
                color: theme.palette.neutral[500],
              }}
            >
              {t("Enter the required information to add a new address.")}
            </Typography>
          </Stack>
          <IconButton onClick={onClose} sx={{ p: "12px", borderRadius: "16px" }}>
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

        <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: { xs: "16px", sm: "24px" } }}>
          <Stack gap="6px" sx={{ mb: "24px" }}>
            <Typography
              sx={{
                fontSize: "18px",
                lineHeight: 1.2,
                letterSpacing: "-0.54px",
                color: theme.palette.neutral[1050],
              }}
            >
              {t("Save Address as a")}
            </Typography>
            <Stack
              direction="row"
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: "8px",
                p: "1px",
                height: "44px",
                gap: "8px",
              }}
            >
              {ADDRESS_TYPES.map((item) => {
                const selected = formik.values.address_type === item.value;
                return (
                  <Stack
                    key={item.value}
                    flex={1}
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                    gap="6px"
                    onClick={() => formik.setFieldValue("address_type", item.value)}
                    sx={{
                      cursor: "pointer",
                      borderRadius: "6px",
                      backgroundColor: selected
                        ? theme.palette.primary.main
                        : "transparent",
                    }}
                  >
                    <i
                      className={`fi ${item.icon}`}
                      style={{
                        fontSize: "16px",
                        display: "flex",
                        lineHeight: 1,
                        color: selected
                          ? theme.palette.primary.contrastText
                          : theme.palette.neutral[500],
                      }}
                    />
                    <Typography
                      sx={{
                        fontSize: "16px",
                        fontWeight: selected ? 700 : 400,
                        letterSpacing: "-0.48px",
                        color: selected
                          ? theme.palette.primary.contrastText
                          : theme.palette.neutral[500],
                      }}
                    >
                      {t(item.label)}
                    </Typography>
                  </Stack>
                );
              })}
            </Stack>
          </Stack>

          <Stack
            sx={{
              backgroundColor: { xs: "transparent", sm: theme.palette.background.default },
              borderRadius: { xs: 0, sm: "16px" },
              p: { xs: 0, sm: "20px" },
              gap: "24px",
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              gap="8px"
              sx={{
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: "8px",
                height: "44px",
                px: "16px",
              }}
            >
              <i
                className="fi fi-rr-marker"
                style={{
                  fontSize: "16px",
                  display: "flex",
                  lineHeight: 1,
                  color: theme.palette.neutral[1050],
                }}
              />
              <Typography
                sx={{
                  flex: 1,
                  minWidth: 0,
                  fontSize: "16px",
                  letterSpacing: "-0.48px",
                  color: theme.palette.neutral[1050],
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {location?.address}
              </Typography>
              <IconButton onClick={handleEditLocationClick} sx={{ p: "4px" }}>
                <i
                  className="fi fi-rr-pencil"
                  style={{
                    fontSize: "16px",
                    display: "flex",
                    lineHeight: 1,
                    color: theme.palette.info?.main || "#3979e0",
                  }}
                />
              </IconButton>
            </Stack>

            <CustomTextFieldWithFormik
              required="true"
              type="text"
              label={t("Contact Person Name")}
              height="44px"
              touched={formik.touched.contact_person_name}
              errors={formik.errors.contact_person_name}
              fieldProps={formik.getFieldProps("contact_person_name")}
              onChangeHandler={(v) => formik.setFieldValue("contact_person_name", v)}
              value={formik.values.contact_person_name}
            />

            <Box sx={{ width: "100%" }}>
              <CustomPhoneInput
                value={formik.values.contact_person_number}
                onHandleChange={(v) => formik.setFieldValue("contact_person_number", v)}
                initCountry={configData?.country}
                touched={formik.touched.contact_person_number}
                errors={formik.errors.contact_person_number}
                rtlChange="true"
                lanDirection={lanDirection}
                height="44px"
                borderRadius="8px"
              />
            </Box>

            <CustomTextFieldWithFormik
              type="text"
              label={t("Street Number")}
              height="44px"
              fieldProps={formik.getFieldProps("road")}
              onChangeHandler={(v) => formik.setFieldValue("road", v)}
              value={formik.values.road}
            />

            <Grid container columnSpacing={2.5}>
              <Grid item xs={6}>
                <CustomTextFieldWithFormik
                  type="text"
                  label={t("House No")}
                  height="44px"
                  fieldProps={formik.getFieldProps("house")}
                  onChangeHandler={(v) => formik.setFieldValue("house", v)}
                  value={formik.values.house}
                />
              </Grid>
              <Grid item xs={6}>
                <CustomTextFieldWithFormik
                  type="text"
                  label={t("Floor")}
                  height="44px"
                  fieldProps={formik.getFieldProps("floor")}
                  onChangeHandler={(v) => formik.setFieldValue("floor", v)}
                  value={formik.values.floor}
                />
              </Grid>
            </Grid>

            <CustomTextFieldWithFormik
              type="text"
              label={t("Additional Information")}
              height="44px"
              fieldProps={formik.getFieldProps("additional_information")}
              onChangeHandler={(v) =>
                formik.setFieldValue("additional_information", v)
              }
              value={formik.values.additional_information}
            />
          </Stack>
        </Box>

        <Stack
          direction="row"
          gap="20px"
          sx={{
            px: { xs: "16px", sm: "32px" },
            pt: "16px",
            pb: { xs: "16px", sm: "20px" },
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Button
            fullWidth
            onClick={onClose}
            sx={{
              height: "40px",
              borderRadius: "8px",
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              color: theme.palette.neutral[1050],
              backgroundColor: theme.palette.neutral[200],
              "&:hover": { backgroundColor: theme.palette.neutral[200], opacity: 0.85 },
            }}
          >
            {t("Cancel")}
          </Button>
          <Button
            fullWidth
            type="submit"
            onClick={(e) => {
              if (adding || updating) {
                e.preventDefault();
                return null;
              }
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
            {(adding || updating) && (
              <CircularProgress size={16} color="inherit" />
            )}
            {t("Save Address")}
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  );
};

export default AddAddressDrawer;
