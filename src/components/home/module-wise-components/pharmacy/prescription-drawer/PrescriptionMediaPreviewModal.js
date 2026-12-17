import { useEffect, useRef } from "react";
import { Box, Button, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import CustomModal from "components/modal";
import CustomSlider from "components/common/CustomSlider";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";

const PrescriptionMediaPreviewModal = ({ open, images, initialIndex, alreadyAddedUrls, selected, onToggle, onClose, onConfirm, readOnly = false }) => {
  const theme = useTheme();
  const swiperRef = useRef(null);

  useEffect(() => {
    if (open && swiperRef.current) {
      swiperRef.current.slideTo(initialIndex, 0);
    }
  }, [open, initialIndex]);

  if (!open) return null;

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="600px">
      <Box sx={{ p: { xs: "20px 16px 16px", md: "24px 24px 24px" } }}>
        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1.5 }}>
          <IconButton size="small" onClick={onClose}>
            <i className="fi fi-rr-cross-circle" style={{ display: "flex", lineHeight: 1, fontSize: "20px" }} />
          </IconButton>
        </Stack>

        <CustomSlider
          items={images}
          getKey={(img) => img.id}
          slidesPerView="auto"
          spaceBetween={12}
          arrowVariant={readOnly ? "inline" : "none"}
          allowOverflowY={false}
          swiperProps={{ onSwiper: (swiper) => (swiperRef.current = swiper) }}
          renderItem={(img) => {
            const isAdded = alreadyAddedUrls?.has(img.url);
            const isSelected = selected?.has(img.id);
            const isPdf = isPdfSrc(img.url, img.mimeType, img.name);
            return (
              <Box
                sx={{
                  position: "relative",
                  width: { xs: "200px", sm: "280px", md: "360px" },
                  aspectRatio: "360 / 480",
                  borderRadius: "16px",
                  overflow: "hidden",
                  backgroundColor: theme.palette.background.default,
                }}
              >
                {isPdf ? (
                  <Box
                    onClick={readOnly ? undefined : () => !isAdded && onToggle(img.id)}
                    sx={{ width: "100%", height: "100%", cursor: readOnly || isAdded ? "default" : "pointer" }}
                  >
                    <PdfViewer src={img.url} fileName={img.name} mode={readOnly ? "full" : "thumbnail"} />
                  </Box>
                ) : (
                  <Box
                    component="img"
                    src={img.url}
                    alt={img.name}
                    onClick={readOnly ? undefined : () => !isAdded && onToggle(img.id)}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      cursor: readOnly || isAdded ? "default" : "pointer",
                    }}
                  />
                )}

                {!readOnly && (
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    onClick={() => !isAdded && onToggle(img.id)}
                    sx={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      cursor: isAdded ? "default" : "pointer",
                      backgroundColor: isSelected ? theme.palette.primary.main : "rgba(255,255,255,0.9)",
                      border: isSelected ? "none" : `1px solid ${theme.palette.neutral[300]}`,
                    }}
                  >
                    {isSelected ? (
                      <i className="fi fi-rr-check" style={{ display: "flex", lineHeight: 1, fontSize: "12px", color: "#fff" }} />
                    ) : null}
                  </Stack>
                )}
              </Box>
            );
          }}
        />

        {!readOnly && (
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 2, mb: 1.5 }}>
            <Stack direction="row" alignItems="baseline" sx={{ gap: 0.5 }}>
              <Typography sx={{ fontSize: "20px", fontWeight: 700, color: theme.palette.neutral[1050] }}>
                {selected?.size ?? 0}
              </Typography>
              <Typography sx={{ fontSize: "14px", color: theme.palette.neutral[500] }}>{t("selected")}</Typography>
            </Stack>

            <Stack direction="row" sx={{ gap: 1 }}>
              <IconButton
                onClick={() => swiperRef.current?.slidePrev()}
                sx={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  backgroundColor: theme.palette.background.default,
                }}
              >
                <i className="fi fi-rr-angle-small-left" style={{ display: "flex", lineHeight: 1 }} />
              </IconButton>
              <IconButton
                onClick={() => swiperRef.current?.slideNext()}
                sx={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  backgroundColor: theme.palette.background.default,
                }}
              >
                <i className="fi fi-rr-angle-small-right" style={{ display: "flex", lineHeight: 1 }} />
              </IconButton>
            </Stack>
          </Stack>
        )}

        {!readOnly && (
          <Box sx={{ pt: 2, boxShadow: "0px -1px 2px 0px rgba(0,0,0,0.05)" }}>
            <Button
              fullWidth
              variant="contained"
              disabled={!selected?.size}
              onClick={onConfirm}
              sx={{ height: "44px", borderRadius: "12px", textTransform: "none", fontWeight: 700, boxShadow: "none" }}
            >
              {t("Select Prescription")}
            </Button>
          </Box>
        )}
      </Box>
    </CustomModal>
  );
};

export default PrescriptionMediaPreviewModal;
