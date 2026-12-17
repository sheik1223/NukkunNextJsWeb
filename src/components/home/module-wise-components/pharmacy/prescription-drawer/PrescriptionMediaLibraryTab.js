import { useMemo, useState } from "react";
import { Box, Button, CircularProgress, IconButton, Stack, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import { toast } from "react-hot-toast";
import { useGetSavedFiles } from "api-manage/hooks/react-query/saved-files/useGetSavedFiles";
import { useDeleteAllSavedFiles } from "api-manage/hooks/react-query/saved-files/useDeleteAllSavedFiles";
import { MAX_FILES } from "./PrescriptionUploadPanel";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";
import PrescriptionMediaPreviewModal from "./PrescriptionMediaPreviewModal";
import PrescriptionDeleteConfirmModal from "./PrescriptionDeleteConfirmModal";

const PrescriptionMediaLibraryTab = ({ prescriptionImages, selected, setSelected }) => {
  const theme = useTheme();
  const { data: savedFilesData, isLoading } = useGetSavedFiles();
  const { mutate: deleteAllMutate } = useDeleteAllSavedFiles();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(null);

  const images = useMemo(
    () =>
      (savedFilesData?.saved_files || []).map((item) => ({
        id: item.image_full_url,
        url: item.image_full_url,
        name: item.file_name,
      })),
    [savedFilesData],
  );

  const alreadyAddedUrls = useMemo(
    () => new Set(prescriptionImages.filter((entry) => !entry.file).map((entry) => entry.preview)),
    [prescriptionImages],
  );

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        const remaining = MAX_FILES - prescriptionImages.length - prev.size;
        if (remaining <= 0) {
          toast.error(t("You can upload a maximum of 5 prescriptions"));
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const handleDeleteAll = () => {
    deleteAllMutate(undefined, {
      onSuccess: () => {
        toast.success(t("All saved files deleted"));
        setSelected(new Set());
        setConfirmDeleteOpen(false);
      },
      onError: () => setConfirmDeleteOpen(false),
    });
  };

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 6 }}>
        <CircularProgress size={28} />
      </Stack>
    );
  }

  if (!images.length) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 5, gap: 1.5 }}>
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            backgroundColor: (theme) => theme.palette.background.paper,
          }}
        >
          <i
            className="fi fi-rr-images"
            style={{ display: "flex", lineHeight: 1, fontSize: "26px", color: theme.palette.neutral[400] }}
          />
        </Stack>
        <Stack sx={{ gap: 0.25, alignItems: "center" }}>
          <Typography sx={{ fontSize: "14px", fontWeight: 600, color: theme.palette.neutral[1050] }}>
            {t("No images in media library")}
          </Typography>
          <Typography sx={{ fontSize: "12px", color: theme.palette.neutral[500], textAlign: "center" }}>
            {t("Images you save while uploading will appear here")}
          </Typography>
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack sx={{ gap: 2, width: "100%" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ gap: 1 }}>
        <Typography
          sx={{
            fontSize: { xs: "12px", md: "14px" },
            color: theme.palette.neutral[500],
            minWidth: 0,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {selected.size > 0 ? t("{{count}} selected", { count: selected.size }) : t("Select images to upload")}
        </Typography>
        <Button
          onClick={() => setConfirmDeleteOpen(true)}
          startIcon={<i className="fi fi-rr-trash" style={{ display: "flex", lineHeight: 1, fontSize: "12px" }} />}
          sx={{
            color: theme.palette.error.main,
            textTransform: "none",
            fontSize: { xs: "12px", md: "14px" },
            fontWeight: 600,
            whiteSpace: "nowrap",
            flexShrink: 0,
            minWidth: "auto",
            px: 1,
          }}
        >
          {t("Clear All")}
        </Button>
      </Stack>

      <Stack direction="row" flexWrap="wrap" sx={{ gap: 1.5 }}>
        {images.map((img, index) => {
          const isSelected = selected.has(img.id);
          const isAdded = alreadyAddedUrls.has(img.url);
          const isPdf = isPdfSrc(img.url, undefined, img.name);
          return (
            <Box
              key={img.id}
              sx={{
                position: "relative",
                width: "calc((100% - 24px) / 3)",
                aspectRatio: "1 / 1",
                borderRadius: "12px",
                overflow: "hidden",
                opacity: isAdded ? 0.5 : 1,
                "&:hover .prescription-view-icon": { opacity: 1 },
              }}
            >
              {isPdf ? (
                <Box
                  onClick={() => !isAdded && toggleSelect(img.id)}
                  sx={{ width: "100%", height: "100%", cursor: isAdded ? "default" : "pointer" }}
                >
                  <PdfViewer src={img.url} fileName={img.name} mode="thumbnail" />
                </Box>
              ) : (
                <Box
                  component="img"
                  src={img.url}
                  alt={img.name}
                  onClick={() => !isAdded && toggleSelect(img.id)}
                  sx={{ width: "100%", height: "100%", objectFit: "cover", cursor: isAdded ? "default" : "pointer" }}
                />
              )}

              <Stack
                alignItems="center"
                justifyContent="center"
                onClick={() => !isAdded && toggleSelect(img.id)}
                sx={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  width: "16px",
                  height: "16px",
                  borderRadius: "4px",
                  cursor: isAdded ? "default" : "pointer",
                  backgroundColor: isSelected ? theme.palette.primary.main : theme.palette.background.paper,
                  border: isSelected ? "none" : `1px solid ${theme.palette.neutral[300]}`,
                }}
              >
                {isSelected ? (
                  <i className="fi fi-rr-check" style={{ display: "flex", lineHeight: 1, fontSize: "10px", color: "#fff" }} />
                ) : null}
              </Stack>

              <IconButton
                onClick={() => setPreviewIndex(index)}
                className="prescription-view-icon"
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "28px",
                  height: "28px",
                  backgroundColor: "rgba(255,255,255,0.7)",
                  opacity: 0,
                  transition: "opacity 0.15s",
                  "&:hover": { backgroundColor: "rgba(255,255,255,0.85)" },
                  "@media (hover: none)": { opacity: 1 },
                }}
              >
                <i className="fi fi-rr-eye" style={{ display: "flex", lineHeight: 1, fontSize: "13px" }} />
              </IconButton>
            </Box>
          );
        })}
      </Stack>

      <PrescriptionMediaPreviewModal
        open={previewIndex !== null}
        images={images}
        initialIndex={previewIndex ?? 0}
        alreadyAddedUrls={alreadyAddedUrls}
        selected={selected}
        onToggle={toggleSelect}
        onClose={() => setPreviewIndex(null)}
        onConfirm={() => setPreviewIndex(null)}
      />

      <PrescriptionDeleteConfirmModal
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteAll}
        title={t("Delete all saved files?")}
        subTitle={t("This action cannot be undone.")}
      />
    </Stack>
  );
};

export default PrescriptionMediaLibraryTab;
