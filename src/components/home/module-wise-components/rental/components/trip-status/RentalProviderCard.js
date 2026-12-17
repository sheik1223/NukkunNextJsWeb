import { Box, IconButton, Stack, Typography } from "@mui/material";
import ClickToCall from "components/header/top-navbar/ClickToCall";
import CustomImageContainer from "components/CustomImageContainer";
import { t } from "i18next";

const RentalProviderCard = ({ tripDetails }) => {
  const provider = tripDetails?.provider;

  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
        borderRadius: "8px",
        p: "16px 20px",
        mb: 2.5,
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: 1.5,
        }}
      >
        {t("Provider")}
      </Typography>

      <Stack direction="row" alignItems="center" spacing={1}>
        <Box
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            borderRadius: "6px",
            overflow: "hidden",
            flexShrink: 0,
            width: "46px",
            height: "46px",
          }}
        >
          <CustomImageContainer
            src={provider?.logo_full_url}
            width="46px"
            height="46px"
            objectfit="cover"
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "4px",
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.42px",
              textTransform: "capitalize",
              color: (theme) => theme.palette.neutral[1050],
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {provider?.name}
          </Typography>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              lineHeight: 1.2,
              letterSpacing: "-0.42px",
              color: (theme) => theme.palette.customColor.textSecondary,
            }}
          >
            {provider?.phone}
          </Typography>
        </Box>
        {provider?.phone ? (
          <ClickToCall phone={provider?.phone}>
            <IconButton
              size="small"
              sx={{
                width: "36px",
                height: "36px",
                alignSelf: "center",
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              <i
                className="fi fi-rr-phone-call"
                style={{ display: "flex", lineHeight: 1, fontSize: "16px" }}
              />
            </IconButton>
          </ClickToCall>
        ) : null}
      </Stack>
    </Box>
  );
};

export default RentalProviderCard;
