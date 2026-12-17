import { Skeleton, Stack, Typography, useTheme } from "@mui/material";
import { Box } from "@mui/system";
import CustomSlider from "components/common/CustomSlider";
import { getLanguage } from "helper-functions/getLanguage";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import { RTL } from "components/rtl";
import { HomeComponentsWrapper } from "../../../../HomePageComponents";
import { useTranslation } from "react-i18next";
import { useGetTopRatedVehicleLists } from "../../rental-api-manage/hooks/top-rated/useGetTopRatedVehicleLists";
import { useRouter } from "next/router";
import CarCard from "../global/CarCard";
import CarCardSkeleton from "../global/SkeletonLoaders/CarCardSkeleton";
import RentalViewAllSlide from "../global/RentalViewAllSlide";

// Figma "Discover Local Favorites": white container (20px padding), 270px
// vehicle cards 20px apart, "View All" as the last slide.
const VEHICLE_CARD_WIDTH = { xs: "220px", md: "270px" };
const VEHICLE_SPACE_BETWEEN = { 0: { spaceBetween: 12 }, 900: { spaceBetween: 20 } };
const VIEW_ALL_KEY = "rental-top-rated-view-all";

const TopRatedVehicles = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const { data: topRatedVehicles, isLoading } = useGetTopRatedVehicleLists();
  const lanDirection = getLanguage() ? getLanguage() : "ltr";

  const handleSeemoreClick = () => {
    router.push({
      pathname: "/rental/vehicle-search",
      query: {
        top_rated: 1,
        ...(router.query.module ? { module: router.query.module } : {}),
      },
    });
  };

  const vehicles = topRatedVehicles?.vehicles ?? [];
  const slides = vehicles.length > 0 ? [...vehicles, { key: VIEW_ALL_KEY }] : [];

  const containerSx = {
    backgroundColor: theme.palette.background.paper,
    borderRadius: { xs: 0, md: "16px" },
    padding: { xs: "16px", md: "20px" },
  };

  const header = (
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
        {t("Discover Local Favorites")}
      </Typography>
      <Typography
        sx={{
          fontSize: "14px",
          fontWeight: 400,
          color: theme.palette.neutral[500],
          lineHeight: 1.3,
        }}
      >
        {t("Most trusted vehicles chosen by thousands of users.")}
      </Typography>
    </Stack>
  );

  return (
    <>
      {isLoading ? (
        <HomeComponentsWrapper sx={containerSx}>
          <CustomStackFullWidth spacing={2}>
            <CustomStackFullWidth
              alignItems="center"
              justifyContent="space-between"
              direction="row"
            >
              <Stack gap="6px">
                <Skeleton variant="text" width="240px" sx={{ fontSize: "24px" }} />
                <Skeleton variant="text" width="320px" sx={{ fontSize: "14px" }} />
              </Stack>
              <Skeleton variant="rounded" width="64px" height="28px" sx={{ borderRadius: "9999px" }} />
            </CustomStackFullWidth>
            <RTL direction={lanDirection}>
              <CustomBoxFullWidth>
                <CustomSlider
                  items={Array.from({ length: 4 })}
                  renderItem={() => <CarCardSkeleton />}
                  arrowVariant="none"
                  slidesPerView="auto"
                  breakpoints={VEHICLE_SPACE_BETWEEN}
                />
              </CustomBoxFullWidth>
            </RTL>
          </CustomStackFullWidth>
        </HomeComponentsWrapper>
      ) : slides.length > 0 ? (
        <HomeComponentsWrapper sx={containerSx}>
          <RTL direction={lanDirection}>
            <CustomBoxFullWidth>
              <CustomSlider
                items={slides}
                getKey={(item, index) => item?.key ?? item?.id ?? index}
                renderItem={(item) =>
                  item?.key === VIEW_ALL_KEY ? (
                    <RentalViewAllSlide onClick={handleSeemoreClick} />
                  ) : (
                    <Box sx={{ width: VEHICLE_CARD_WIDTH }}>
                      <CarCard data={item} />
                    </Box>
                  )
                }
                arrowVariant="section"
                title={header}
                speed={800}
                slidesPerView="auto"
                breakpoints={VEHICLE_SPACE_BETWEEN}
              />
            </CustomBoxFullWidth>
          </RTL>
        </HomeComponentsWrapper>
      ) : null}
    </>
  );
};

export default TopRatedVehicles;
