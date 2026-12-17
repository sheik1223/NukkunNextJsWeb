import { useState } from "react";
import { Box, IconButton, Stack, Typography, useTheme } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useTranslation } from "react-i18next";
import PrescriptionAttachmentViewDrawer from "components/home/module-wise-components/pharmacy/PrescriptionAttachmentViewDrawer";

const resolveAttachmentUrl = (image) =>
  typeof image === "string"
    ? image
    : image?.preview || image?.url || image?.image_full_url || "";

const normalizeAttachmentItems = (images) =>
  (images ?? []).filter(
    (image) => resolveAttachmentUrl(image).trim().length > 0,
  );

const PrescriptionAttachmentCard = ({
  mode = "view",
  images,
  deliveryInstruction,
  onEdit,
  sx,
  titleLabel,
  titleSx,
  iconClass,
  uploadedLabel,
  drawerTitle,
  drawerSubtitle,
  drawerEmptyText,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [viewerOpen, setViewerOpen] = useState(false);

  const urls = normalizeAttachmentItems(images);
  const instruction =
    typeof deliveryInstruction === "string" ? deliveryInstruction.trim() : "";
  const isCheckout = mode === "checkout";

  if (!isCheckout && urls.length === 0) return null;

  return (
    <>
      <Box
        sx={{
          backgroundColor: theme.palette.background.paper,
          border: isCheckout
            ? undefined
            : `1px solid ${theme.palette.customColor.tagBg}`,
          borderRadius: isCheckout ? "16px" : "8px",
          p: isCheckout ? "20px" : "16px",
          ...sx,
        }}
      >
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            alignItems="flex-start"
            justifyContent="space-between"
            spacing={2}
            sx={isCheckout ? { mb: urls.length > 0 ? 0.5 : 0 } : undefined}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.54px",
                  color: theme.palette.neutral[1050],
                  ...(!isCheckout ? titleSx : undefined),
                }}
              >
                {isCheckout
                  ? t("Upload Prescription")
                  : titleLabel ?? t("Prescription")}
              </Typography>
              {isCheckout && (
                <Typography
                  sx={{ fontSize: "14px", color: theme.palette.neutral[500] }}
                >
                  {t("Supports: jpg, png, jpeg, pdf and Add up to 5 image")}
                </Typography>
              )}
            </Box>
            {isCheckout && onEdit && (
              <IconButton
                onClick={onEdit}
                sx={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "8px",
                  flexShrink: 0,
                  backgroundColor: theme.palette.background.secondary,
                }}
              >
                {urls.length > 0 ? (
                  <EditOutlinedIcon sx={{ fontSize: 18 }} />
                ) : (
                  <AddIcon sx={{ fontSize: 18 }} />
                )}
              </IconButton>
            )}
          </Stack>

          {urls.length > 0 && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.5}
              sx={{
                backgroundColor: theme.palette.background.default,
                borderRadius: "8px",
                p: "8px",
                width: "fit-content",
                maxWidth: "100%",
              }}
            >
              <i
                className={iconClass ?? "fi fi-rr-file-prescription"}
                style={{
                  display: "flex",
                  lineHeight: 1,
                  fontSize: "16px",
                  color: theme.palette.neutral[1050],
                  flexShrink: 0,
                }}
              />
              <Typography
                sx={{
                  fontSize: "14px",
                  color: theme.palette.neutral[1050],
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                noWrap
              >
                {uploadedLabel ?? t("Prescription has been uploaded")}
              </Typography>
              <Typography
                onClick={() => setViewerOpen(true)}
                sx={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: theme.palette.text.info,
                  cursor: "pointer",
                  textTransform: "capitalize",
                  flexShrink: 0,
                }}
              >
                {t("View Here")}
              </Typography>
            </Stack>
          )}

          {instruction && (
            <Stack
              spacing={0.5}
              sx={{
                backgroundColor: theme.palette.info.tertiary,
                borderRadius: "8px",
                px: "16px",
                py: "12px",
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 500,
                  color: theme.palette.neutral[1050],
                }}
              >
                {t("Order Instruction")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "14px",
                  color: theme.palette.customColor.textSecondary,
                  wordBreak: "break-word",
                }}
              >
                {instruction}
              </Typography>
            </Stack>
          )}
        </Stack>
      </Box>

      <PrescriptionAttachmentViewDrawer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={images}
        title={drawerTitle}
        subtitle={drawerSubtitle}
        emptyText={drawerEmptyText}
      />
    </>
  );
};

export default PrescriptionAttachmentCard;
