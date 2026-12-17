import { Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

export default function PrescriptionBadge({ sx }) {
  const { t } = useTranslation();

  return (
    <Typography
      component="span"
      sx={{
        alignSelf: "flex-start",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        p: "4px 8px",
        borderRadius: "8px",
        backgroundColor: "progressOffer.bg",
        color: "warning.secondary",
        fontSize: "14px",
        fontWeight: 400,
        lineHeight: 1.2,
        letterSpacing: "-0.03em",
        whiteSpace: "nowrap",
        ...sx,
      }}
    >
      {t("Need Prescription")}
    </Typography>
  );
}
