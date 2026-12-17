import {
  Box,
  Skeleton,
  Stack,
  styled,
  Typography,
  useTheme,
} from "@mui/material";
import { useGetCommonConditions } from "api-manage/hooks/react-query/common-conditions/useGetCommonConditions";
import useGetCommonConditionProducts from "api-manage/hooks/react-query/common-conditions/useGetCommonConditionProducts";
import NewProductCard from "components/cards/newCard/NewProductCard";
import ProductCardSimmer from "components/Shimmer/ProductCardSimmer";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import CustomSlider from "components/common/CustomSlider";
import { CustomBoxFullWidth } from "styled-components/CustomStyles.style";
import useScrollableTabs from "hooks/useScrollableTabs";

const ItemSliderWrapper = styled(CustomBoxFullWidth)(() => ({
  "& .slick-track": { marginLeft: 0 },
  "& .slick-slide": { paddingRight: "20px" },
}));

const CommonConditions = ({ title }) => {
  const { t } = useTranslation();
  const theme = useTheme();

  const [selected, setSelected] = useState(0);
  const [conditionId, setConditionId] = useState(null);

  const page_limit = "20";
  const offset = 1;

  const { data: conditions, isLoading: conditionsLoading } =
    useGetCommonConditions();

  const { data: conditionData, isLoading } = useGetCommonConditionProducts({
    conditionId,
    page_limit,
    offset,
  });

  const {
    mobileTabsRef,
    desktopTabsRef,
    tabAtStart,
    tabAtEnd,
    scrollTabs,
    scrollTabIntoView,
    getTabsContainerProps,
  } = useScrollableTabs(conditions?.data?.length);

  useEffect(() => {
    if (conditions?.data?.[0]?.id) {
      setConditionId((prev) => prev ?? conditions.data[0].id);
    }
  }, [conditions]);

  const handleTabClick = (id, index) => {
    setSelected(index);
    setConditionId(id);
    scrollTabIntoView(index);
  };

  const products = conditionData?.products ?? [];
  if (!isLoading && products?.length === 0) return null;

  const arrowSx = (visible) => ({
    width: 28,
    height: 28,
    borderRadius: "50%",
    backgroundColor: "background.paper",
    display: "flex",
    visibility: visible ? "visible" : "hidden",
    pointerEvents: visible ? "auto" : "none",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    boxShadow: "0px 1px 4px rgba(0,0,0,0.15)",
  });

  // Tab items JSX — shared between mobile and desktop renders
  const tabItemsJsx = conditions?.data?.map((item, index) => {
    const isActive = selected === index;
    return (
      <Box
        key={item.id}
        onClick={() => handleTabClick(item.id, index)}
        sx={{
          height: "40px",
          px: "4px",
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          flexShrink: 0,
          borderBottom: isActive
            ? `3px solid ${theme.palette.primary.main}`
            : "3px solid transparent",
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: "13px", md: "18px" },
            fontWeight: isActive ? 700 : 400,
            color: isActive ? "primary.main" : "neutral.1050",
            lineHeight: 1.1,
            letterSpacing: { xs: "-0.3px", md: "-0.54px" },
            whiteSpace: "nowrap",
            transition: "color 0.2s ease",
          }}
        >
          {item.name}
        </Typography>
      </Box>
    );
  });

  const loadingSkeletonJsx = (
    <Stack
      direction="row"
      gap="20px"
      sx={{ overflow: "hidden", height: "40px", alignItems: "center", flex: 1 }}
    >
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} width={60} height={24} />
      ))}
    </Stack>
  );

  return (
    <Stack gap="16px">
      {/* ══ MOBILE layout ════════════════════════════════════════════════════
          Switches at 1180px — matching the site-wide mobile/desktop nav
          cutoff (NewNavBar's `isSmall`), not the theme's `md` (1000px). */}

      {/* Row 1: title + both arrows (right-aligned) */}
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          display: "none",
          "@media (max-width:1180px)": { display: "flex" },
          width: "100%",
        }}
      >
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 700,
            color: "neutral.1050",
            lineHeight: 1.1,
            letterSpacing: "-1.2px",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {t(title)}
        </Typography>

        {/* Arrows sit in the title row — no space wasted in the tab strip */}
        <Stack direction="row" gap="8px" sx={{ ml: "auto", flexShrink: 0 }}>
          <Box onClick={() => scrollTabs(-1)} sx={arrowSx(!tabAtStart)}>
            <i
              className="fi fi-rs-angle-small-left"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[1050],
                transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
              }}
            />
          </Box>
          <Box onClick={() => scrollTabs(1)} sx={arrowSx(!tabAtEnd)}>
            <i
              className="fi fi-rs-angle-small-right"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[1050],
                transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
              }}
            />
          </Box>
        </Stack>
      </Stack>

      {/* Row 2: full-width scrollable tabs (no arrows) */}
      {conditionsLoading ? (
        <Box
          sx={{
            display: "none",
            "@media (max-width:1180px)": { display: "block" },
          }}
        >
          {loadingSkeletonJsx}
        </Box>
      ) : (
        <Box
          {...getTabsContainerProps(mobileTabsRef)}
          sx={{
            display: "none",
            "@media (max-width:1180px)": { display: "block" },
            overflowX: "scroll",
            scrollbarWidth: "none",
            cursor: "grab",
            userSelect: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap="20px"
            sx={{ width: "max-content" }}
          >
            {tabItemsJsx}
          </Stack>
        </Box>
      )}

      {/* ══ DESKTOP layout (>1180px) ═════════════════════════════════════════ */}

      {/* Single row: title + prev + tabs + next */}
      <Stack
        direction="row"
        alignItems="center"
        gap="24px"
        sx={{
          display: "flex",
          "@media (max-width:1180px)": { display: "none" },
          width: "100%",
          minWidth: 0,
        }}
      >
        <Typography
          sx={{
            fontSize: "24px",
            fontWeight: 700,
            color: "neutral.1050",
            lineHeight: 1.1,
            letterSpacing: "-1.2px",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {t(title)}
        </Typography>

        <Stack
          direction="row"
          alignItems="center"
          gap="8px"
          sx={{ ml: "auto", minWidth: 0, maxWidth: "65%" }}
        >
          <Box
            onClick={() => scrollTabs(-1)}
            sx={{ ...arrowSx(!tabAtStart), mt: "-4px" }}
          >
            <i
              className="fi fi-rs-angle-small-left"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[1050],
                transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
              }}
            />
          </Box>

          {conditionsLoading ? (
            loadingSkeletonJsx
          ) : (
            <Box
              {...getTabsContainerProps(desktopTabsRef)}
              sx={{
                flex: 1,
                minWidth: 0,
                overflowX: "scroll",
                scrollbarWidth: "none",
                cursor: "grab",
                userSelect: "none",
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap="20px"
                sx={{ width: "max-content" }}
              >
                {tabItemsJsx}
              </Stack>
            </Box>
          )}

          <Box
            onClick={() => scrollTabs(1)}
            sx={{ ...arrowSx(!tabAtEnd), mt: "-4px" }}
          >
            <i
              className="fi fi-rs-angle-small-right"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[1050],
                transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
              }}
            />
          </Box>
        </Stack>
      </Stack>

      {/* ── Item slider ── */}
      <ItemSliderWrapper
        sx={{ opacity: isLoading ? 0.5 : 1, transition: "opacity 0.3s ease" }}
      >
        <CustomSlider
          key={conditionId}
          items={isLoading ? Array.from({ length: 5 }) : products}
          renderItem={(item) =>
            isLoading ? (
              <ProductCardSimmer />
            ) : (
              <NewProductCard
                variant="vertical"
                item={item}
                isPharmacy
                cardWidth={{ xs: "150px", md: "180px" }}
              />
            )
          }
          arrowVariant="none"
          stretchItems={false}
          allowOverflowY={false}
          slidesPerView="auto"
          spaceBetween={16}
          breakpoints={{ 901: { spaceBetween: 20 } }}
        />
      </ItemSliderWrapper>
    </Stack>
  );
};

CommonConditions.propTypes = {};

export default CommonConditions;
