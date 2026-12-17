import React from "react";
import { Badge, IconButton, Stack, Tooltip, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import RouteLink from "components/common/RouteLink";

const NavBarIcon = ({ icon, label, user, handleClick, badgeCount, href }) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const button = (
    <IconButton
      component={href ? "span" : "button"}
      sx={{
        gap: "15px",
        color: (theme) => theme.palette.neutral[1050],
        cursor: "pointer",
      }}
      onClick={href ? undefined : () => handleClick()}
    >
      <Tooltip
        title={t(label)}
        arrow
        placement="top"
        componentsProps={{
          tooltip: {
            sx: {
              bgcolor: (theme) => theme.palette.toolTipColor,
              "& .MuiTooltip-arrow": {
                color: (theme) => theme.palette.toolTipColor,
              },
            },
          },
        }}
      >
        <Badge color="primary" badgeContent={badgeCount} showZero>
          {icon}
        </Badge>
      </Tooltip>
      {/*<Typography color={theme.palette.neutral[1000]}>{label}</Typography>*/}
    </IconButton>
  );

  return (
    <Stack
      direction="row"
      spacing={1}
      justifyContent="center"
      alignItems="center"
      id="navbar-icon"
    >
      {href ? (
        <RouteLink href={href} onClick={handleClick}>
          {button}
        </RouteLink>
      ) : (
        button
      )}
    </Stack>
  );
};

export default NavBarIcon;
