import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Box, CircularProgress, Grid, Stack, Typography, alpha } from "@mui/material";
import useGetZoneList from "api-manage/hooks/react-query/zone-list/zone-list";
import useSendVendorRegistrationOtp from "api-manage/hooks/react-query/store-registration/useSendVendorRegistrationOtp";
import useRegisterVendorApplication from "api-manage/hooks/react-query/store-registration/useRegisterVendorApplication";
import SearchableSelect from "components/common/SearchableSelect";
import CustomPhoneInput from "components/custom-component/CustomPhoneInput";
import MapForRestaurantJoin from "components/store-resgistration/MapForRestaurantJoin";
import VendorOtpModal from "components/store-resgistration/VendorOtpModal";
import CustomTextFieldWithFormik from "components/form-fields/CustomTextFieldWithFormik";
import VendorPhotoUpload from "components/store-resgistration/VendorPhotoUpload";
import { getLanguage } from "helper-functions/getLanguage";
import {
  clearVendorOtpSession,
  cooldownStartedAt,
  getVendorOtpSentAt,
  restartVendorOtpCooldown,
  saveVendorOtpSession,
} from "utils/vendorOtpSession";
import { CustomButtonPrimary } from "styled-components/CustomButtons.style";
import { useFormik } from "formik";
import { t } from "i18next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setAllData,
  setInZone as setInZoneAction,
} from "redux/slices/storeRegistrationData";
import * as Yup from "yup";

const HERO_IMAGE = "/static/vendor-registration/vendor-registration-bg.png";

const LABEL_SX = { fontSize: "13px", fontWeight: 500, mb: "6px" };

const FieldLabel = ({ children, required }) => (
  <Typography sx={LABEL_SX}>
    {children}
    {required && (
      <Box component="span" sx={{ color: "error.main", ml: "2px" }}>
        *
      </Box>
    )}
  </Typography>
);

const IMAGE_SUPPORTED_FORMATS = [
  "image/jpg",
  "image/jpeg",
  "image/gif",
  "image/png",
  "image/webp",
];
const IMAGE_MAX_SIZE = 2 * 1024 * 1024;

const isFilled = (value) => Boolean(value && String(value).trim().length > 0);

const PASSWORD_RULES = [
  {
    isMet: (value) => value.length >= 8,
    message: "Password is too short - should be 8 chars minimum.",
  },
  {
    isMet: (value) => /\p{N}/u.test(value),
    message: "Password must contain at least one number.",
  },
  {
    isMet: (value) => /\p{Lu}/u.test(value),
    message: "Password must contain at least one uppercase letter.",
  },
  {
    isMet: (value) => /\p{Ll}/u.test(value),
    message: "Password must contain at least one lowercase letter.",
  },
  {
    isMet: (value) => /[\p{P}\p{S}]/u.test(value),
    message: "Password must contain at least one special character.",
  },
];

