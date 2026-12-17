import { Box, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

const PharmacySpecifications = ({ specifications }) => {
  const { t } = useTranslation();

  const items = (specifications || []).filter((item) => item?.value);

  if (!items.length) return null;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        width: "100%",
        backgroundColor: "background.paper",
        borderRadius: "12px",
        p: { xs: 2, md: 2.5 },
      }}
    >
      <Typography
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: { xs: "18px", md: "24px" },
          lineHeight: 1.1,
          letterSpacing: { xs: "-0.03em", md: "-0.05em" },
          color: "neutral.1050",
        }}
      >
        {t("Specifications")}
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
          columnGap: "12px",
          rowGap: "20px",
        }}
      >
        {items.map(({ label, value }) => (
          <Box
            key={label}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              minWidth: 0,
            }}
          >
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: { xs: "14px", md: "16px" },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                overflowWrap: "anywhere",
                color: "neutral.1050",
              }}
            >
              {value}
            </Typography>
            <Typography
              sx={{
                fontWeight: 400,
                fontSize: { xs: "12px", md: "14px" },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                textTransform: "capitalize",
                color: "customColor.textSecondary",
              }}
            >
              {t(label)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default PharmacySpecifications;
