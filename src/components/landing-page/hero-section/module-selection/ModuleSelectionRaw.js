import { Skeleton, Typography, alpha, styled } from "@mui/material";
import { Box, Stack } from "@mui/system";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { getToken } from "helper-functions/getToken";
import { isInterestSelectionModule } from "helper-functions/moduleTypes";
import { setSelectedModule } from "redux/slices/utils";
import {
  getModuleIdentifier,
  saveModuleParam,
} from "../../../../utils/moduleParamManager";
import {
  CustomBoxFullWidth,
  CustomStackFullWidth,
  SliderCustom,
} from "styled-components/CustomStyles.style";
import { IsSmallScreen } from "utils/CommonValues";

import useGetModule from "api-manage/hooks/react-query/useGetModule";
import { setModules } from "redux/slices/configData";
import NextImage from "components/NextImage";
import EastIcon from "@mui/icons-material/East";

const CardWrapper = styled(Stack)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  color: "inherit",
  padding: "14px",
  border: `1px solid ${alpha(theme.palette.neutral[400], 0.2)}`,
  borderRadius: "10px",
  cursor: "pointer",
  transition: "all ease 0.5s",
  position: "relative",
  zIndex: "99",
  justifyContent: "space-between",
  boxShadow: "0px 8px 15px 0px #1C1E2008, 0px 0px 2px 0px #1C1E2014",
  // Mobile: 2 cards per row
  [theme.breakpoints.down("sm")]: {
    width: "calc(50% - 7.5px)",
    flex: "0 0 calc(50% - 7.5px)",
    minWidth: "unset",
  },
  // Desktop: fixed width
  [theme.breakpoints.up("sm")]: {
    minWidth: "170px",
    flex: "none",
  },
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.whiteContainer.main,
    ".text": {
      color: theme.palette.whiteContainer.main,
    },
    ".arrow": {
      color: theme.palette.whiteContainer.main,
    },
  },
}));

const LeftSection = styled(Stack)(({ theme }) => ({
  alignItems: "flex-start",
  gap: "8px",
}));

const ImageWrapper = styled(Box)(({ theme }) => ({
  width: "50px",
  height: "50px",
  position: "relative",
  borderRadius: "8px",
  boxShadow: "0px 2px 5px 0px #00000014",
  overflow: "hidden",
}));

const ArrowWrapper = styled(Box)(({ theme }) => ({
  position: "absolute",
  top: "12px",
  right: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: theme.palette.primary.main,
  transition: "color 0.3s ease",
}));
const CardSkeleton = () => (
  <CardWrapper sx={{ cursor: "default" }}>
    <LeftSection>
      <ImageWrapper>
        <Skeleton variant="rectangular" width={50} height={50} />
      </ImageWrapper>
      <Stack spacing={0.5}>
        <Skeleton variant="text" width={90} height={22} />
        <Skeleton variant="text" width={70} height={16} />
      </Stack>
    </LeftSection>
  </CardWrapper>
);

const Card = ({ item, handleClick }) => {
  const { t } = useTranslation();

  return (
    <CardWrapper onClick={() => handleClick(item)}>
      <LeftSection>
        <ImageWrapper>
          <NextImage
            src={item?.icon_full_url}
            alt={item?.module_name}
            height={50}
            width={50}
            objectFit="contain"
            borderRadius="8px"
            priority
          />
        </ImageWrapper>

        <Stack spacing={0.5}>
          <Typography
            sx={{
              cursor: "pointer",
              fontWeight: 500,
              fontSize: { xs: "13px", md: "18px" },
            }}
          >
            {item?.module_name}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            className="text"
            sx={{
              fontSize: "12px",
              minHeight: "16px", // Reserve space even when empty
              visibility: item?.module_type === "parcel" ? "hidden" : "visible",
            }}
          >
            {item?.module_type !== "parcel" &&
              item?.module_type !== "ride-share" &&
              item?.stores_count > 0 && (
                <>
                  {t("Over")}{" "}
                  {item?.module_type === "ecommerce" ? (
                    <>
                      {item?.stores_count > 2
                        ? item?.stores_count - 1
                        : item?.stores_count}
                      {item?.stores_count > 2 && "+"} {t("Items")}
                    </>
                  ) : (
                    <>
                      {item?.stores_count > 2
                        ? item?.stores_count - 1
                        : item?.stores_count}
                      {item?.stores_count > 2 && "+"}{" "}
                      {item?.module_type === "food"
                        ? t("Restaurants")
                        : item?.module_type === "rental"
                        ? t("Providers")
                        : t("Stores")}
                    </>
                  )}
                </>
              )}
          </Typography>
        </Stack>
      </LeftSection>

      <ArrowWrapper className="arrow">
        <EastIcon
          sx={{
            fontSize: "20px",
            color: "primary",
            transform: (theme) =>
              theme.direction === "rtl" ? "scaleX(-1)" : "none",
          }}
        />
      </ArrowWrapper>
    </CardWrapper>
  );
};

const ModuleSelectionRaw = (props) => {
  const { isSmall } = props;
  const dispatch = useDispatch();
  const { modules } = useSelector((state) => state.configData);
  const { existingModuleId } = useSelector((state) => state.categoryIds);
  const [isSelected, setIsSelected] = useState(getCurrentModuleType());
  const { data, refetch, isFetching } = useGetModule();
  useEffect(() => {
    refetch();
  }, []);
  useEffect(() => {
    if (data) {
      dispatch(setModules(data));
    }
  }, [data]);

  const router = useRouter();

  const handleClick = (item) => {
    setIsSelected(item?.module_type);
    dispatch(setSelectedModule(item));
    localStorage.setItem("module", JSON.stringify(item));

    // Get module identifier (slug if available, otherwise id)
    const moduleIdentifier = getModuleIdentifier(item);

    // Save module to localStorage and cookie
    saveModuleParam(item?.id, item?.slug);

    const isModuleExist = existingModuleId?.includes(item?.id);
    if (
      getToken() &&
      !isModuleExist &&
      isInterestSelectionModule(item?.module_type)
    ) {
      router.push({
        pathname: "/interest",
        query: { module: moduleIdentifier },
      });
      return;
    }

    router.replace(
      { pathname: "/home", query: { module: moduleIdentifier } },
      undefined,
      { shallow: true },
    );
  };

  return (
    <>
      <CustomStackFullWidth
        justifyContent={{
          xs: "flex-start", // Left align on mobile for 2-column layout
          sm: "center", // Center on larger screens
        }}
        flexDirection="row"
        alignItems="center"
        flexWrap="wrap"
        gap="15px"
        mt="10px"
      >
        {isFetching && !modules?.length
          ? Array.from({ length: 8 }).map((_, index) => (
              <CardSkeleton key={index} />
            ))
          : modules?.length > 0 &&
            modules.map((item, index) => {
              return (
                <Card
                  key={index}
                  item={item}
                  isSelected={isSelected}
                  handleClick={handleClick}
                />
              );
            })}
      </CustomStackFullWidth>
    </>
  );
};

ModuleSelectionRaw.propTypes = {};

export default ModuleSelectionRaw;
