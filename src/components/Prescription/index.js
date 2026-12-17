import React, { useState } from "react";
import { Typography, useTheme } from "@mui/material";
import { Box, Stack, styled } from "@mui/system";
import { t } from "i18next";
import GuestCheckoutModal from "../cards/GuestCheckoutModal";
import { getToken } from "helper-functions/getToken";
import toast from "react-hot-toast";
import { not_logged_in_message } from "utils/toasterMessages";
import PrescriptionOrderDrawer from "components/home/module-wise-components/pharmacy/PrescriptionOrderDrawer";

const AnimatedContainer = styled(Box, {
  shouldForwardProp: (prop) => prop !== "expanded",
})(({ theme, expanded }) => ({
  position: "fixed",
  [theme.breakpoints.up("md")]: {
    display: "none",
  },
  // Anchor to the centered container's right edge (maxWidth 1320px) instead of
  // a viewport percentage, so the button keeps its distance from the content
  // even when the browser is zoomed in/out. On viewports narrower than the
  // container the calc goes negative, so clamp to a small inset.
  right: "max(16px, calc((100vw - 1320px) / 2))",
  top: "80%",
  bottom: { xs: 100, md: 40 },
  cursor: "pointer",
  zIndex: 1001,
  boxShadow: "0px 10px 30px 0px rgba(238, 139, 54, 0.24)",
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: theme.palette.neutral[100],
  paddingLeft: expanded ? "20px" : "0px",
  borderRadius: expanded ? "8px 50px 50px 8px" : "50px",
  transition: "all 0.3s ease", // This enables the smooth transition
  gap: "10px",
  [theme.breakpoints.down("sm")]: {
    right: "0%",
    gap: "10px",
  },
}));
const Prescription = ({ storeId, storeSlug, expanded }) => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);

  const token = getToken();
  const [sideDrawerOpen, setSideDrawerOpen] = useState(false);
  const handleClick = () => {
    if (getToken()) {
      handleRoute();
    } else {
      toast.error(t(not_logged_in_message));
    }
  };
  const handleRoute = () => {
    setSideDrawerOpen(true);
    setOpen(false);
  };

  const iconColor = theme.palette.neutral[100];

  return (
    <>
      <AnimatedContainer expanded={expanded} onClick={handleClick} spacing={2}>
        {expanded && (
          <Typography
            fontSize={{ xs: "14px", sm: "14px" }}
            fontWeight="500"
            color={theme.palette.primary.main}
          >
            {t("Prescription Order")}
          </Typography>
        )}
        <Stack
          backgroundColor={theme.palette.primary.main}
          padding="18px"
          width={{ xs: "50px", sm: "50px", md: "65px" }}
          height={{ xs: "50px", sm: "50px", md: "65px" }}
          borderRadius="50%"
          alignItems="center"
          justifyContent="center"
          //marginRight="5px"
        >
          <i
            className="fi fi-rr-file-prescription"
            style={{
              fontSize: "22px",
              display: "flex",
              color: iconColor,
            }}
          />
        </Stack>
        {open && (
          <GuestCheckoutModal
            open={open}
            setOpen={setOpen}
            setSideDrawerOpen={setSideDrawerOpen}
            handleRoute={handleRoute}
          />
        )}
      </AnimatedContainer>
      <PrescriptionOrderDrawer
        mode="store"
        storeId={storeId}
        storeSlug={storeSlug}
        open={sideDrawerOpen}
        onClose={() => setSideDrawerOpen(false)}
      />
    </>
  );
};

export default Prescription;
