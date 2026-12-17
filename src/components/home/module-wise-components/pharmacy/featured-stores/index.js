import { Skeleton, Typography, useTheme } from "@mui/material";
import NewStoreCard from "components/cards/newCard/NewStoreCard";
import CustomSlider from "components/common/CustomSlider";
import NewStoreCardSkeleton from "components/Shimmer/NewStoreCardSkeleton";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { useTranslation } from "react-i18next";
import {
  CustomStackFullWidth,
  SliderCustom,
} from "styled-components/CustomStyles.style";
import useGetStoresByFiltering from "../../../../../api-manage/hooks/react-query/store/useGetStoresByFiltering";
import useGetTopRatedStores from "../../../../../api-manage/hooks/react-query/store/useGetTopRatedStores";
import { HomeComponentsWrapper } from "../../../HomePageComponents";

const FeaturedStores = (props) => {
  const { title, slide, isPharmacy = false } = props;
  const { t } = useTranslation();
  const theme = useTheme();

  const isServiceModule = getCurrentModuleType() === "service";

  const filterParams = {
    type: "all",
    limit: 20,
    enabled: !isServiceModule,
    ...(isPharmacy && { filteredData: "all", featured: 1 }),
  };
  const topRatedParams = {
    type: "all",
    limit: 20,
    enabled: isServiceModule,
  };

  const { data: filterData, isLoading: filterLoading } = useGetStoresByFiltering(filterParams);
  const { data: topRatedData, isLoading: topRatedLoading } = useGetTopRatedStores({pageParams: topRatedParams, enabled: isServiceModule});

  const data = isServiceModule ? topRatedData : filterData;
  const isLoading = isServiceModule ? topRatedLoading : filterLoading;

  const stores = data?.pages?.[0]?.stores ?? [];
  let featuredStores;
  if (isServiceModule) {
    featuredStores = data?.pages?.[0]?.providers ?? stores;
  } else if (isPharmacy) {
    featuredStores = stores;
  } else {
    featuredStores = stores.filter((item) => item?.featured === 1);
  }

  // react-slick breakpoint:X meant "apply for width <= X" (descending); these
  // Swiper breakpoints mean "apply for width >= X" (ascending) - shifted by +1.
  const featuredStoresBreakpoints = {
    421: { slidesPerView: 1.7 },
    480: { slidesPerView: 2 },
    481: { slidesPerView: 2.5 },
    701: { slidesPerView: 3 },
    901: { slidesPerView: 3, spaceBetween: 20 },
    1025: { slidesPerView: 3.5, spaceBetween: 20 },
    1251: { slidesPerView: slide ?? 4, spaceBetween: 20 },
  };

  const hasStores = data?.pages?.length > 0 && featuredStores.length > 0;

  const slider = (
    <CustomSlider
      items={featuredStores}
      getKey={(item, index) => item?.id ?? index}
      renderItem={(item) => (
        <NewStoreCard
          variant="normal"
          item={item}
          imageUrl={item?.cover_photo_full_url}
        />
      )}
      arrowVariant={isPharmacy ? "section" : "inline"}
      title={
        isPharmacy ? (
          <Typography
            component="h2"
            sx={{
              fontSize: { xs: "18px", md: "24px" },
              fontWeight: 700,
              color: "neutral.1050",
              lineHeight: 1.1,
              letterSpacing: "-1.2px",
            }}
          >
            {t(title)}
          </Typography>
        ) : undefined
      }
      slidesPerView={1.3}
      spaceBetween={16}
      breakpoints={featuredStoresBreakpoints}
    />
  );

  return (
    <HomeComponentsWrapper>
      {isLoading ? (
        <CustomStackFullWidth spacing={1}>
          {!isPharmacy && <Skeleton width="200px" />}
          <CustomSlider
            items={Array.from({ length: 6 })}
            renderItem={() => <NewStoreCardSkeleton />}
            arrowVariant={isPharmacy ? "section" : "none"}
            title={isPharmacy ? <Skeleton width={200} height={32} /> : undefined}
            slidesPerView={1.3}
            spaceBetween={16}
            breakpoints={featuredStoresBreakpoints}
          />
        </CustomStackFullWidth>
      ) : (
        <>
          {hasStores && isPharmacy && slider}
          {hasStores && !isPharmacy && (
            <CustomStackFullWidth
              alignItems="flex-start"
              justifyContent="flex-start"
              spacing={1.25}
            >
              <Typography
                component="h2"
                sx={{
                  fontWeight: 700,
                  fontSize: isServiceModule ? { xs: "18px", md: "24px" } : { xs: "16px", md: "18px" },
                  color: theme.palette.text.primary,
                }}
              >
                {t(title)}
              </Typography>
              <SliderCustom
                nopadding="true"
                sx={{
                  width: "100%",
                  "& .slick-track": { marginLeft: 0, marginRight: "auto" },
                  "& .slick-slide": { paddingRight: "16px" },
                  "& .slick-slide:last-child": { paddingRight: 0 },
                  "& .slick-slide > div": { width: "100%" },
                  "& .slick-slide > div > *": { width: "100% !important" },
                }}
              >
                {slider}
              </SliderCustom>
            </CustomStackFullWidth>
          )}
        </>
      )}
    </HomeComponentsWrapper>
  );
};

FeaturedStores.propTypes = {};

export default FeaturedStores;