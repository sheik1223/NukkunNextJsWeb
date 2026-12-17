import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "react-query";
import {
  RENTAL_DOCUMENTS_QUERY_KEY,
  useGetRentalDocuments,
  useSaveRentalDocument,
  type RentalDocument,
  type RentalDocumentType,
  type RentalDocumentsResponse,
} from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/documents/useRentalDocuments";
import RentalDocumentSection, {
  type DocumentFieldErrors,
  MAX_DOCUMENT_FILES,
  type DocumentDraft,
} from "./RentalDocumentSection";

interface Props {
  open: boolean;
  onClose: () => void;
  /** After every changed document is saved. */
  onSaved?: (documents: RentalDocumentsResponse) => void;
}

type SectionKey = "driving_license" | "identity";

const toDraft = (
  type: RentalDocumentType,
  saved?: RentalDocument
): DocumentDraft => ({
  type: saved?.type ?? type,
  number: saved?.number ?? "",
  expiry: saved?.expiry_date ? dayjs(saved.expiry_date) : null,
  kept: saved?.images ?? [],
  added: [],
  dirty: false,
});

const draftsFrom = (
  data?: RentalDocumentsResponse
): Record<SectionKey, DocumentDraft> => {
  const docs = data?.documents ?? [];
  const identityTypes = data?.requirements?.identity?.types?.length
    ? data.requirements.identity.types
    : (["national_id", "passport"] as RentalDocumentType[]);
  const identity = docs.find(
    (doc) => doc.type !== "driving_license" && identityTypes.includes(doc.type)
  );
  return {
    driving_license: toDraft(
      "driving_license",
      docs.find((doc) => doc.type === "driving_license")
    ),
    identity: toDraft(identityTypes[0], identity),
  };
};

const iconSx = { display: "flex", lineHeight: 1 } as const;

/**
 * "Necessary Document" panel (Figma 5506-129157): the customer's driving
 * licence and identity document for self-driven trips, kept for later rentals
 * (RENTAL_API_CHANGES §10b–10c). Signed-in customers only.
 */
