import { useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { t } from "i18next";
import { toast } from "react-hot-toast";
import CustomModal from "components/modal";
import CustomSlider from "components/common/CustomSlider";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";
import { useSaveFiles } from "api-manage/hooks/react-query/saved-files/useSaveFiles";
import { getToken } from "helper-functions/getToken";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
];
const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png"];
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_FILES = 5;

const isAllowedFile = (file) => {
  const type = (file?.type || "").toLowerCase();
  const ext = (file?.name || "").split(".").pop()?.toLowerCase() || "";
  return ALLOWED_MIME_TYPES.includes(type) || ALLOWED_EXTENSIONS.includes(ext);
};

const isWithinSizeLimit = (file) => (file?.size ?? 0) <= MAX_FILE_SIZE;

const PrescriptionDropzone = ({ onClick }) => {
  const theme = useTheme();
  return (
    <Box
      component="label"
      onClick={onClick}
      sx={{
        width: "100%",
        minHeight: "180px",
        border: `1px dashed ${theme.palette.info.main}`,
        borderRadius: "8px",
        backgroundColor: theme.palette.background.paper,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2.5,
        p: 4,
        cursor: "pointer",
      }}
    >
      <i
        className="fi fi-rr-cloud-upload-alt"
        style={{ display: "flex", lineHeight: 1, fontSize: "28px", color: "#2f80ed" }}
      />
      <Stack sx={{ alignItems: "center", textAlign: "center", gap: 0.5 }}>
        <Typography sx={{ fontSize: "16px", fontWeight: 500, color: theme.palette.neutral[1050] }}>
          {t("Tap To Upload")}
        </Typography>
        <Typography sx={{ fontSize: "12px", color: theme.palette.neutral[500] }}>
          {t("File Type: jpg, jpeg, png")} &nbsp;·&nbsp; {t("Max 2 MB")}
        </Typography>
      </Stack>
    </Box>
  );
};

