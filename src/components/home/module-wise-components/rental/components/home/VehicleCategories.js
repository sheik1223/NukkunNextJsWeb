import { Box, Skeleton, Stack, Typography } from "@mui/material";
import CustomSlider from "components/common/CustomSlider";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
} from "styled-components/CustomStyles.style";
import { HomeComponentsWrapper } from "../../../../HomePageComponents";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";

import RentalCategory, {
  RENTAL_CATEGORY_CARD_WIDTH,
  RENTAL_CATEGORY_IMAGE_HEIGHT,
} from "../global/RentalCategory";
import { useGetCategoryVehicleLists } from "../../rental-api-manage/hooks/react-query/category/useGetCategoryLists";
import RentalViewAllSlide from "../global/RentalViewAllSlide";

// Fixed-width cards (Figma: 180px, 20px apart) — the slider sizes slides to
// content so the last visible card peeks in to hint at more.
const CATEGORY_SPACE_BETWEEN = { 0: { spaceBetween: 12 }, 900: { spaceBetween: 20 } };
const VIEW_ALL_KEY = "rental-category-view-all";

const SectionTitle = ({ children }) => (
  <Typography
    sx={{
      fontSize: { xs: "18px", md: "24px" },
      fontWeight: 700,
      color: "neutral.1050",
      lineHeight: 1.1,
      letterSpacing: "-1.2px",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </Typography>
);

const CategorySkeleton = () => (
  <Stack alignItems="center" spacing={1.5} sx={{ width: RENTAL_CATEGORY_CARD_WIDTH }}>
    <Box sx={{ width: "100%", px: { xs: 0, md: "6px" } }}>
      <Skeleton
        variant="rounded"
        sx={{
          width: "100%",
          height: RENTAL_CATEGORY_IMAGE_HEIGHT,
          borderRadius: { xs: "12px", md: "16px" },
        }}
      />
    </Box>
    <Skeleton variant="text" width="60%" sx={{ fontSize: "16px" }} />
  </Stack>
);

const VehicleCategories = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const { data: categories, isLoading } = useGetCategoryVehicleLists();

  const handleSeeAllClick = () => {
    router.push({
      pathname: "/rental/vehicle-search",
      query: {
        all_category: 1,
        ...(router.query.module ? { module: router.query.module } : {}),
      },
    });
  };

  const vehicles = categories?.vehicles ?? [];
  const slides = vehicles.length > 0 ? [...vehicles, { key: VIEW_ALL_KEY }] : [];

  return (
    <>
      {isLoading ? (
        <HomeComponentsWrapper>
          <CustomStackFullWidth spacing={2}>
            <CustomStackFullWidth
              alignItems="center"
              justifyContent="space-between"
              direction="row"
            >
              <Skeleton variant="text" width="220px" sx={{ fontSize: "24px" }} />
              <Skeleton variant="rounded" width="64px" height="28px" sx={{ borderRadius: "9999px" }} />
            </CustomStackFullWidth>

            <CustomBoxFullWidth>
              <CustomSlider
                items={Array.from({ length: 7 })}
                renderItem={() => <CategorySkeleton />}
                arrowVariant="none"
                slidesPerView="auto"
                breakpoints={CATEGORY_SPACE_BETWEEN}
              />
            </CustomBoxFullWidth>
          </CustomStackFullWidth>
        </HomeComponentsWrapper>
      ) : slides.length > 0 ? (
        <HomeComponentsWrapper sx={{ pl: 0 }}>
          <CustomStackFullWidth alignItems="center" spacing={1}>
            <CustomBoxFullWidth>
              <CustomSlider
                items={slides}
                getKey={(item, index) => item?.key ?? item?.id ?? index}
                renderItem={(item) =>
                  item?.key === VIEW_ALL_KEY ? (
                    <RentalViewAllSlide
                      onClick={handleSeeAllClick}
                      width={{ xs: "100px", md: "140px" }}
                      buttonBoxHeight={RENTAL_CATEGORY_IMAGE_HEIGHT}
                    />
                  ) : (
                    <RentalCategory data={item} />
                  )
                }
                arrowVariant="section"
                title={<SectionTitle>{t("Browse by Categories")}</SectionTitle>}
                speed={800}
                slidesPerView="auto"
                breakpoints={CATEGORY_SPACE_BETWEEN}
              />
            </CustomBoxFullWidth>
          </CustomStackFullWidth>
        </HomeComponentsWrapper>
      ) : null}
    </>
  );
};

export default VehicleCategories;