const RentalDocumentsDrawer = ({ open, onClose, onSaved }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetRentalDocuments(open);
  const { mutateAsync: saveDocument } = useSaveRentalDocument();
  const [drafts, setDrafts] = useState(() => draftsFrom(data));
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<SectionKey, DocumentFieldErrors>>
  >({});

  // Start from the saved documents each time the panel opens.
  useEffect(() => {
    if (open && data) setDrafts(draftsFrom(data));
  }, [open, data]);
  useEffect(() => {
    if (open) setErrors({});
  }, [open]);

  const needsLicense = data
    ? Number(data.requirements?.driving_license) === 1
    : true;
  const needsIdentity = data
    ? Number(data.requirements?.identity?.status) === 1
    : true;
  const identityTypes = data?.requirements?.identity?.types?.length
    ? data.requirements.identity.types
    : (["national_id", "passport"] as RentalDocumentType[]);
  const sections: SectionKey[] = [
    ...(needsLicense ? (["driving_license"] as const) : []),
    ...(needsIdentity ? (["identity"] as const) : []),
  ];

  const patch = (key: SectionKey) => (change: Partial<DocumentDraft>) => {
    // A field's message clears once it is edited.
    setErrors((current) => {
      const section = current[key];
      if (!section) return current;
      const next = { ...section };
      if ("number" in change) delete next.number;
      if ("expiry" in change) delete next.expiry;
      if ("kept" in change || "added" in change) delete next.files;
      return { ...current, [key]: next };
    });
    return setDrafts((current) => {
      // Another identity type is another document: start from its saved copy.
      if (change.type && change.type !== current[key].type) {
        const saved = data?.documents?.find((doc) => doc.type === change.type);
        return {
          ...current,
          [key]: { ...toDraft(change.type, saved), dirty: true },
        };
      }
      return { ...current, [key]: { ...current[key], ...change } };
    });
  };

  const rejectFiles = (reason: "type" | "size" | "count") =>
    toast.error(
      reason === "type"
        ? t("Only jpg, jpeg, png or pdf files can be uploaded")
        : reason === "size"
        ? t("Each file must be 2 MB or smaller")
        : t("Upload 1 to 4 files for the document"),
      { id: "rental-document-files" }
    );

  // Field messages for a draft; empty when it can be saved.
  const problemsWith = (draft: DocumentDraft): DocumentFieldErrors => {
    const problems: DocumentFieldErrors = {};
    if (!draft.number.trim()) problems.number = t("Enter the document number");
    if (!draft.expiry || !draft.expiry.isAfter(dayjs(), "day"))
      problems.expiry = t("Choose an expiry date after today");
    const files = draft.kept.length + draft.added.length;
    if (files < 1 || files > MAX_DOCUMENT_FILES)
      problems.files = t("Upload 1 to 4 files for the document");
    return problems;
  };

  const handleSave = async () => {
    const changed = sections.filter((key) => drafts[key].dirty);
    if (!changed.length) {
      onClose();
      return;
    }
    const found: Partial<Record<SectionKey, DocumentFieldErrors>> = {};
    for (const key of changed) {
      const problems = problemsWith(drafts[key]);
      if (Object.keys(problems).length) found[key] = problems;
    }
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      let latest: RentalDocumentsResponse | undefined;
      for (const key of changed) {
        const draft = drafts[key];
        latest = await saveDocument({
          type: draft.type,
          number: draft.number.trim(),
          expiry_date: draft.expiry!.format("YYYY-MM-DD"),
          images: draft.added,
          keep_images: draft.kept.map((file) => file.name),
        });
      }
      if (latest) queryClient.setQueryData(RENTAL_DOCUMENTS_QUERY_KEY, latest);
      toast.success(t("Documents saved"), { id: "rental-document-saved" });
      if (latest) onSaved?.(latest);
      onClose();
    } catch (error) {
      onErrorResponse(error);
    } finally {
      setSaving(false);
    }
  };

  const textSecondary = theme.palette.customColor.textSecondary;

  return (
    <Drawer
      anchor={theme.direction === "rtl" ? "left" : "right"}
      open={open}
      onClose={saving ? undefined : onClose}
      sx={{ zIndex: theme.zIndex.modal + 1 }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 450 },
          maxWidth: "100%",
          backgroundColor: theme.palette.background.paper,
        },
      }}
    >
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Stack sx={{ height: "100%" }}>
          <Stack
            direction="row"
            alignItems="center"
            gap="12px"
            sx={{ pl: "12px", pr: "6px", pt: "8px", pb: "12px" }}
          >
            <Stack
              gap="4px"
              flex={1}
              minWidth={0}
              sx={{ px: "8px", pt: "8px" }}
            >
              <Typography
                sx={{
                  fontSize: "20px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.6px",
                  color: theme.palette.neutral[1050],
                }}
              >
                {t("Necessary Document")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "14px",
                  lineHeight: 1.2,
                  letterSpacing: "-0.42px",
                  color: textSecondary,
                }}
              >
                {t("Upload images of your driving license and ID.")}
              </Typography>
            </Stack>
            <IconButton
              aria-label={t("Close")}
              onClick={onClose}
              disabled={saving}
              sx={{ p: "12px", borderRadius: "16px", color: textSecondary }}
            >
              <i
                className="fi fi-rr-cross-circle"
                style={{ ...iconSx, fontSize: "20px" }}
              />
            </IconButton>
          </Stack>

          <Stack
            gap="32px"
            sx={{ flex: 1, overflowY: "auto", px: "20px", py: "16px" }}
          >
            {isLoading ? (
              <Stack gap="16px">
                <Skeleton variant="rounded" height={44} />
                <Skeleton variant="rounded" height={44} />
                <Skeleton variant="rounded" height={157} />
              </Stack>
            ) : (
              sections.map((key, index) => (
                <Stack key={key} gap="32px">
                  {index > 0 && (
                    <Divider
                      sx={{ borderColor: theme.palette.background.secondary }}
                    />
                  )}
                  <RentalDocumentSection
                    title={t(
                      key === "identity"
                        ? "Identity Document"
                        : "Driving License"
                    )}
                    subtitle={t(
                      key === "identity"
                        ? "Provide one valid document to confirm your identity."
                        : "Provide your valid driving license details."
                    )}
                    draft={drafts[key]}
                    errors={errors[key]}
                    onChange={patch(key)}
                    onRejectedFiles={rejectFiles}
                    typeOptions={key === "identity" ? identityTypes : undefined}
                  />
                </Stack>
              ))
            )}

            <Stack
              direction="row"
              gap="10px"
              alignItems="flex-start"
              sx={{
                px: "12px",
                py: "8px",
                borderRadius: "8px",
                backgroundColor: theme.palette.warning.light,
              }}
            >
              <i
                className="fi fi-sr-info"
                style={{
                  ...iconSx,
                  fontSize: "16px",
                  color: theme.palette.warning.dark,
                }}
              />
              <Typography
                sx={{
                  flex: 1,
                  fontSize: "12px",
                  lineHeight: 1.3,
                  color: theme.palette.customColor.textNeutral,
                }}
              >
                {t(
                  "Your documents are saved securely for future Self-Drive rentals. You can update them anytime."
                )}
              </Typography>
            </Stack>
          </Stack>

          <Box
            sx={{
              px: "24px",
              py: "20px",
              boxShadow: `0px -1px 2px ${alpha(
                theme.palette.common.black,
                0.05
              )}`,
            }}
          >
            <LoadingButton
              fullWidth
              variant="contained"
              loading={saving}
              disabled={isLoading}
              onClick={handleSave}
              sx={{
                height: 44,
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                boxShadow: "none",
                "&:hover": { boxShadow: "none" },
              }}
            >
              {t("Submit")}
            </LoadingButton>
          </Box>
        </Stack>
      </LocalizationProvider>
    </Drawer>
  );
};

export default RentalDocumentsDrawer;
