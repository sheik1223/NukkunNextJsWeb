import { useTheme } from "@emotion/react";
import { Typography, useMediaQuery } from "@mui/material";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import { RouteLinksData } from "../demoLinks";
import { setAllData } from "redux/slices/storeRegistrationData";
import { setOpenSignInModal } from "redux/slices/utils";
import { useDispatch, useSelector } from "react-redux";
import RouteLink from "components/common/RouteLink";

const RouteLinks = (props) => {
  const dispatch = useDispatch();
  const { selectedModule } = useSelector((state) => state.utilsData);

  const { token, configData, centered } = props;
  const { t } = useTranslation();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [zoneId, setZoneId] = useState(null);

  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
    setZoneId(localStorage.getItem("zoneid"));
  }, []);

  const getItemHref = (item) => {
    if (item?.value === "loyalty_points" || item?.value === "my_wallet") {
      return token ? item.link : undefined;
    }
    if (item?.value === "campaigns") {
      return zoneId ? item.link : undefined;
    }
    if (item?.value === "restaurant_owner") {
      return { pathname: item.link, query: { active: "active" } };
    }
    return item.link;
  };

  const handleItemClick = (item) => {
    if (item?.value === "loyalty_points" || item?.value === "my_wallet") {
      if (!token) {
        toast.error(t("You must be login to access this page."));
        dispatch(setOpenSignInModal(true));
      }
    } else if (item?.value === "campaigns") {
      if (!zoneId) {
        toast.error(t("You must pick a zone to access this page."));
      }
    } else if (item?.value === "restaurant_owner") {
      dispatch(setAllData(null));
    }
  };

  const theme = useTheme();
  const isXsmall = useMediaQuery(theme.breakpoints.down("sm"));

  const linkSx = {
    fontSize: "14px",
    fontWeight: 400,
    color: "neutral.1050",
    letterSpacing: "-0.42px",
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    py: "6px",
    cursor: "pointer",
    textAlign: centered ? "center" : "left",
    "&:hover": { color: theme.palette.primary.main },
  };

  return (
    <CustomStackFullWidth gap="0px" alignItems={centered ? "center" : "flex-start"}>
      {RouteLinksData.map((item, index) => {
        if (
          (!configData?.toggle_store_registration && item?.value === "restaurant_owner") ||
          (!configData?.toggle_dm_registration && item?.value === "delivery_man")
        ) {
          return null;
        }
        return (
          <RouteLink
            key={index}
            href={getItemHref(item)}
            onClick={() => handleItemClick(item)}
          >
            <Typography component="span" sx={linkSx}>
              {t(item.name)}
            </Typography>
          </RouteLink>
        );
      })}
      <RouteLink href="/about-us">
        <Typography component="span" sx={linkSx}>
          {t("About Us")}
        </Typography>
      </RouteLink>
      {!isLoggedIn && (
        <RouteLink href="/track-order">
          <Typography component="span" sx={linkSx}>
            {selectedModule?.module_type === "rental" ? t("Track Trip") : t("Track Order")}
          </Typography>
        </RouteLink>
      )}
    </CustomStackFullWidth>
  );
};

RouteLinks.propTypes = {};

export default RouteLinks;
