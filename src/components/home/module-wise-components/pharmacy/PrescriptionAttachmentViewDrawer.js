import { useState } from "react";
import {
  Box,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { t } from "i18next";
import CustomSideDrawer from "components/side-drawer/CustomSideDrawer";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";
import PrescriptionMediaPreviewModal from "./prescription-drawer/PrescriptionMediaPreviewModal";

const IMAGE_SRC_REGEX =
  /^(data:image\/|blob:)/i;
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|bmp|svg)(\?.*)?$/i;

const isImageSrc = (src, mimeType) => {
  if (mimeType) return mimeType.startsWith("image/");
  return IMAGE_SRC_REGEX.test(src) || IMAGE_EXT_REGEX.test(src);
};

const normalizeImages = (images = []) =>
  images
    .map((img) =>
      typeof img === "string"
        ? { url: img, mimeType: undefined, name: img }
        : {
            url: img?.preview || img?.url || img?.image_full_url,
            mimeType: img?.file?.type,
            name: img?.file?.name ?? img?.name,
          }
    )
    .filter((img) => Boolean(img.url));

const PrescriptionAttachmentViewDrawer = ({
  open,
  onClose,
  images = [],
  title,
  subtitle,
  emptyText,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [previewIndex, setPreviewIndex] = useState(null);

  const urls = normalizeImages(images);
  const sliderImages = urls
    .filter((img) => isImageSrc(img.url, img.mimeType) || isPdfSrc(img.url, img.mimeType, img.name))
    .map((img, index) => ({ id: index, url: img.url, name: img.name || img.url, mimeType: img.mimeType }));

  const handleClose = () => {
    setPreviewIndex(null);
    onClose?.();
  };

  return (
    <>
      <CustomSideDrawer
        open={open}
        onClose={handleClose}
        anchor={isMobile ? "bottom" : "right"}
        width="100%"
        maxWidth={isMobile ? "100%" : "500px"}
        height={isMobile ? "90dvh" : "100%"}
        borderRadius={isMobile ? "16px 16px 0 0" : undefined}
      >
        <Stack
          sx={{ height: "100%", backgroundColor: theme.palette.background.paper }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ p: 2, pb: 1.5, flexShrink: 0 }}
          >
            <Stack spacing={0.25} sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: "20px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.6px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {title ?? t("Uploaded Prescription")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "13px",
                  lineHeight: 1.3,
                  color: theme.palette.neutral[500],
                }}
              >
                {subtitle ?? t("View your uploaded prescription here.")}
              </Typography>
            </Stack>
            <IconButton size="small" onClick={handleClose} sx={{ flexShrink: 0 }}>
              <i
                className="fi fi-rr-cross-circle"
                style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
              />
            </IconButton>
          </Stack>

          <Stack sx={{ flex: 1, overflowY: "auto", px: 2, py: 1.5 }}>
            {urls.length > 0 ? (
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: { xs: 1.5, md: 2 },
                  p: { xs: 1.5, md: 2 },
                  borderRadius: "16px",
                  backgroundColor: theme.palette.background.default,
                }}
              >
                {urls.map(({ url, mimeType, name }, index) => {
                  const isPdf = isPdfSrc(url, mimeType, name);
                  const canPreview = isImageSrc(url, mimeType) || isPdf;
                  const sliderIndex = sliderImages.findIndex(
                    (img) => img.url === url
                  );
                  return (
                    <Box
                      key={`${url}-${index}`}
                      onClick={
                        canPreview ? () => setPreviewIndex(sliderIndex) : undefined
                      }
                      sx={{
                        width: "100%",
                        aspectRatio: "6 / 5",
                        borderRadius: "8px",
                        overflow: "hidden",
                        backgroundColor: theme.palette.background.paper,
                        border: `1px solid ${theme.palette.divider}`,
                        cursor: canPreview ? "pointer" : "default",
                        transition: "opacity 0.2s",
                        ...(canPreview && { "&:hover": { opacity: 0.85 } }),
                      }}
                    >
                      {isPdf ? (
                        <PdfViewer src={url} fileName={name} mode="thumbnail" />
                      ) : canPreview ? (
                        <Box
                          component="img"
                          src={url}
                          alt=""
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <Stack
                          alignItems="center"
                          justifyContent="center"
                          spacing={0.5}
                          sx={{ height: "100%" }}
                        >
                          <i
                            className="fi fi-rr-file"
                            style={{
                              display: "flex",
                              lineHeight: 1,
                              fontSize: "24px",
                              color: theme.palette.neutral[500],
                            }}
                          />
                          <Typography
                            sx={{
                              fontSize: "12px",
                              color: theme.palette.neutral[500],
                              px: 1,
                              textAlign: "center",
                              wordBreak: "break-all",
                            }}
                          >
                            {url.split("/").pop()}
                          </Typography>
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Box>
            ) : (
              <Typography
                sx={{
                  fontSize: "14px",
                  color: theme.palette.neutral[500],
                  textAlign: "center",
                  py: 4,
                }}
              >
                {emptyText ?? t("No uploaded prescription found")}
              </Typography>
            )}
          </Stack>
        </Stack>
      </CustomSideDrawer>

      <PrescriptionMediaPreviewModal
        open={previewIndex !== null && sliderImages.length > 0}
        images={sliderImages}
        initialIndex={previewIndex ?? 0}
        onClose={() => setPreviewIndex(null)}
        readOnly
      />
    </>
  );
};

export default PrescriptionAttachmentViewDrawer;
