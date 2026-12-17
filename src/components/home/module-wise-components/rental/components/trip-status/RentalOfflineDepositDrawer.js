import {
  Box,
  Drawer,
  Skeleton,
  IconButton,
  MenuItem,
  Select,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { t } from "i18next";
import { useFormik } from "formik";
import { useEffect, useMemo } from "react";
import * as Yup from "yup";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import useGetOfflinePaymentOptions from "api-manage/hooks/react-query/offlinePayment/useGetOfflinePaymentOptions";

// The admin's offline methods (`offline_payment_method_list`): each asks the
// customer for its `method_informations[].customer_input` fields, sent back as
// `offline_info` with the claim (API §10d). Duplicate inputs are asked once.
const methodInputs = (method) => {
  const seen = new Set();
  return (method?.method_informations ?? []).filter((field) => {
    const key = field?.customer_input;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

// Every input starts as "" so a submit marks them all touched (Formik only
// touches keys present in `values`) and their errors show.
const emptyInfo = (method) =>
  Object.fromEntries(
    methodInputs(method).map((field) => [field.customer_input, ""])
  );

const inputLabel = (field) =>
  field?.customer_placeholder ||
  field.customer_input
    .replace(/_+/g, " ")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase());

const RentalOfflineDepositDrawer = ({
  open,
  onClose,
  depositAmount,
  onSubmit,
  isLoading,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const {
    data: methodsData,
    isLoading: methodsLoading,
    refetch: fetchMethods,
  } = useGetOfflinePaymentOptions();
  useEffect(() => {
    if (open) fetchMethods();
  }, [open, fetchMethods]);
  const methods = useMemo(
    () => (Array.isArray(methodsData) ? methodsData : methodsData?.data) ?? [],
    [methodsData]
  );

  const formik = useFormik({
    initialValues: { methodId: "", info: {} },
    validate: (values) => {
      const errors = {};
      const method = methods.find((item) => item.id === values.methodId);
      if (!method) {
        errors.methodId = t("Payment method is required");
        return errors;
      }
      const infoErrors = {};
      methodInputs(method).forEach((field) => {
        if (
          Number(field.is_required) === 1 &&
          !String(values.info[field.customer_input] ?? "").trim()
        ) {
          infoErrors[field.customer_input] = `${inputLabel(field)} ${t(
            "is required"
          )}`;
        }
      });
      if (Object.keys(infoErrors).length) errors.info = infoErrors;
      return errors;
    },
    onSubmit: (values) => {
      const method = methods.find((item) => item.id === values.methodId);
      // Only this method's fields are sent; empty optional ones are left out.
      const offlineInfo = Object.fromEntries(
        methodInputs(method)
          .map((field) => [
            field.customer_input,
            String(values.info[field.customer_input] ?? "").trim(),
          ])
          .filter(([, value]) => value)
      );
      onSubmit?.({ offlineMethodId: values.methodId, offlineInfo });
    },
  });

  const { values, errors, touched, handleSubmit, setFieldValue, resetForm } =
    formik;
  const selectedMethod = methods.find((item) => item.id === values.methodId);

  // Start on the first method; forget typed values when the drawer closes.
  useEffect(() => {
    if (open && !values.methodId && methods.length) {
      setFieldValue("methodId", methods[0].id);
      setFieldValue("info", emptyInfo(methods[0]));
    }
  }, [open, methods, values.methodId, setFieldValue]);
  useEffect(() => {
    if (!open) resetForm();
  }, [open, resetForm]);

  const fieldSx = {
    "& .MuiOutlinedInput-root": { height: "44px", borderRadius: "8px" },
  };

  return (
    <Drawer
      anchor={
        isMobile ? "bottom" : theme.direction === "rtl" ? "left" : "right"
      }
      open={open}
      onClose={onClose}
      sx={{ zIndex: 1500 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", md: "420px" },
          maxWidth: "100%",
          borderRadius: isMobile ? "16px 16px 0 0" : 0,
          height: isMobile ? "90dvh" : "100%",
          maxHeight: isMobile ? "90dvh" : "100%",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 1,
          p: 2,
          pb: 1.5,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Deposit Request")}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {t("Request your security deposit through an offline payment")}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <i
            className="fi fi-rr-cross-small"
            style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
          />
        </IconButton>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 2.5,
          py: 2,
          display: "flex",
          flexDirection: "column",
          gap: 3,
        }}
      >
        <Box
          sx={{
            backgroundColor: (theme) => theme.palette.background.default,
            borderRadius: "12px",
            p: 1.5,
            textAlign: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {getAmountWithSign(depositAmount)}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {t("Total Security Deposit Amount")}
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 700,
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {t("Choose how to get")}
        </Typography>

        {methodsLoading ? (
          <Skeleton variant="rounded" height={44} />
        ) : methods.length ? (
          <>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  color: (theme) => theme.palette.neutral[700],
                }}
              >
                {t("Payment Method")}
              </Typography>
              <Select
                value={values.methodId}
                onChange={(event) => {
                  const id = event.target.value;
                  setFieldValue("methodId", id);
                  setFieldValue(
                    "info",
                    emptyInfo(methods.find((item) => item.id === id))
                  );
                }}
                error={touched.methodId && Boolean(errors.methodId)}
                inputProps={{ "aria-label": t("Payment Method") }}
                // The drawer sits at zIndex 1500; the menu must open above it
                // or it stays hidden and traps focus away from the inputs.
                MenuProps={{ sx: { zIndex: 1600 } }}
                sx={{ height: "44px", borderRadius: "8px" }}
              >
                {methods.map((method) => (
                  <MenuItem key={method.id} value={method.id}>
                    {method.method_name}
                  </MenuItem>
                ))}
              </Select>
              {touched.methodId && errors.methodId ? (
                <Typography
                  sx={{
                    fontSize: "12px",
                    color: (theme) => theme.palette.error.main,
                  }}
                >
                  {errors.methodId}
                </Typography>
              ) : null}
            </Box>

            {methodInputs(selectedMethod).map((field) => {
              const key = field.customer_input;
              const error = touched.info?.[key] && errors.info?.[key];
              return (
                <Box
                  key={`${values.methodId}-${key}`}
                  sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}
                >
                  <Typography
                    component="label"
                    htmlFor={`offline-${key}`}
                    sx={{
                      fontSize: "16px",
                      color: (theme) => theme.palette.neutral[700],
                    }}
                  >
                    {inputLabel(field)}
                    {Number(field.is_required) === 1 ? (
                      <Typography
                        component="span"
                        sx={{ color: (theme) => theme.palette.error.main }}
                      >
                        {" "}
                        *
                      </Typography>
                    ) : null}
                  </Typography>
                  <TextField
                    id={`offline-${key}`}
                    value={values.info[key] ?? ""}
                    onChange={(event) =>
                      setFieldValue(`info.${key}`, event.target.value)
                    }
                    onBlur={() => formik.setFieldTouched(`info.${key}`, true)}
                    error={Boolean(error)}
                    helperText={error || ""}
                    placeholder={inputLabel(field)}
                    fullWidth
                    sx={fieldSx}
                  />
                </Box>
              );
            })}
          </>
        ) : (
          <Typography
            sx={{
              fontSize: "14px",
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {t("No offline payment method is available right now.")}
          </Typography>
        )}
      </Box>

      <Box
        sx={{
          p: 2.5,
          boxShadow: "0px -1px 2px 0px rgba(0,0,0,0.05)",
        }}
      >
        <LoadingButton
          fullWidth
          variant="contained"
          loading={isLoading}
          disabled={!methods.length}
          onClick={handleSubmit}
          sx={{
            height: "44px",
            borderRadius: "12px",
            textTransform: "none",
            fontSize: "16px",
            fontWeight: 700,
            backgroundColor: (theme) => theme.palette.primary.main,
            boxShadow: "none",
            "&:hover": {
              backgroundColor: (theme) => theme.palette.primary.dark,
              boxShadow: "none",
            },
          }}
        >
          {t("Submit Request")}
        </LoadingButton>
      </Box>
    </Drawer>
  );
};

export default RentalOfflineDepositDrawer;