const PrescriptionUploadedSlider = ({ files, onRemove }) => {
  const theme = useTheme();
  if (!files.length) return null;

  return (
    <CustomSlider
      items={files.map((entry, index) => ({ ...entry, _index: index }))}
      getKey={(entry) => `${entry.file?.name ?? entry.name ?? entry.preview}-${entry._index}`}
      renderItem={(entry) => {
        const name = entry.file?.name ?? entry.name ?? "";
        const isPdf = isPdfSrc(entry.preview, entry.file?.type, name);
        return (
        <Box
          sx={{
            position: "relative",
            width: "100px",
            height: "100px",
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: "12px",
            overflow: "hidden",
            backgroundColor: theme.palette.background.paper,
          }}
        >
          {isPdf ? (
            <PdfViewer src={entry.preview} fileName={name} mode="thumbnail" />
          ) : (
            <Box
              component="img"
              src={entry.preview}
              alt={name}
              sx={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              onRemove(entry._index);
            }}
            size="small"
            sx={{
              position: "absolute",
              top: 4,
              right: 4,
              width: "28px",
              height: "28px",
              backgroundColor: theme.palette.error.dangerTertiary,
              "&:hover": { backgroundColor: theme.palette.error.dangerTertiary },
            }}
          >
            <i className="fi fi-rr-trash" style={{ display: "flex", lineHeight: 1, fontSize: "12px", color: "#ec221f" }} />
          </IconButton>
        </Box>
        );
      }}
      arrowVariant="none"
      allowOverflowY={false}
      slidesPerView="auto"
      spaceBetween={12}
    />
  );
};

const PrescriptionPreviewModal = ({ open, files, previews, onClose, onConfirm }) => {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoSave, setAutoSave] = useState(false);
  const isLoggedIn = Boolean(getToken());

  if (!open) return null;

  const currentFile = files[currentIndex];
  const currentPreview = previews[currentIndex];

  const handleConfirm = () => {
    onConfirm(autoSave);
    setCurrentIndex(0);
    setAutoSave(false);
  };

  return (
    <CustomModal openModal={open} handleClose={onClose} closeButton maxWidth="480px">
      <Box sx={{ p: { xs: "8px 16px 16px", md: "4px 24px 24px" } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems={{ xs: "flex-start", sm: "center" }}
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Typography sx={{ fontSize: "20px", fontWeight: 700, color: theme.palette.neutral[1050] }}>
            {t("Upload Prescription")}
          </Typography>
          {isLoggedIn ? (
            <FormControlLabel
              control={
                <Checkbox
                  checked={autoSave}
                  onChange={() => setAutoSave((prev) => !prev)}
                  sx={{ color: theme.palette.primary.main, "&.Mui-checked": { color: theme.palette.primary.main } }}
                />
              }
              label={<Typography sx={{ fontSize: "14px", fontWeight: 500 }}>{t("Enable auto save")}</Typography>}
              sx={{ mr: 0 }}
            />
          ) : null}
        </Stack>

        <Typography
          sx={{
            fontSize: "14px",
            color: theme.palette.neutral[500],
            textAlign: "center",
            mb: 1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {currentFile?.name}
        </Typography>

        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: { xs: "240px", md: "300px" },
            backgroundColor: theme.palette.background.default,
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {currentIndex > 0 ? (
            <IconButton
              onClick={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
              sx={{ position: "absolute", left: 8, backgroundColor: theme.palette.background.paper, boxShadow: 2 }}
            >
              <i className="fi fi-rr-angle-small-left" style={{ display: "flex", lineHeight: 1 }} />
            </IconButton>
          ) : null}
          {currentPreview ? (
            isPdfSrc(currentPreview, currentFile?.type, currentFile?.name) ? (
              <PdfViewer src={currentPreview} fileName={currentFile?.name} mode="full" />
            ) : (
              <Box
                component="img"
                src={currentPreview}
                alt={currentFile?.name}
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            )
          ) : null}
          {currentIndex < files.length - 1 ? (
            <IconButton
              onClick={() => setCurrentIndex((i) => Math.min(i + 1, files.length - 1))}
              sx={{ position: "absolute", right: 8, backgroundColor: theme.palette.background.paper, boxShadow: 2 }}
            >
              <i className="fi fi-rr-angle-small-right" style={{ display: "flex", lineHeight: 1 }} />
            </IconButton>
          ) : null}
        </Box>

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 2 }}>
          <Typography sx={{ fontSize: "14px", fontWeight: 700 }}>
            {currentIndex + 1}/{files.length}
          </Typography>
          <Button
            variant="contained"
            onClick={handleConfirm}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              minWidth: 140,
              borderRadius: "8px",
              backgroundColor: theme.palette.primary.main,
              boxShadow: "none",
              "&:hover": { backgroundColor: theme.palette.primary.dark, boxShadow: "none" },
            }}
          >
            {t("Upload")}
          </Button>
        </Stack>
      </Box>
    </CustomModal>
  );
};

const PrescriptionUploadPanel = ({ prescriptionImages, setPrescriptionImages }) => {
  const inputRef = useRef(null);
  const [pendingFiles, setPendingFiles] = useState([]);
  const [pendingPreviews, setPendingPreviews] = useState([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { mutate: saveFilesMutate } = useSaveFiles();

  const openFilePicker = () => inputRef.current?.click();

  const handleFilesChosen = (e) => {
    const picked = Array.from(e.target.files || []);
    if (inputRef.current) inputRef.current.value = "";
    if (!picked.length) return;

    if (prescriptionImages.length >= MAX_FILES) {
      toast.error(t("You can upload a maximum of 5 prescriptions"));
      return;
    }

    const typeChecked = picked.filter(isAllowedFile);
    if (typeChecked.length < picked.length) {
      toast.error(t("Only jpg, jpeg and png files are allowed"));
    }
    if (!typeChecked.length) return;

    const sizeChecked = typeChecked.filter(isWithinSizeLimit);
    if (sizeChecked.length < typeChecked.length) {
      toast.error(t("Each file must be 2MB or smaller"));
    }
    if (!sizeChecked.length) return;

    const remaining = MAX_FILES - prescriptionImages.length;
    const trimmed = sizeChecked.slice(0, remaining);
    if (trimmed.length < sizeChecked.length) {
      toast.error(t("You can upload a maximum of 5 prescriptions"));
    }

    setPendingFiles(trimmed);
    setPendingPreviews(trimmed.map((f) => URL.createObjectURL(f)));
    setPreviewOpen(true);
  };

  const handleConfirmUpload = (autoSave) => {
    const dedupedFiles = pendingFiles.filter(
      (file) =>
        !prescriptionImages.some(
          (entry) => entry.file && entry.file.name === file.name && entry.file.size === file.size,
        ),
    );
    if (dedupedFiles.length < pendingFiles.length) {
      toast.error(t("Some files are already added"));
    }

    const newEntries = dedupedFiles.map((file, i) => ({
      file,
      preview: pendingPreviews[pendingFiles.indexOf(file)] ?? pendingPreviews[i],
      autoSave,
    }));
    setPrescriptionImages((prev) => [...prev, ...newEntries]);

    if (autoSave && dedupedFiles.length) {
      saveFilesMutate(dedupedFiles, {
        onSuccess: () => toast.success(t("Files saved successfully")),
        onError: (error) => {
          error?.response?.data?.errors?.forEach((item) => toast.error(item.message));
        },
      });
    }

    setPreviewOpen(false);
    setPendingFiles([]);
    setPendingPreviews([]);
  };

  const handleRemove = (index) => {
    setPrescriptionImages((prev) => {
      const next = [...prev];
      try {
        URL.revokeObjectURL(next[index].preview);
      } catch (_) {
        /* ignore */
      }
      next.splice(index, 1);
      return next;
    });
  };

  return (
    <Stack sx={{ gap: 2.5, width: "100%" }}>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        multiple
        onChange={handleFilesChosen}
        style={{ display: "none" }}
      />
      <PrescriptionDropzone onClick={openFilePicker} />
      <PrescriptionUploadedSlider files={prescriptionImages} onRemove={handleRemove} />

      <PrescriptionPreviewModal
        open={previewOpen}
        files={pendingFiles}
        previews={pendingPreviews}
        onClose={() => {
          setPreviewOpen(false);
          setPendingFiles([]);
          setPendingPreviews([]);
        }}
        onConfirm={handleConfirmUpload}
      />
    </Stack>
  );
};

export default PrescriptionUploadPanel;
export { MAX_FILES };
