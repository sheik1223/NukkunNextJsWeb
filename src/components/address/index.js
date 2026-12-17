import React, { useEffect, useState } from "react";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import {
  Button,
  Grid,
  NoSsr,
  styled,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import CustomEmptyResult from "../custom-empty-result";
import nodata from "./assets/Group 1597886316.svg";
import Shimmer from "./Shimmer";
import AddressCard from "./address-card";
import { useDispatch, useSelector } from "react-redux";
import { t } from "i18next";
import { useTheme } from "@emotion/react";
import { setAllSaveAddress } from "redux/slices/storedData";
import AddAddressFlow from "./add-new-address/AddAddressFlow";

export const GrayButton = styled(Button)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontSize: "12px",
  border: "1px solid",
  borderColor: theme.palette.primary.main,
  borderRadius: "5px",
}));
const Address = (props) => {
  const {
    configData,
    setAddAddress,
    addAddress,
    editAddress,
    setEditAddress,
    data,
    refetch,
    isLoading,
  } = props;
  const { AllSaveAddress } = useSelector((state) => state.storedData);
  const dispatch = useDispatch();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const { openAddressModal } = useSelector((state) => state.addressModel);

  const [edit, setEdit] = useState(null);
  useEffect(() => {
    if (AllSaveAddress?.length === 0) {
      refetch();
    }
  }, []);
  useEffect(() => {
    if (data) {
      dispatch(setAllSaveAddress(data?.addresses));
    }
  }, [data]);

  const handleClick = () => {
    setEditAddress(null);
    setAddAddress((prvState) => !prvState);
  };

  return (
    <CustomStackFullWidth
      padding={{ xs: "10px", sm: "15px", md: "20px" }}
      spacing={2}
    >
      <CustomStackFullWidth
        justifyContent="space-between"
        direction="row"
        alignItems="center"
      >
        <Typography
          fontSize={{ xs: "18px", sm: "20px", md: "24px" }}
          fontWeight="700"
          sx={{
            letterSpacing: "-1.2px",
            lineHeight: 1.1,
            color: theme.palette.neutral[1050],
          }}
        >
          {t("My Addresses")}
        </Typography>

        <Stack>
          <Button
            onClick={handleClick}
            startIcon={
              <i
                className="fi fi-rr-plus"
                style={{ fontSize: "11px", lineHeight: 1, display: "flex" }}
              />
            }
            sx={{
              height: "40px",
              px: { xs: "10px", md: "20px" },
              py: { xs: "8px", md: "12px" },
              borderRadius: "8px",
              fontSize: { xs: "12px", md: "16px" },
              fontWeight: 700,
              letterSpacing: "-0.48px",
              textTransform: "capitalize",
              whiteSpace: "nowrap",
              color: `${theme.palette.primary.contrastText} !important`,
              backgroundColor: theme.palette.primary.main,
              "&:hover": { backgroundColor: theme.palette.primary.dark },
            }}
          >
            {isSmall ? t("Add") : t("Add Address")}
          </Button>
        </Stack>
      </CustomStackFullWidth>
      <Box>
        {AllSaveAddress?.length === 0 ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              minHeight: "336px",
              borderRadius: "8px",
              backgroundColor: theme.palette.background.default,
              gap: "32px",
            }}
          >
            <Stack alignItems="center" sx={{ gap: "14px" }}>
              <img
                src="/static/no-address-data.svg"
                alt={t("No Saved Address Available")}
                width={48}
                height={47}
              />
              <Stack alignItems="center" sx={{ gap: "8px" }}>
                <Typography
                  sx={{
                    fontSize: "14px",
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                    color: theme.palette.customColor.textNeutral,
                  }}
                >
                  {t("No Saved Address Available")}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "12px",
                    lineHeight: 1.2,
                    letterSpacing: "-0.36px",
                    color: theme.palette.neutral[500],
                    textAlign: "center",
                  }}
                >
                  {t("You have not added any address yet.")}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        ) : (
          <Grid container spacing={{ xs: 2, sm: 3, md: 3 }}>
            {AllSaveAddress?.map((item, index) => {
              return (
                <Grid key={item?.id} item xs={12} sm={6}>
                  <AddressCard
                    key={item?.id}
                    item={item}
                    refetch={refetch}
                    configData={configData}
                    dispatch={dispatch}
                    openAddressModal={openAddressModal}
                    setEditAddress={setEditAddress}
                    edit={edit}
                    setAddAddress={setAddAddress}
                  />
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {addAddress && (
        <AddAddressFlow
          open={addAddress}
          onClose={() => {
            setAddAddress(false);
            setEditAddress(null);
          }}
          editAddress={editAddress}
          configData={configData}
          refetch={refetch}
        />
      )}
    </CustomStackFullWidth>
  );
};

Address.propTypes = {};

export default Address;
