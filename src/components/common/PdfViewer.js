import { Box, Stack, Typography, useTheme } from "@mui/material";

export const isPdfSrc = (src, mimeType, fileName) => {
  if (mimeType && typeof mimeType === "string" && mimeType.toLowerCase() === "application/pdf") {
    return true;
  }
  const name = (fileName || "").toLowerCase();
  if (name.endsWith(".pdf")) return true;
  const str = (src || "").toLowerCase();
  if (str.startsWith("data:application/pdf")) return true;
  return /\.pdf(\?.*)?(#.*)?$/.test(str);
};

// A local blob/data URL (file just picked, not yet uploaded) has no real page content to
// render without a PDF-parsing dependency, so it's shown as a plain filename chip instead.
// A remote http(s) URL (already-uploaded/placed-order attachment) is handed straight to the
// browser's own native PDF viewer via an <iframe> — no package dependency needed either way.
const isLocalBlobSrc = (src) =>
  typeof src === "string" && (src.startsWith("blob:") || src.startsWith("data:"));

const PdfFileChip = ({ label }) => {
  const theme = useTheme();
  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={0.5}
      sx={{ width: "100%", height: "100%", backgroundColor: theme.palette.background.default }}
    >
      <i
        className="fi fi-rr-file"
        style={{ display: "flex", lineHeight: 1, fontSize: "24px", color: theme.palette.neutral[500] }}
      />
      {label ? (
        <Typography
          sx={{ fontSize: "11px", color: theme.palette.neutral[500], px: 1, textAlign: "center", wordBreak: "break-word" }}
        >
          {label}
        </Typography>
      ) : null}
    </Stack>
  );
};

const PdfViewer = ({ src, fileName, mode = "full", sx }) => {
  const theme = useTheme();

  if (!src || isLocalBlobSrc(src)) {
    return <PdfFileChip label={fileName} />;
  }

  const isThumbnail = mode === "thumbnail";

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: theme.palette.background.default,
        ...sx,
      }}
    >
      <Box
        component="iframe"
        src={`${src}#toolbar=0&navpanes=0`}
        title={fileName || "pdf"}
        sx={{
          width: "100%",
          height: "100%",
          border: "none",
          ...(isThumbnail && { pointerEvents: "none" }),
        }}
      />
    </Box>
  );
};

export default PdfViewer;
