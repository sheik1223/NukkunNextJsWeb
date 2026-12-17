import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { t } from "i18next";
import { useFormik } from "formik";
import * as Yup from "yup";
import dayjs from "dayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import CustomImageContainer from "components/CustomImageContainer";
import { useGetRentalDocuments } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/documents/useGetRentalDocuments";
import { useSaveRentalDocument } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/documents/useSaveRentalDocument";

const IDENTITY_TYPE_LABELS = {
  national_id: "National ID",
  passport: "Passport",
};
const DEFAULT_IDENTITY_TYPES = ["national_id", "passport"];

const buildFileEntries = (images = []) =>
  (images || []).map((image) => ({
    key: image.name,
    name: image.name,
    url: image.url,
    isNew: false,
  }));

const FileUploadZone = ({ label, required, onFilesSelected }) => {
  const inputId = `file-upload-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <Box
      component="label"
      htmlFor={inputId}
      sx={{
        width: "100%",
        minHeight: "140px",
        border: (theme) => `1px dashed ${theme.palette.info.main}`,
        borderRadius: "8px",
        backgroundColor: (theme) => theme.palette.background.paper,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        py: 3,
        px: 2,
        cursor: "pointer",
      }}
    >
      <i
        className="fi fi-rr-cloud-upload-alt"
        style={{ display: "flex", lineHeight: 1, fontSize: "28px", color: "#2f80ed" }}
      />
      <Box sx={{ textAlign: "center" }}>
        <Typography sx={{ fontSize: { xs: "14px", md: "16px" }, fontWeight: 500, color: (theme) => theme.palette.neutral[1050] }}>
          {t(label)}{" "}
          {required ? (
            <Typography component="span" sx={{ color: (theme) => theme.palette.error.main, fontWeight: 700 }}>
              *
            </Typography>
          ) : null}
        </Typography>
        <Typography sx={{ fontSize: { xs: "11px", md: "12px" }, color: (theme) => theme.palette.neutral[500] }}>
          {t("File Type: jpg, jpeg, png, pdf")} &nbsp;·&nbsp; {t("Max 2 MB")}
        </Typography>
      </Box>
      <input
        id={inputId}
        type="file"
        hidden
        multiple
        accept=".jpg,.jpeg,.png,.pdf"
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          onFilesSelected(files);
          e.target.value = "";
        }}
      />
    </Box>
  );
};

const FileThumbnail = ({ file, onDelete }) => (
  <Box
    sx={{
      position: "relative",
      border: (theme) => `1px solid ${theme.palette.divider}`,
      borderRadius: "12px",
      overflow: "hidden",
      aspectRatio: "1 / 1",
      backgroundColor: (theme) => theme.palette.background.paper,
    }}
  >
    <CustomImageContainer src={file.url} width="100%" height="100%" objectfit="cover" />
    <IconButton
      onClick={() => onDelete(file.key)}
      size="small"
      sx={{
        position: "absolute",
        top: 4,
        right: 4,
        width: "32px",
        height: "32px",
        backgroundColor: (theme) => theme.palette.error.dangerTertiary,
        boxShadow: "0px 0px 16px -1px rgba(0,0,0,0.1)",
        "&:hover": { backgroundColor: (theme) => theme.palette.error.dangerTertiary },
      }}
    >
      <i className="fi fi-rr-trash" style={{ display: "flex", lineHeight: 1, fontSize: "14px", color: "#ec221f" }} />
    </IconButton>
  </Box>
);

const InfoRow = ({ label, value }) => (
  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, width: "100%" }}>
    <Typography sx={{ fontSize: { xs: "14px", md: "16px" }, color: (theme) => theme.palette.neutral[500] }}>
      {t(label)}
    </Typography>
    <Typography sx={{ fontSize: { xs: "14px", md: "16px" }, fontWeight: 500, color: (theme) => theme.palette.neutral[1050] }}>
      {value || "-"}
    </Typography>
  </Box>
);

const SectionSkeleton = () => (
  <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
    <Skeleton variant="text" width="60%" height={28} />
    <Skeleton variant="text" width="80%" height={18} />
    <Skeleton variant="text" width="40%" height={24} />
    <Skeleton variant="text" width="40%" height={24} />
    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, width: "100%" }}>
      <Skeleton variant="rounded" sx={{ aspectRatio: "1 / 1", width: "100%" }} />
      <Skeleton variant="rounded" sx={{ aspectRatio: "1 / 1", width: "100%" }} />
      <Skeleton variant="rounded" sx={{ aspectRatio: "1 / 1", width: "100%" }} />
    </Box>
  </Box>
);

const EmptyDocumentsState = ({ onAdd }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "14px",
      minHeight: "280px",
      width: "100%",
      borderRadius: "8px",
      backgroundColor: (theme) => theme.palette.background.default,
      textAlign: "center",
      px: 2,
    }}
  >
    <i
      className="fi fi-rr-document"
      style={{ display: "flex", lineHeight: 1, fontSize: "40px", color: "#bdbdbd" }}
    />
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.customColor?.textNeutral ?? theme.palette.neutral[700] }}>
        {t("No Documents Uploaded Yet")}
      </Typography>
      <Typography sx={{ fontSize: "12px", color: (theme) => theme.palette.neutral[500] }}>
        {t("Upload your driving license and identity document to book self-drive rentals.")}
      </Typography>
    </Box>
    <Button
      variant="contained"
      onClick={onAdd}
      sx={{
        mt: 1,
        height: "40px",
        px: 3,
        borderRadius: "10px",
        textTransform: "none",
        fontSize: "14px",
        fontWeight: 700,
        backgroundColor: (theme) => theme.palette.primary.main,
        boxShadow: "none",
        "&:hover": { backgroundColor: (theme) => theme.palette.primary.dark, boxShadow: "none" },
      }}
    >
      {t("Upload Documents")}
    </Button>
  </Box>
);

const NecessaryDocumentModal = ({ openModal, handleClose }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isRtl = theme.direction === "rtl";

  const [mode, setMode] = useState("view");

  const { data, isLoading } = useGetRentalDocuments(openModal);
  const { mutateAsync: saveDocument, isLoading: isSaving } = useSaveRentalDocument();

  const documents = data?.documents ?? [];
  const requirements = data?.requirements;
  const drivingLicenseDoc = documents.find((doc) => doc.type === "driving_license");
  const identityDoc = documents.find((doc) => doc.type !== "driving_license");
  const identityTypeOptions = requirements?.identity?.types?.length
    ? requirements.identity.types
    : DEFAULT_IDENTITY_TYPES;

  const showDrivingLicense = requirements ? Boolean(requirements?.driving_license) : true;
  const showIdentity = requirements ? Boolean(requirements?.identity?.status) : true;
  const isEmptyView = !isLoading && mode === "view" && documents.length === 0;

  const initialValues = useMemo(
    () => ({
      drivingLicenseNumber: drivingLicenseDoc?.number ?? "",
      drivingLicenseExpiry: drivingLicenseDoc?.expiry_date ? dayjs(drivingLicenseDoc.expiry_date) : null,
      drivingLicenseExistingFiles: buildFileEntries(drivingLicenseDoc?.images),
      drivingLicenseNewFiles: [],
      identityType: identityDoc?.type ?? identityTypeOptions[0],
      identityNumber: identityDoc?.number ?? "",
      identityExpiry: identityDoc?.expiry_date ? dayjs(identityDoc.expiry_date) : null,
      identityExistingFiles: buildFileEntries(identityDoc?.images),
      identityNewFiles: [],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data],
  );

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema: Yup.object({
      drivingLicenseNumber: Yup.string().trim().required(t("Driving license number is required")),
      drivingLicenseExpiry: Yup.mixed()
        .required(t("Expiry date is required"))
        .test("is-future-date", t("Expiry date must be after today"), (value) => !value || dayjs(value).isAfter(dayjs(), "day")),
      drivingLicenseExistingFiles: Yup.array(),
      drivingLicenseNewFiles: Yup.array(),
      identityType: Yup.string().trim().required(t("Identity type is required")),
      identityNumber: Yup.string().trim().required(t("Identity number is required")),
      identityExpiry: Yup.mixed()
        .required(t("Expiry date is required"))
        .test("is-future-date", t("Expiry date must be after today"), (value) => !value || dayjs(value).isAfter(dayjs(), "day")),
      identityExistingFiles: Yup.array(),
      identityNewFiles: Yup.array(),
    }).test("driving-license-files", t("Upload 1 to 4 files for the document"), function (values) {
      const total = (values.drivingLicenseExistingFiles?.length ?? 0) + (values.drivingLicenseNewFiles?.length ?? 0);
      if (total >= 1 && total <= 4) return true;
      return this.createError({ path: "drivingLicenseNewFiles", message: t("Upload 1 to 4 files for the document") });
    }).test("identity-files", t("Upload 1 to 4 files for the document"), function (values) {
      const total = (values.identityExistingFiles?.length ?? 0) + (values.identityNewFiles?.length ?? 0);
      if (total >= 1 && total <= 4) return true;
      return this.createError({ path: "identityNewFiles", message: t("Upload 1 to 4 files for the document") });
    }),
    onSubmit: async (values) => {
      const requests = [];
      if (showDrivingLicense) {
        requests.push(
          saveDocument({
            type: "driving_license",
            number: values.drivingLicenseNumber,
            expiryDate: dayjs(values.drivingLicenseExpiry).format("YYYY-MM-DD"),
            newFiles: values.drivingLicenseNewFiles.map((f) => f.raw),
            keepImageNames: values.drivingLicenseExistingFiles.map((f) => f.name),
          }),
        );
      }
      if (showIdentity) {
        requests.push(
          saveDocument({
            type: values.identityType,
            number: values.identityNumber,
            expiryDate: dayjs(values.identityExpiry).format("YYYY-MM-DD"),
            newFiles: values.identityNewFiles.map((f) => f.raw),
            keepImageNames: values.identityExistingFiles.map((f) => f.name),
          }),
        );
      }
      await Promise.all(requests);
      setMode("view");
    },
  });

  const { values, errors, touched, handleChange, handleBlur, setFieldValue, handleSubmit } = formik;

  useEffect(() => {
    if (!openModal) setMode("view");
  }, [openModal]);

  const handleAddFiles = (newFieldName) => (files) => {
    const entries = files.map((file) => ({
      key: `local-${Date.now()}-${file.name}`,
      url: URL.createObjectURL(file),
      isNew: true,
      raw: file,
    }));
    setFieldValue(newFieldName, [...values[newFieldName], ...entries]);
  };

  const handleDeleteFile = (existingFieldName, newFieldName) => (key) => {
    if (values[existingFieldName].some((f) => f.key === key)) {
      setFieldValue(existingFieldName, values[existingFieldName].filter((f) => f.key !== key));
    } else {
      setFieldValue(newFieldName, values[newFieldName].filter((f) => f.key !== key));
    }
  };

  const handleClickClose = () => {
    setMode("view");
    handleClose();
  };

  const combinedFiles = (existingFieldName, newFieldName) => [...values[existingFieldName], ...values[newFieldName]];

  return (
    <Drawer
      anchor={isMobile ? "bottom" : isRtl ? "left" : "right"}
      open={openModal}
      onClose={handleClickClose}
      sx={{ zIndex: 1500 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", md: "488px" },
          maxWidth: "100%",
          borderRadius: isMobile ? "16px 16px 0 0" : 0,
          height: isMobile ? "90dvh" : "100%",
          maxHeight: isMobile ? "90dvh" : "100%",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 1, p: 2, pb: 1.5, flexShrink: 0 }}>
        <Box>
          <Typography sx={{ fontSize: "20px", fontWeight: 700, color: (theme) => theme.palette.neutral[1050] }}>
            {mode === "view" ? t("Necessary Document") : t("Edit Necessary Document")}
          </Typography>
          <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
            {mode === "view"
              ? t("Your uploaded driving license and ID images.")
              : t("Upload images of your driving licence and ID.")}
          </Typography>
        </Box>
        <IconButton size="small" onClick={handleClickClose}>
          <i className="fi fi-rr-cross-circle" style={{ display: "flex", lineHeight: 1, fontSize: "20px" }} />
        </IconButton>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 2.5, py: 2, display: "flex", flexDirection: "column", gap: 3 }}>
        {isLoading ? (
          <>
            <SectionSkeleton />
            <Box sx={{ height: "1px", width: "100%", backgroundColor: (theme) => theme.palette.background.secondary }} />
            <SectionSkeleton />
          </>
        ) : mode === "view" && documents.length === 0 ? (
          <EmptyDocumentsState onAdd={() => setMode("edit")} />
        ) : mode === "view" ? (
          <>
            {showDrivingLicense ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
                <Box>
                  <Typography sx={{ fontSize: "18px", fontWeight: 700, color: (theme) => theme.palette.neutral[1050] }}>
                    {t("Driving License Information")}
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("Your Provided driving license details.")}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
                  <InfoRow label="Driving License Number" value={values.drivingLicenseNumber} />
                  <InfoRow
                    label="Expiry Date"
                    value={values.drivingLicenseExpiry ? dayjs(values.drivingLicenseExpiry).format("DD MMM YYYY") : ""}
                  />
                </Box>
                {values.drivingLicenseExistingFiles.length ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, width: "100%" }}>
                    {values.drivingLicenseExistingFiles.map((file) => (
                      <Box
                        key={file.key}
                        sx={{
                          border: (theme) => `1px solid ${theme.palette.divider}`,
                          borderRadius: "12px",
                          overflow: "hidden",
                          aspectRatio: "1 / 1",
                        }}
                      >
                        <CustomImageContainer src={file.url} width="100%" height="100%" objectfit="cover" />
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("No driving license uploaded yet.")}
                  </Typography>
                )}
              </Box>
            ) : null}

            {showDrivingLicense && showIdentity ? (
              <Box sx={{ height: "1px", width: "100%", backgroundColor: (theme) => theme.palette.background.secondary }} />
            ) : null}

            {showIdentity ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
                <Box>
                  <Typography sx={{ fontSize: "18px", fontWeight: 700, color: (theme) => theme.palette.neutral[1050] }}>
                    {t("Identity Document")}
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("Your provided identity documents details.")}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
                  <InfoRow label="Identity Type" value={t(IDENTITY_TYPE_LABELS[values.identityType] ?? values.identityType)} />
                  <InfoRow label="Identity Number" value={values.identityNumber} />
                  <InfoRow
                    label="Expiry Date"
                    value={values.identityExpiry ? dayjs(values.identityExpiry).format("DD MMM YYYY") : ""}
                  />
                </Box>
                {values.identityExistingFiles.length ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, width: "100%" }}>
                    {values.identityExistingFiles.map((file) => (
                      <Box
                        key={file.key}
                        sx={{
                          border: (theme) => `1px solid ${theme.palette.divider}`,
                          borderRadius: "12px",
                          overflow: "hidden",
                          aspectRatio: "1 / 1",
                        }}
                      >
                        <CustomImageContainer src={file.url} width="100%" height="100%" objectfit="cover" />
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("No identity document uploaded yet.")}
                  </Typography>
                )}
              </Box>
            ) : null}
          </>
        ) : (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            {showDrivingLicense ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, width: "100%" }}>
                <Box>
                  <Typography sx={{ fontSize: "18px", fontWeight: 700, color: (theme) => theme.palette.neutral[1050] }}>
                    {t("Driving License")}
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("Provide your valid driving license details.")}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
                  <Typography sx={{ fontSize: "16px", color: (theme) => theme.palette.neutral[700] }}>
                    {t("Driving License Number")}{" "}
                    <Typography component="span" sx={{ color: (theme) => theme.palette.error.main }}>
                      *
                    </Typography>
                  </Typography>
                  <TextField
                    name="drivingLicenseNumber"
                    value={values.drivingLicenseNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.drivingLicenseNumber && Boolean(errors.drivingLicenseNumber)}
                    helperText={touched.drivingLicenseNumber && errors.drivingLicenseNumber}
                    fullWidth
                    sx={{ "& .MuiOutlinedInput-root": { height: "44px", borderRadius: "8px" } }}
                  />
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
                  <Typography sx={{ fontSize: "16px", color: (theme) => theme.palette.neutral[700] }}>
                    {t("Expiry Date")}{" "}
                    <Typography component="span" sx={{ color: (theme) => theme.palette.error.main }}>
                      *
                    </Typography>
                  </Typography>
                  <DatePicker
                    value={values.drivingLicenseExpiry}
                    onChange={(newValue) => setFieldValue("drivingLicenseExpiry", newValue)}
                    minDate={dayjs().add(1, "day")}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        onBlur: () => formik.setFieldTouched("drivingLicenseExpiry", true),
                        error: touched.drivingLicenseExpiry && Boolean(errors.drivingLicenseExpiry),
                        helperText: touched.drivingLicenseExpiry && errors.drivingLicenseExpiry,
                        sx: { "& .MuiOutlinedInput-root": { height: "44px", borderRadius: "8px" } },
                      },
                      popper: { sx: { zIndex: 1600 } },
                    }}
                  />
                </Box>

                <FileUploadZone
                  label="Upload Driving License"
                  required
                  onFilesSelected={handleAddFiles("drivingLicenseNewFiles")}
                />
                {errors.drivingLicenseNewFiles ? (
                  <Typography sx={{ fontSize: "12px", color: (theme) => theme.palette.error.main }}>
                    {errors.drivingLicenseNewFiles}
                  </Typography>
                ) : null}

                {combinedFiles("drivingLicenseExistingFiles", "drivingLicenseNewFiles").length ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, width: "100%" }}>
                    {combinedFiles("drivingLicenseExistingFiles", "drivingLicenseNewFiles").map((file) => (
                      <FileThumbnail
                        key={file.key}
                        file={file}
                        onDelete={handleDeleteFile("drivingLicenseExistingFiles", "drivingLicenseNewFiles")}
                      />
                    ))}
                  </Box>
                ) : null}
              </Box>
            ) : null}

            {showDrivingLicense && showIdentity ? (
              <Box sx={{ height: "1px", width: "100%", backgroundColor: (theme) => theme.palette.background.secondary }} />
            ) : null}

            {showIdentity ? (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, width: "100%" }}>
                <Box>
                  <Typography sx={{ fontSize: "18px", fontWeight: 700, color: (theme) => theme.palette.neutral[1050] }}>
                    {t("Identity Document")}
                  </Typography>
                  <Typography sx={{ fontSize: "14px", color: (theme) => theme.palette.neutral[500] }}>
                    {t("Provide one valid document to confirm your identity.")}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
                  <Typography sx={{ fontSize: "16px", color: (theme) => theme.palette.neutral[700] }}>
                    {t("Choose One Identity")}
                  </Typography>
                  <Select
                    name="identityType"
                    value={values.identityType}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.identityType && Boolean(errors.identityType)}
                    MenuProps={{ sx: { zIndex: 1600 } }}
                    sx={{ height: "44px", borderRadius: "8px" }}
                  >
                    {identityTypeOptions.map((type) => (
                      <MenuItem key={type} value={type}>
                        {t(IDENTITY_TYPE_LABELS[type] ?? type)}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
                  <Typography sx={{ fontSize: "16px", color: (theme) => theme.palette.neutral[700] }}>
                    {t(IDENTITY_TYPE_LABELS[values.identityType] ?? values.identityType)} {t("Number")}{" "}
                    <Typography component="span" sx={{ color: (theme) => theme.palette.error.main }}>
                      *
                    </Typography>
                  </Typography>
                  <TextField
                    name="identityNumber"
                    value={values.identityNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.identityNumber && Boolean(errors.identityNumber)}
                    helperText={touched.identityNumber && errors.identityNumber}
                    fullWidth
                    sx={{ "& .MuiOutlinedInput-root": { height: "44px", borderRadius: "8px" } }}
                  />
                </Box>

                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75, width: "100%" }}>
                  <Typography sx={{ fontSize: "16px", color: (theme) => theme.palette.neutral[700] }}>
                    {t("Expiry Date")}{" "}
                    <Typography component="span" sx={{ color: (theme) => theme.palette.error.main }}>
                      *
                    </Typography>
                  </Typography>
                  <DatePicker
                    value={values.identityExpiry}
                    onChange={(newValue) => setFieldValue("identityExpiry", newValue)}
                    minDate={dayjs().add(1, "day")}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        onBlur: () => formik.setFieldTouched("identityExpiry", true),
                        error: touched.identityExpiry && Boolean(errors.identityExpiry),
                        helperText: touched.identityExpiry && errors.identityExpiry,
                        sx: { "& .MuiOutlinedInput-root": { height: "44px", borderRadius: "8px" } },
                      },
                      popper: { sx: { zIndex: 1600 } },
                    }}
                  />
                </Box>

                <FileUploadZone
                  label="Upload Identity Document"
                  required
                  onFilesSelected={handleAddFiles("identityNewFiles")}
                />
                {errors.identityNewFiles ? (
                  <Typography sx={{ fontSize: "12px", color: (theme) => theme.palette.error.main }}>
                    {errors.identityNewFiles}
                  </Typography>
                ) : null}

                {combinedFiles("identityExistingFiles", "identityNewFiles").length ? (
                  <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2, width: "100%" }}>
                    {combinedFiles("identityExistingFiles", "identityNewFiles").map((file) => (
                      <FileThumbnail
                        key={file.key}
                        file={file}
                        onDelete={handleDeleteFile("identityExistingFiles", "identityNewFiles")}
                      />
                    ))}
                  </Box>
                ) : null}
              </Box>
            ) : null}
          </LocalizationProvider>
        )}

        {isEmptyView ? null : (
          <Box
            sx={{
              backgroundColor: (theme) => theme.palette.warning.light,
              borderRadius: "8px",
              px: 1.5,
              py: 1,
              display: "flex",
              gap: 1,
            }}
          >
            <i className="fi fi-rr-info" style={{ display: "flex", lineHeight: 1, fontSize: "16px", marginTop: "2px" }} />
            <Typography sx={{ fontSize: "12px", color: (theme) => theme.palette.neutral[700] }}>
              {t("Your documents are saved securely for future Self-Drive rentals. You can update them anytime.")}
            </Typography>
          </Box>
        )}
      </Box>

      {isEmptyView ? null : (
      <Box sx={{ p: 2.5, boxShadow: "0px -1px 2px 0px rgba(0,0,0,0.05)", flexShrink: 0 }}>
        <Button
          fullWidth
          variant="contained"
          onClick={() => {
            if (isSaving) return;
            if (mode === "view") {
              setMode("edit");
              return;
            }
            handleSubmit();
          }}
          sx={{
            height: "44px",
            borderRadius: "12px",
            textTransform: "none",
            fontSize: "16px",
            fontWeight: 700,
            backgroundColor: (theme) => theme.palette.primary.main,
            boxShadow: "none",
            display: "flex",
            alignItems: "center",
            gap: 1,
            "&:hover": { backgroundColor: (theme) => theme.palette.primary.dark, boxShadow: "none" },
          }}
        >
          {isSaving ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : null}
          {mode === "view" ? t("Edit Documents") : t("Update")}
        </Button>
      </Box>
      )}
    </Drawer>
  );
};

export default NecessaryDocumentModal;
