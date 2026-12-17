import {
  Box,
  IconButton,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { type Dayjs } from "dayjs";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type {
  RentalDocumentFile,
  RentalDocumentType,
} from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/documents/useRentalDocuments";

export const MAX_DOCUMENT_FILES = 4;
export const MAX_DOCUMENT_FILE_BYTES = 2 * 1024 * 1024;
export const DOCUMENT_FILE_ACCEPT = ".jpg,.jpeg,.png,.pdf";
const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];

export const DOCUMENT_TYPE_LABELS: Record<RentalDocumentType, string> = {
  driving_license: "Driving License",
  national_id: "National ID",
  passport: "Passport",
};

/** What the customer is editing for one document. */
export interface DocumentDraft {
  type: RentalDocumentType;
  number: string;
  expiry: Dayjs | null;
  /** Saved files still kept. */
  kept: RentalDocumentFile[];
  /** Files picked in this session, not uploaded yet. */
  added: File[];
  dirty: boolean;
}

export const isAllowedDocumentFile = (file: File) =>
  ALLOWED_EXTENSIONS.includes(file.name.split(".").pop()?.toLowerCase() ?? "");

interface Props {
  title: string;
  subtitle: string;
  draft: DocumentDraft;
  onChange: (patch: Partial<DocumentDraft>) => void;
  onRejectedFiles: (reason: "type" | "size" | "count") => void;
  /** Identity: the document types the customer may choose from. */
  typeOptions?: RentalDocumentType[];
  /** Messages shown under the fields after a save attempt (QA HS-RW-062). */
  errors?: DocumentFieldErrors;
}