const VendorApplicationForm = () => {
  const { configData } = useSelector((state) => state.configData);
  const { allData } = useSelector((state) => state.storeRegData);
  const lanDirection = getLanguage() ? getLanguage() : "ltr";
  const dispatch = useDispatch();
  const router = useRouter();

  const [inZone, setInZone] = useState(null);
  const [showZoneWarning, setShowZoneWarning] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);
  const [otpSentAt, setOtpSentAt] = useState(null);

  const mapBoxRef = useRef(null);
  const [mapHeight, setMapHeight] = useState(null);

  const { mutate: sendOtp, isLoading: isSendingOtp } =
    useSendVendorRegistrationOtp();
  const { mutate: registerVendor, isLoading: isRegistering } =
    useRegisterVendorApplication();

  const { data: zoneList, refetch: zoneListRefetch } = useGetZoneList();
  useEffect(() => {
    zoneListRefetch();
  }, []);

  useEffect(() => {
    const node = mapBoxRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setMapHeight(Math.round(entry.contentRect.height));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const formik = useFormik({
    initialValues: {
      owner_name: allData?.owner_name || "",
      email: allData?.email || "",
      password: allData?.password || "",
      confirm_password: allData?.confirm_password || "",
      phone: allData?.phone || "",
      zoneId: allData?.zoneId || "",
      address: allData?.address || "",
      lat: allData?.lat || "",
      lng: allData?.lng || "",
      image: allData?.image || null,
    },
    validationSchema: Yup.object({
      owner_name: Yup.string().test(
        "required",
        t("Name is required"),
        isFilled,
      ),
      email: Yup.string()
        .test("required", t("Email is required"), isFilled)
        .test(
          "email-format",
          t("Must be a valid email"),
          (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        ),
      password: Yup.string().test(
        "required",
        t("Password is required"),
        function (value) {
          if (!isFilled(value)) return false;
          const unmet = PASSWORD_RULES.filter((rule) => !rule.isMet(value)).map(
            (rule) => t(rule.message),
          );
          return unmet.length
            ? this.createError({ message: unmet.join(" ") })
            : true;
        },
      ),
      confirm_password: Yup.string()
        .test("required", t("Confirm password is required"), isFilled)
        .test(
          "match",
          t("Passwords must match"),
          function (value) {
            return !value || value === this.parent.password;
          },
        ),
      phone: Yup.string().test(
        "required",
        t("Phone number required"),
        isFilled,
      ),
      zoneId: Yup.string().test("required", t("Zone is required"), isFilled),
      address: Yup.string().test(
        "required",
        t("Address is required"),
        isFilled,
      ),
      lat: Yup.string().test(
        "required",
        t("Please pick the location on the map"),
        isFilled,
      ),
      lng: Yup.string().test(
        "required",
        t("Please pick the location on the map"),
        isFilled,
      ),
      image: Yup.mixed()
        .test("required", t("Profile photo is required"), (value) => !!value)
        .test(
          "fileSize",
          t("Image must be 2MB or smaller"),
          (value) => !value || value.size <= IMAGE_MAX_SIZE,
        )
        .test(
          "fileFormat",
          t("Unsupported file format"),
          (value) => !value || IMAGE_SUPPORTED_FORMATS.includes(value.type),
        ),
    }),
    onSubmit: (values) => {
      if (isSendingOtp) return;
      const payload = {
        name: values.owner_name.trim(),
        email: values.email,
        password: values.password,
        confirm_password: values.confirm_password,
        phone: values.phone,
        zone_id: values.zoneId,
        address: values.address,
        latitude: values.lat,
        longitude: values.lng,
        image: values.image,
      };
      const isSameAsSent =
        pendingPayload &&
        Object.keys(payload).every((key) => payload[key] === pendingPayload[key]);
      if (!isSameAsSent) clearVendorOtpSession();
      const reusableSentAt =
        isSameAsSent && getVendorOtpSentAt(values.email, values.phone);
      if (reusableSentAt) {
        setPendingPayload(payload);
        setOtpSentAt(reusableSentAt);
        setOtpOpen(true);
        return;
      }
      const requestedAt = Date.now();
      sendOtp(payload, {
        onSuccess: () => {
          setOtpSentAt(saveVendorOtpSession(values.email, values.phone, requestedAt));
          setPendingPayload(payload);
          setOtpOpen(true);
        },
      });
    },
  });

  const syncOtpCooldown = (sentAt) => {
    setOtpSentAt(sentAt);
    restartVendorOtpCooldown(pendingPayload.email, sentAt);
  };

  const resendOtp = () => {
    const previousSentAt = otpSentAt;
    const requestedAt = Date.now();
    setOtpSentAt(requestedAt);
    sendOtp(pendingPayload, {
      onSuccess: () =>
        setOtpSentAt(
          saveVendorOtpSession(pendingPayload.email, pendingPayload.phone, requestedAt),
        ),
      onError: (error) =>
        syncOtpCooldown(
          error?.response?.status === 405
            ? cooldownStartedAt(error.response.data?.errors?.[0]?.message)
            : previousSentAt,
        ),
    });
  };

  const polygonPaths = useMemo(() => {
    const zone = zoneList?.find(
      (item) => String(item?.id) === String(formik.values.zoneId),
    );
    const coords = zone?.coordinates?.coordinates?.[0];
    return coords?.map(([lng, lat]) => ({ lat, lng }));
  }, [zoneList, formik.values.zoneId]);

  const err = (name) => Boolean(formik.touched[name] && formik.errors[name]);
  const helper = (name) =>
    formik.touched[name] && formik.errors[name] ? formik.errors[name] : "";

  const textField = (name, label, placeholder, extra = {}) => (
    <CustomTextFieldWithFormik
      label={t(label)}
      placeholder={t(placeholder)}
      required
      touched={formik.touched[name]}
      errors={formik.errors[name]}
      fieldProps={formik.getFieldProps(name)}
      value={formik.values[name]}
      onChangeHandler={(value) => formik.setFieldValue(name, value)}
      {...extra}
    />
  );

  return (
    <Box sx={{ width: "100%" }}>
      <Box
        sx={{
          position: "relative",
          borderRadius: "16px",
          overflow: "hidden",
          px: "16px",
          pt: { xs: "40px", md: "48px" },
          pb: { xs: "90px", md: "110px" },
          textAlign: "center",
          backgroundColor: "neutral.800",
          backgroundImage: `url(${HERO_IMAGE})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: "20px", md: "30px" },
            fontWeight: 700,
            color: "whiteContainer.main",
          }}
        >
          {t("Register Your Business With")} {configData?.business_name}
        </Typography>
        <Typography
          sx={{
            mt: "6px",
            fontSize: { xs: "12px", md: "14px" },
            color: "whiteContainer.main",
            opacity: 0.9,
          }}
        >
          {t(
            "Register easily, showcase your items/service and you can start reaching new customers",
          )}
        </Typography>
      </Box>

      <Box
        component="form"
        noValidate
        onSubmit={formik.handleSubmit}
        sx={{
          position: "relative",
          mt: { xs: "-70px", md: "-80px" },
          mx: { xs: "8px", md: "auto" },
          maxWidth: "880px",
          p: { xs: "16px", md: "24px" },
          borderRadius: "16px",
          backgroundColor: "background.paper",
          boxShadow: (theme) =>
            `0 8px 32px ${alpha(theme.palette.neutral[1000], 0.1)}`,
        }}
      >
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <Stack spacing={2.5}>
              {textField("owner_name", "Owner Full Name", "Jhone Doe", {
                autoComplete: "off",
              })}
              {textField("email", "Email", "example@demo.com", {
                autoComplete: "off",
              })}
              {textField("password", "Password", "Password", {
                type: "password",
                autoComplete: "new-password",
              })}
              {textField(
                "confirm_password",
                "Confirm Password",
                "Re-enter password",
                { type: "password", autoComplete: "new-password" },
              )}

              <Box>
                <FieldLabel required>{t("Phone")}</FieldLabel>
                <CustomPhoneInput
                  removeLabel
                  lanDirection={lanDirection}
                  initCountry={configData?.country}
                  value={formik.values.phone}
                  onHandleChange={(value) =>
                    formik.setFieldValue("phone", `+${value}`)
                  }
                  touched={formik.touched.phone}
                  errors={formik.errors.phone}
                  height="44px"
                  borderRadius="8px"
                />
              </Box>

              <Box sx={{ display: "flex", justifyContent: "center", pt: "8px" }}>
                <VendorPhotoUpload
                  file={formik.values.image}
                  error={err("image") && helper("image")}
                  onChange={(file) => formik.setFieldValue("image", file)}
                />
              </Box>
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack spacing={2.5} sx={{ height: "100%" }}>
              <Box>
                <FieldLabel required>{t("Operation Zone")}</FieldLabel>
                <SearchableSelect
                  value={formik.values.zoneId || ""}
                  onChange={(id) => formik.setFieldValue("zoneId", id)}
                  options={(zoneList ?? []).map((zone) => ({
                    id: zone?.id,
                    name: zone?.name,
                  }))}
                  placeholder={t("Select zone")}
                  hasError={err("zoneId")}
                />
                {err("zoneId") && (
                  <Typography
                    sx={{ fontSize: "11px", color: "error.main", mt: "4px" }}
                  >
                    {helper("zoneId")}
                  </Typography>
                )}
              </Box>

              {textField(
                "address",
                "Operation Address",
                "Your address goes here",
                { multiline: true, rows: 3 },
              )}

              <Box
                ref={mapBoxRef}
                sx={{
                  flex: 1,
                  minHeight: "253px",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              >
                <MapForRestaurantJoin
                  compact
                  fromVendor
                  searchHeight="36px"
                  mapHeight={mapHeight ? `${mapHeight}px` : undefined}
                  polygonPaths={polygonPaths}
                  zoneId={formik.values.zoneId}
                  inZone={inZone}
                  setInZone={setInZone}
                  showZoneWarning={showZoneWarning}
                  setShowZoneWarning={setShowZoneWarning}
                  zoneHandler={(id) => formik.setFieldValue("zoneId", id ?? "")}
                  restaurantAddressHandler={(value) =>
                    formik.setFieldValue("address", value ?? "")
                  }
                  handleLocation={(location) => {
                    formik.setFieldValue("lat", String(location?.lat ?? ""));
                    formik.setFieldValue("lng", String(location?.lng ?? ""));
                  }}
                />
              </Box>
            </Stack>
          </Grid>

          <Grid item xs={12}>
            <Stack
              direction="row"
              alignItems="flex-start"
              sx={{
                gap: "10px",
                py: "8px",
                px: "12px",
                borderRadius: "8px",
                backgroundColor: "background.secondary",
              }}
            >
              <InfoOutlinedIcon
                sx={{ fontSize: "16px", color: "text.primary", mt: "2px" }}
              />
              <Typography
                sx={{ fontSize: "14px", lineHeight: 1.3, color: "text.primary" }}
              >
                {t(
                  "We'll Send an OTP to the phone number you provided for verification. This number will also be used for future communication.",
                )}
              </Typography>
            </Stack>
          </Grid>

          <Grid item xs={12}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "stretch", sm: "center" }}
              justifyContent="space-between"
              spacing={2}
            >
              <Typography sx={{ fontSize: "13px", color: "neutral.600" }}>
                {t("By continuing, you agree to our")}{" "}
                <Link href="/terms-and-conditions" passHref legacyBehavior>
                  <Box
                    component="a"
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: "info.blue", textDecoration: "none" }}
                  >
                    {t("Terms & Conditions")}
                  </Box>
                </Link>{" "}
                {t("and")}{" "}
                <Link href="/privacy-policy" passHref legacyBehavior>
                  <Box
                    component="a"
                    target="_blank"
                    rel="noreferrer"
                    sx={{ color: "info.blue", textDecoration: "none" }}
                  >
                    {t("Privacy Policy")}
                  </Box>
                </Link>
              </Typography>

              <CustomButtonPrimary
                type="submit"
                variant="contained"
                sx={{
                  width: { xs: "100%", sm: "auto" },
                  maxWidth: { xs: "100%" },
                  minWidth: { sm: "280px" },
                  height: { xs: "48px", sm: "46px" },
                  borderRadius: "8px",
                  fontSize: { xs: "16px", sm: "14px" },
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  boxShadow: "none",
                  "&:hover": { boxShadow: "none" },
                }}
              >
                {isSendingOtp && (
                  <CircularProgress size={16} sx={{ color: "inherit", mr: "8px" }} />
                )}
                {t("Verify & Registration")}
              </CustomButtonPrimary>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {otpOpen && (
        <VendorOtpModal
          open={otpOpen}
          phone={formik.values.phone}
          sentAt={otpSentAt}
          isLoading={isRegistering}
          onResend={resendOtp}
          onClose={() => setOtpOpen(false)}
          onVerify={(otp) => {
            if (isRegistering || !pendingPayload) return;
            registerVendor(
              { ...pendingPayload, otp },
              {
                onSuccess: () => {
                  clearVendorOtpSession();
                  setOtpOpen(false);
                  formik.resetForm();
                  dispatch(setAllData(null));
                  dispatch(setInZoneAction(null));
                  router.push({
                    pathname: "/",
                    query: { vendor_registered: "success" },
                  });
                },
                onError: (error) => {
                  const isOtpError = error?.response?.data?.errors?.[0]?.code === "otp";
                  if (isOtpError && getVendorOtpSentAt(pendingPayload.email, pendingPayload.phone)) {
                    syncOtpCooldown(Date.now());
                  }
                },
              },
            );
          }}
        />
      )}
    </Box>
  );
};

export default VendorApplicationForm;
