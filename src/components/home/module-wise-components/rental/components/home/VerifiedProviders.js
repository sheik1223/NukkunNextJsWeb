import { Box, Stack, Typography, useTheme } from "@mui/material";
import CustomSlider from "components/common/CustomSlider";
import { useRouter } from "next/router";
import { getLanguage } from "helper-functions/getLanguage";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import { RTL } from "components/rtl";
import { HomeComponentsWrapper } from "../../../../HomePageComponents";
import { useTranslation } from "react-i18next";
import RentalProviderCard from "../global/RentalProviderCard";
import { normalizeRentalProvider } from "../global/rentalProviderModel";

// Figma: 370px provider cards, 20px apart; slides size to content.
const PROVIDER_CARD_WIDTH = { xs: "300px", md: "370px" };
const PROVIDER_SPACE_BETWEEN = { 0: { spaceBetween: 12 }, 900: { spaceBetween: 20 } };

const VerifiedProviders = ({ data, isLoading }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const lanDirection = getLanguage() ? getLanguage() : "ltr";

  // Backend response can come back as either `data.providers`, `data.stores`,
  // or just a top-level array. Normalize each entry through
  // `normalizeRentalProvider` so the card props stay stable.
  const apiProvidersRaw =
    data?.content?.data ??
    data?.content?.stores ??
    data?.providers ??
    data?.stores ??
    data?.data ??
    data ??
    null;
  const providers = Array.isArray(apiProvidersRaw)
    ? apiProvidersRaw.map(normalizeRentalProvider)
    : [];

  // Defensive: even if a parent forgets to gate on the list length, the
  // section bails out here so no empty / demo content sneaks through.
  if (providers.length === 0) return null;

  const handleProviderClick = (provider) => {
    const slugOrId = provider?.slug || provider?.id;
    if (!slugOrId) return;
    const moduleParam =
      typeof router.query.module === "string" ? router.query.module : "rental";
    router.push({
      pathname: `/rental/provider/${slugOrId}`,
      query: { module: moduleParam },
    });
  };

  return (
    <HomeComponentsWrapper sx={{ cursor: "default" }}>
      <CustomStackFullWidth alignItems="center" justifyContent="center" spacing={1}>
        <RTL direction={lanDirection}>
          <CustomBoxFullWidth>
            <CustomSlider
              items={providers}
              getKey={(provider) => provider.id}
              renderItem={(provider) => (
                <Box sx={{ width: PROVIDER_CARD_WIDTH }}>
                  <RentalProviderCard
                    data={provider}
                    onClick={() => handleProviderClick(provider)}
                  />
                </Box>
              )}
              arrowVariant="section"
              title={
                <Stack gap="4px">
                  <Typography
                    component="h2"
                    sx={{
                      fontSize: { xs: "18px", md: "24px" },
                      fontWeight: 700,
                      color: theme.palette.neutral[1050],
                      lineHeight: 1.1,
                      letterSpacing: "-1.2px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("Verified Providers")}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: 400,
                      color: theme.palette.neutral[500],
                      lineHeight: 1.3,
                    }}
                  >
                    {t("Trust & secure buying experience.")}
                  </Typography>
                </Stack>
              }
              speed={600}
              slidesPerView="auto"
              breakpoints={PROVIDER_SPACE_BETWEEN}
            />
          </CustomBoxFullWidth>
        </RTL>
      </CustomStackFullWidth>
    </HomeComponentsWrapper>
  );
};

export default VerifiedProviders;