export interface DocumentFieldErrors {
  number?: string;
  expiry?: string;
  files?: string;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

const FieldLabel = ({
  children,
  required,
}: {
  children: ReactNode;
  required?: boolean;
}) => {
  const theme = useTheme();
  return (
    <Typography
      sx={{
        fontSize: "16px",
        lineHeight: 1.1,
        letterSpacing: "-0.48px",
        textTransform: "capitalize",
        color: theme.palette.customColor.textNeutral,
      }}
    >
      {children}
      {required && (
        <Box
          component="span"
          sx={{ ml: "2px", fontWeight: 700, color: theme.palette.error.danger }}
        >
          *
        </Box>
      )}
    </Typography>
  );
};

/** One document of the Necessary Document panel (Figma 5506-129157). */
const RentalDocumentSection = ({
  title,
  subtitle,
  draft,
  onChange,
  onRejectedFiles,
  typeOptions,
  errors,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const textDefault = theme.palette.neutral[1050];
  const textSecondary = theme.palette.customColor.textSecondary;
  const border = theme.palette.customColor.tagBg;
  const typeLabel = t(DOCUMENT_TYPE_LABELS[draft.type]);
  const fileCount = draft.kept.length + draft.added.length;

  // Local previews for picked images; revoked when the list changes.
  const addedPreviews = useMemo(
    () =>
      draft.added.map((file) => ({
        file,
        url: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      })),
    [draft.added]
  );
  useEffect(
    () => () =>
      addedPreviews.forEach(({ url }) => url && URL.revokeObjectURL(url)),
    [addedPreviews]
  );

  const handleFiles = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = "";
    if (!files.length) return;
    if (files.some((file) => !isAllowedDocumentFile(file)))
      return onRejectedFiles("type");
    if (files.some((file) => file.size > MAX_DOCUMENT_FILE_BYTES))
      return onRejectedFiles("size");
    if (fileCount + files.length > MAX_DOCUMENT_FILES)
      return onRejectedFiles("count");
    onChange({ added: [...draft.added, ...files], dirty: true });
  };

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      height: 44,
      borderRadius: "8px",
      backgroundColor: theme.palette.background.paper,
      fontSize: "16px",
      letterSpacing: "-0.48px",
      color: textDefault,
      "& fieldset": { borderColor: border },
    },
    "& input::placeholder": { color: theme.palette.neutral[450], opacity: 1 },
  };

  const thumbnails = [
    ...draft.kept.map((file) => ({
      key: file.name,
      url: file.type === "pdf" ? null : file.url,
      name: file.name,
      remove: () =>
        onChange({
          kept: draft.kept.filter((f) => f.name !== file.name),
          dirty: true,
        }),
    })),
    ...addedPreviews.map(({ file, url }, index) => ({
      key: `${file.name}-${index}`,
      url,
      name: file.name,
      remove: () =>
        onChange({
          added: draft.added.filter((_, i) => i !== index),
          dirty: true,
        }),
    })),
  ];

  return (
    <Stack gap="24px">
      <Stack gap="4px">
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.54px",
            color: textDefault,
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            lineHeight: 1.2,
            letterSpacing: "-0.42px",
            color: textSecondary,
          }}
        >
          {subtitle}
        </Typography>
      </Stack>

      <Stack gap="20px">
        <Stack gap="16px">
          {typeOptions && typeOptions.length > 1 && (
            <Stack gap="6px">
              <FieldLabel>{t("Choose One Identity")}</FieldLabel>
              <Select
                value={draft.type}
                onChange={(event) =>
                  onChange({
                    type: event.target.value as RentalDocumentType,
                    dirty: true,
                  })
                }
                IconComponent={(props) => (
                  <Box
                    component="span"
                    {...props}
                    sx={{ ...iconSx, right: "16px !important" }}
                  >
                    <i
                      className="fi fi-rr-angle-small-down"
                      style={{ ...iconSx, fontSize: "16px" }}
                    />
                  </Box>
                )}
                sx={{
                  height: 44,
                  borderRadius: "8px",
                  fontSize: "16px",
                  color: textDefault,
                  "& fieldset": { borderColor: theme.palette.neutral[450] },
                }}
                MenuProps={{ sx: { zIndex: theme.zIndex.modal + 2 } }}
              >
                {typeOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {t(DOCUMENT_TYPE_LABELS[option])}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          )}
          <Stack gap="6px">
            <FieldLabel required>{`${typeLabel} ${t("Number")}`}</FieldLabel>
            <TextField
              fullWidth
              value={draft.number}
              placeholder={`${t("Ex")} : 69468949646969`}
              inputProps={{ maxLength: 100 }}
              onChange={(event) =>
                onChange({ number: event.target.value, dirty: true })
              }
              error={Boolean(errors?.number)}
              helperText={errors?.number}
              sx={inputSx}
            />
          </Stack>
          <Stack gap="6px">
            <FieldLabel required>{t("Expiry Date")}</FieldLabel>
            <DatePicker
              value={draft.expiry}
              minDate={dayjs().add(1, "day")}
              format="DD MMM YYYY"
              onChange={(value) =>
                onChange({ expiry: value as Dayjs | null, dirty: true })
              }
              slots={{
                openPickerIcon: () => (
                  <i
                    className="fi fi-rr-calendar"
                    style={{ ...iconSx, fontSize: "16px", color: textDefault }}
                  />
                ),
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  placeholder: t("Select"),
                  error: Boolean(errors?.expiry),
                  helperText: errors?.expiry,
                  sx: inputSx,
                },
                popper: { sx: { zIndex: theme.zIndex.modal + 2 } },
              }}
            />
          </Stack>
        </Stack>

        {errors?.files ? (
          <Typography
            role="alert"
            sx={{ fontSize: "12px", color: theme.palette.error.main }}
          >
            {errors.files}
          </Typography>
        ) : null}
        {fileCount < MAX_DOCUMENT_FILES && (
          <Stack
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ")
                inputRef.current?.click();
            }}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              handleFiles(event.dataTransfer.files);
            }}
            alignItems="center"
            justifyContent="center"
            gap="20px"
            sx={{
              minHeight: 180,
              p: "32px",
              cursor: "pointer",
              borderRadius: "8px",
              border: `1px dashed ${theme.palette.info.light}`,
              backgroundColor: theme.palette.background.paper,
              "&:hover, &:focus-visible": {
                outline: "none",
                backgroundColor: alpha(theme.palette.info.main, 0.04),
              },
            }}
          >
            <i
              className="fi fi-rr-cloud-upload-alt"
              style={{
                ...iconSx,
                fontSize: "32px",
                color: theme.palette.text.info,
              }}
            />
            <Stack gap="4px" alignItems="center" textAlign="center">
              <Typography
                sx={{
                  fontSize: "16px",
                  fontWeight: 500,
                  lineHeight: 1.1,
                  letterSpacing: "-0.48px",
                  color: textDefault,
                }}
              >
                {`${t("Upload")} ${typeLabel}`}
                <Box
                  component="span"
                  sx={{
                    ml: "2px",
                    fontWeight: 700,
                    color: theme.palette.error.danger,
                  }}
                >
                  *
                </Box>
              </Typography>
              <Stack
                direction="row"
                alignItems="center"
                flexWrap="wrap"
                justifyContent="center"
                columnGap="6px"
              >
                <Typography
                  sx={{
                    fontSize: "12px",
                    lineHeight: 1.2,
                    color: textSecondary,
                  }}
                >
                  {t("File Type")}: jpg, jpeg, png, pdf
                </Typography>
                <Box
                  sx={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    backgroundColor: border,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: "12px",
                    lineHeight: 1.2,
                    color: textSecondary,
                  }}
                >
                  {t("Max 2 MB")}
                </Typography>
              </Stack>
            </Stack>
            <input
              ref={inputRef}
              hidden
              type="file"
              multiple
              accept={DOCUMENT_FILE_ACCEPT}
              onChange={(event) => handleFiles(event.target.files)}
            />
          </Stack>
        )}

        {thumbnails.length > 0 && (
          <Box
            sx={{
              display: "grid",
              gap: "16px",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            }}
          >
            {thumbnails.map((thumb) => (
              <Box
                key={thumb.key}
                sx={{
                  position: "relative",
                  aspectRatio: "1 / 1",
                  overflow: "hidden",
                  borderRadius: "12px",
                  border: `1px solid ${border}`,
                  backgroundColor: theme.palette.background.secondary,
                }}
              >
                {thumb.url ? (
                  <Box
                    component="img"
                    src={thumb.url}
                    alt={thumb.name}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                ) : (
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    gap="6px"
                    sx={{ height: "100%", px: "8px" }}
                  >
                    <i
                      className="fi fi-rr-file-pdf"
                      style={{
                        ...iconSx,
                        fontSize: "28px",
                        color: textSecondary,
                      }}
                    />
                    <Typography
                      noWrap
                      sx={{
                        maxWidth: "100%",
                        fontSize: "10px",
                        color: textSecondary,
                      }}
                    >
                      {thumb.name}
                    </Typography>
                  </Stack>
                )}
                <IconButton
                  aria-label={t("Delete")}
                  onClick={thumb.remove}
                  sx={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    width: 36,
                    height: 36,
                    borderRadius: "8px",
                    color: theme.palette.error.danger,
                    backgroundColor: theme.palette.error.dangerTertiary,
                    boxShadow: `0px 0px 16px -1px ${alpha(
                      theme.palette.common.black,
                      0.1
                    )}`,
                    "&:hover": {
                      backgroundColor: theme.palette.error.dangerLight,
                    },
                  }}
                >
                  <i
                    className="fi fi-rr-trash"
                    style={{ ...iconSx, fontSize: "16px" }}
                  />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}
      </Stack>
    </Stack>
  );
};

export default RentalDocumentSection;
