import { useEffect, useRef, useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import { useTranslation } from "react-i18next";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/gif",
  "image/webp",
];

const VendorPhotoUpload = ({ file, onChange, error }) => {
  const { t } = useTranslation();
  const inputRef = useRef();
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (file instanceof File || file instanceof Blob) {
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreviewUrl(typeof file === "string" && file ? file : null);
  }, [file]);

  return (
    <Stack alignItems="center" sx={{ width: "180px" }}>
      <Box
        onClick={() => inputRef.current?.click()}
        sx={{
          width: "180px",
          height: "180px",
          borderRadius: "8px",
          border: "1px dashed",
          borderColor: error ? "error.main" : "info.blue",
          backgroundColor: "background.paper",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "20px",
          p: "32px",
          cursor: "pointer",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {previewUrl ? (
          <CustomImageContainer
            src={previewUrl}
            width="100%"
            height="100%"
            objectfit="cover"
            borderRadius="7px"
          />
        ) : (
          <>
            <Box
              component="img"
              src="/static/vendor-registration/upload-photo-icon.svg"
              alt=""
              sx={{ width: "32px", height: "26.6px" }}
            />
            <Stack alignItems="center" sx={{ gap: "4px" }}>
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 500,
                  color: "text.primary",
                  letterSpacing: "-0.48px",
                  whiteSpace: "nowrap",
                }}
              >
                {t("Upload Your Photo")}{" "}
                <Box component="span" sx={{ color: "error.main" }}>
                  *
                </Box>
              </Typography>
            </Stack>
          </>
        )}
      </Box>

      <Typography
        sx={{
          mt: "8px",
          fontSize: "12px",
          color: "text.secondary",
          letterSpacing: "-0.36px",
          textAlign: "center",
        }}
      >
        {t("File: jpg, jpeg, png")} {t("Max 2 MB")}
      </Typography>

      {error && typeof error === "string" && (
        <Typography sx={{ fontSize: "11px", color: "error.main", mt: "4px" }}>
          {error}
        </Typography>
      )}

      <input
        ref={inputRef}
        type="file"
        hidden
        accept={ALLOWED_TYPES.join(",")}
        onChange={(e) => {
          const nextFile = e.target.files?.[0];
          if (!nextFile) return;
          if (!ALLOWED_TYPES.includes(nextFile.type)) {
            e.target.value = "";
            return;
          }
          onChange(nextFile);
          e.target.value = "";
        }}
      />
    </Stack>
  );
};

export default VendorPhotoUpload;
