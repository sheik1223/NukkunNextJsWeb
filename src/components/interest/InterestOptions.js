import React, { useEffect, useState } from "react";
import { CustomStackFullWidth } from "../../styled-components/CustomStyles.style";

import { useTranslation } from "react-i18next";

import { alpha, Box, Grid, Paper, Stack, Typography } from "@mui/material";
import CustomImageContainer from "../CustomImageContainer";
import { useTheme } from "@mui/material/styles";
import LoadingButton from "@mui/lab/LoadingButton";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import Router from "next/router";
import { toast } from "react-hot-toast";
import InterestShimmer from "./InterestShimmer";
import { useGetCategories } from "api-manage/hooks/react-query/all-category/all-categorys";
import { usePostSelectedCategory } from "api-manage/hooks/react-query/all-category/usePostSelectedCategory";
import { useDispatch } from "react-redux";
import { setExistingModuleIds, setInterestId } from "redux/slices/categoryIds";
import { useGetCategoryVehicleLists } from "api-manage/hooks/react-query/useGetCategoryVehicleLists";
import { getModule } from "helper-functions/getLanguage";
import { getToken } from "helper-functions/getToken";
import { getModuleIdentifier } from "utils/moduleParamManager";

const moduleNounByType = {
  food: "food",
  grocery: "grocery",
  pharmacy: "pharmacy",
  ecommerce: "shop",
  service: "service",
};

