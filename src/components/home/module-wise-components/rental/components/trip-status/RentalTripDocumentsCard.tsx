import { Box, Stack, Typography } from "@mui/material";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import StatusBadge from "components/common/StatusBadge";
import type { RentalDocument } from "../../rental-api-manage/hooks/react-query/documents/useRentalDocuments";
import { DOCUMENT_TYPE_LABELS } from "../rental-documents/RentalDocumentSection";

interface Props {
  /** `customer_documents` of the trip (API §9): the files it was booked with. */
  documents?: RentalDocument[] | null;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

/** Self-driven trip details: the customer's documents, read-only (QA HS-RW-078). */
const RentalTripDocumentsCard = ({ documents }: Props) => {
  const { t } = useTranslation();
  if (!documents?.length) return null;

  return (
    <Box
      sx={{
        border: (theme) => `1px solid ${theme.palette.divider}`,
        borderRadius: "8px",
        p: "15px",
        mb: 2.5,
        backgroundColor: (theme) => theme.palette.background.paper,
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: 1.5,
        }}
      >
        {t("Necessary Documents")}
      </Typography>

      <Stack spacing={1.5}>
        {documents.map((doc) => (
          <Stack
            key={doc.id}
            spacing={1}
            sx={{
              p: "12px",
              borderRadius: "8px",
              backgroundColor: (theme) => theme.palette.background.default,
            }}
          >
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: (theme) => theme.palette.neutral[1050],
                }}
              >
                {doc.label ?? t(DOCUMENT_TYPE_LABELS[doc.type] ?? doc.type)}
              </Typography>
              <StatusBadge
                status={doc.expired ? "expired" : doc.status}
                label={t(
                  doc.expired
                    ? "Expired"
                    : doc.status === "approved"
                    ? "Approved"
                    : "Pending"
                )}
              />
            </Stack>
            <Typography
              sx={{
                fontSize: "13px",
                color: (theme) => theme.palette.customColor.textSecondary,
              }}
            >
              {doc.number}
              {doc.expiry_date
                ? ` · ${t("Expires")} ${dayjs(doc.expiry_date).format(
                    "DD MMM, YYYY"
                  )}`
                : ""}
            </Typography>
            {doc.images?.length ? (
              <Stack direction="row" gap={1} flexWrap="wrap">
                {doc.images.map((file) => (
                  <Box
                    key={file.name}
                    component="a"
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t("Open file")} ${file.name}`}
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: "6px",
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      color: (theme) => theme.palette.error.main,
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                    }}
                  >
                    {file.type === "pdf" ? (
                      <i
                        className="fi fi-rr-file-pdf"
                        style={{ ...iconSx, fontSize: "24px" }}
                      />
                    ) : (
                      <Box
                        component="img"
                        src={file.url}
                        alt=""
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    )}
                  </Box>
                ))}
              </Stack>
            ) : null}
          </Stack>
        ))}
      </Stack>
    </Box>
  );
};

export default RentalTripDocumentsCard;
