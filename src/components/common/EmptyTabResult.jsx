import { Box, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";

const EmptyTabResult = ({ description = "No results found", card = true }) => {
  const { t } = useTranslation();

  const content = (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing="14px"
      sx={{ py: { xs: "40px", md: "60px" }, width: "100%" }}
    >
      <Box
        component="img"
        src="/static/no-result-found.svg"
        alt=""
        sx={{ width: "70px", height: "70px" }}
      />
      <Stack alignItems="center" spacing="8px" sx={{ maxWidth: "310px" }}>
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            color: "customColor.textNeutral",
            letterSpacing: "-0.48px",
            lineHeight: 1.1,
            textAlign: "center",
          }}
        >
          {t("No Result Found")}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            color: "customColor.textDefaultSecondary",
            letterSpacing: "-0.42px",
            lineHeight: 1.2,
            textAlign: "center",
          }}
        >
          {t(description)}
        </Typography>
      </Stack>
    </Stack>
  );

  if (!card) return content;

  return (
    <Box
      sx={{
        backgroundColor: "background.paper",
        borderRadius: "8px",
        width: "100%",
      }}
    >
      {content}
    </Box>
  );
};

export default EmptyTabResult;