const InterestOptions = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const theme = useTheme();
  const [selectedId, setSelectedId] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const onSuccessHandler = (response) => {
    setCategoryList(response?.data);
  };
  let searchKey = "";
  let queryKey = "";
  const {
    data: categories,
    isFetching,
    isLoading: rentalLoading,
  } = useGetCategoryVehicleLists();
  const {
    refetch,
    isLoading: categoriesLoading,
    isFetching: categoriesFetching,
  } = useGetCategories(searchKey, onSuccessHandler, queryKey);

  // Loading state of the LIST fetch (module-aware). The `isLoading` further
  // down belongs to the save mutation — using it here made the empty state
  // flash before the categories arrived.
  const isRental = getModule()?.module_type === "rental";
  const listLoading = isRental
    ? rentalLoading || isFetching
    : categoriesLoading || categoriesFetching;

  useEffect(() => {
    getModule()?.module_type !== "rental" && refetch();
  }, []);

  useEffect(() => {
    if (getModule()?.module_type === "rental") {
      setCategoryList(categories?.vehicles);
    }
  }, [categories]);
  const handleItemClick = (item) => {
    //state manipulation with select deselect
    const isItemAlreadyExist = selectedId.find((id) => id === item.id);
    if (isItemAlreadyExist) {
      const newArray = selectedId.filter((id) => id !== item.id);
      setSelectedId(newArray);
    } else {
      setSelectedId((prevState) => [...prevState, item.id]);
    }
  };
  //post handle
  const { mutate, isLoading } = usePostSelectedCategory();
  const handleSubmit = () => {
    if (!getToken()) {
      toast.error(t("Sign in to save your interests"));
      Router.replace("/home", undefined, { shallow: true });
      return;
    }
    mutate(
      { interest: selectedId },
      {
        onSuccess: (response) => {
          toast.success(response?.message);
          dispatch(setInterestId(selectedId));
          dispatch(setExistingModuleIds(categoryList[0]?.module_id));
          const selectedModule = getModule();
          Router.push(
            {
              pathname: "/home",
              query: { module: getModuleIdentifier(selectedModule) },
            },
            undefined,
            { shallow: true }
          );
        },
        onError: (error) => {
          toast.error(error?.response?.data?.message);
        },
      }
    );
  };

  return (
    <CustomStackFullWidth
      alignItems="center"
      justifyContent="center"
      sx={{
        pt: { xs: 3, sm: 4, md: 6 },
        pb: { xs: "7.5rem", sm: 4, md: 6 },
      }}
    >
      <Stack
        alignItems="center"
        spacing={1}
        sx={{ mb: { xs: 3, md: 4 }, maxWidth: "620px", textAlign: "center" }}
      >
        <Box
          sx={{
            width: "48px",
            height: "5px",
            borderRadius: "999px",
            backgroundColor: "primary.main",
          }}
        />
        <Typography
          component="h1"
          sx={{
            color: "text.primary",
            fontSize: { xs: "24px", sm: "28px", md: "32px" },
            fontWeight: 700,
            letterSpacing: "-0.6px",
            lineHeight: 1.25,
          }}
        >
          {t("Choose Your Interests")}
        </Typography>
        <Typography
          sx={{
            color: "text.secondary",
            fontSize: { xs: "14px", sm: "15px", md: "16px" },
            fontWeight: 400,
            lineHeight: 1.6,
          }}
        >
          {t("Get personalized {{module}} recommendations.", {
            module: t(moduleNounByType[getModule()?.module_type] || "product"),
          })}
        </Typography>
      </Stack>

      <Grid container spacing={{ xs: 1.25, sm: 1.5, md: 2 }}>
        {!listLoading || categoryList?.length > 0 ? (
          categoryList?.length > 0 ? (
            categoryList?.map((item) => {
              const isSelected = selectedId.includes(item.id);
              return (
                <Grid key={item.id} item xs={6} sm={3} md={2} lg={2}>
                  <Paper
                    component="button"
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleItemClick(item)}
                    sx={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      p: 0,
                      borderRadius: { xs: "10px", md: "12px" },
                      border: "1px solid",
                      borderColor: isSelected ? "primary.main" : "divider",
                      backgroundColor: isSelected
                        ? alpha(theme.palette.primary.main, 0.04)
                        : "background.paper",
                      color: "text.primary",
                      font: "inherit",
                      textAlign: "inherit",
                      cursor: "pointer",
                      overflow: "hidden",
                      boxShadow: isSelected
                        ? `0 10px 28px ${alpha(
                            theme.palette.primary.main,
                            0.16
                          )}`
                        : `0 6px 20px ${alpha(
                            theme.palette.text.primary,
                            0.06
                          )}`,
                      transition: theme.transitions.create(
                        ["box-shadow", "border-color", "background-color"],
                        { duration: theme.transitions.duration.shorter }
                      ),
                      "&:hover": {
                        borderColor: "primary.main",
                        boxShadow: `0 12px 30px ${alpha(
                          theme.palette.text.primary,
                          0.12
                        )}`,
                        "& img": {
                          transform: "scale(1.06)",
                        },
                      },
                      "&:focus-visible": {
                        outline: `3px solid ${alpha(
                          theme.palette.primary.main,
                          0.3
                        )}`,
                        outlineOffset: "2px",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        zIndex: 1,
                        top: { xs: 8, sm: 10 },
                        right: { xs: 8, sm: 10 },
                        width: { xs: 24, sm: 26 },
                        height: { xs: 24, sm: 26 },
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "999px",
                        border: "1px solid",
                        borderColor: isSelected ? "primary.main" : "divider",
                        color: isSelected
                          ? "primary.contrastText"
                          : "transparent",
                        backgroundColor: isSelected
                          ? "primary.main"
                          : "background.paper",
                        boxShadow: isSelected
                          ? `0 4px 12px ${alpha(
                              theme.palette.primary.main,
                              0.3
                            )}`
                          : `0 2px 8px ${alpha(
                              theme.palette.text.primary,
                              0.08
                            )}`,
                      }}
                    >
                      {isSelected && (
                        <CheckRoundedIcon
                          sx={{ fontSize: { xs: 16, sm: 18 } }}
                        />
                      )}
                    </Box>

                    <Box
                      sx={{
                        aspectRatio: "1.2 / 1",
                        overflow: "hidden",
                        backgroundColor: "transparent",
                        borderBottom: "1px solid",
                        borderColor: isSelected
                          ? alpha(theme.palette.primary.main, 0.18)
                          : "divider",
                        "& img": {
                          transition: theme.transitions.create("transform", {
                            duration: theme.transitions.duration.standard,
                          }),
                        },
                      }}
                    >
                      <CustomImageContainer
                        height="100%"
                        width="100%"
                        objectfit="cover"
                        src={item.image_full_url}
                        alt={item.name}
                      />
                    </Box>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: { xs: "40px", sm: "44px" },
                        px: 1,
                        backgroundColor: isSelected
                          ? alpha(theme.palette.primary.main, 0.04)
                          : "background.paper",
                      }}
                    >
                      <Typography
                        sx={{
                          width: "100%",
                          color: isSelected ? "primary.main" : "text.primary",
                          fontSize: { xs: "12px", sm: "13px", md: "14px" },
                          fontWeight: isSelected ? 700 : 600,
                          lineHeight: 1.35,
                          textAlign: "center",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.name}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              );
            })
          ) : (
            <Grid item xs={12} align="center">
              <Typography color="text.secondary">
                {t("No categories found")}
              </Typography>
            </Grid>
          )
        ) : (
          <InterestShimmer />
        )}
        <Grid item xs={12} align="center">
          <Box
            sx={{
              position: { xs: "fixed", sm: "static" },
              zIndex: { xs: 1081, sm: "auto" },
              left: { xs: 0, sm: "auto" },
              right: { xs: 0, sm: "auto" },
              bottom: { xs: 0, sm: "auto" },
              width: "100%",
              px: { xs: 2, sm: 0 },
              pt: { xs: 1, sm: 0 },
              pb: {
                xs: "max(12px, env(safe-area-inset-bottom))",
                sm: 0,
              },
              backgroundColor: { xs: "background.paper", sm: "transparent" },
              borderTop: { xs: "1px solid", sm: "none" },
              borderColor: { xs: "divider", sm: "transparent" },
              boxShadow: {
                xs: `0 -8px 24px ${alpha(theme.palette.text.primary, 0.08)}`,
                sm: "none",
              },
            }}
          >
            {selectedId.length > 0 && (
              <Typography
                sx={{
                  mb: { xs: 0.75, sm: 1 },
                  mt: { xs: 0, sm: 2 },
                  color: "text.secondary",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
              >
                {selectedId.length} {t("selected")}
              </Typography>
            )}
            <LoadingButton
              disabled={selectedId.length === 0}
              loading={isLoading}
              variant="contained"
              sx={{
                mt: selectedId.length > 0 ? 0 : { xs: 0, sm: 3 },
                width: { xs: "100%", sm: "220px" },
                minHeight: "48px",
                borderRadius: "12px",
                fontWeight: 700,
                boxShadow: `0 8px 20px ${alpha(
                  theme.palette.primary.main,
                  0.22
                )}`,
                "&:hover": {
                  boxShadow: `0 10px 24px ${alpha(
                    theme.palette.primary.main,
                    0.28
                  )}`,
                },
              }}
              onClick={() => handleSubmit()}
            >
              {t("Save")}
            </LoadingButton>
          </Box>
        </Grid>
      </Grid>
    </CustomStackFullWidth>
  );
};

InterestOptions.propTypes = {};

export default InterestOptions;
