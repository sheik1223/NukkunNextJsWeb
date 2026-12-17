import React, { useState } from "react";
import { Box, IconButton, Menu, MenuItem, Stack, Typography, useTheme } from "@mui/material";
import { useTranslation } from "react-i18next";
import DeleteAddress from "../DeleteAddress";

const ADDRESS_TYPE_ICON = {
  home: "fi-rr-home",
  office: "fi-rs-building",
  other: "fi-rr-marker",
};

const AddressCard = (props) => {
  const { item, refetch, setEditAddress, setAddAddress } = props;
  const { address_type, address, contact_person_name, id } = item;
  const { t } = useTranslation();
  const theme = useTheme();
  const [openDelete, setOpenDelete] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleEditClick = () => {
    setMenuAnchor(null);
    setEditAddress(item);
    setAddAddress((prevState) => !prevState);
  };

  const handleDeleteClick = () => {
    setMenuAnchor(null);
    setOpenDelete(true);
  };

  return (
    <Stack
      direction="row"
      alignItems="center"
      gap="12px"
      sx={{
        width: "100%",
        backgroundColor: theme.palette.background.default,
        borderRadius: "12px",
        p: "16px",
      }}
    >
      <Box
        sx={{
          width: "44px",
          height: "44px",
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <i
          className={`fi ${ADDRESS_TYPE_ICON[address_type] || "fi-rr-marker"}`}
          style={{
            fontSize: "16px",
            display: "flex",
            lineHeight: 1,
            color: theme.palette.primary.main,
          }}
        />
      </Box>

      <Stack flex={1} minWidth={0} gap="8px">
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: "-0.42px",
            textTransform: "capitalize",
            color: theme.palette.customColor.textNeutral,
          }}
        >
          {t(address_type)}
        </Typography>
        <Typography
          sx={{
            fontSize: "14px",
            lineHeight: 1.2,
            letterSpacing: "-0.42px",
            color: theme.palette.neutral[500],
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {address}
        </Typography>
      </Stack>

      <IconButton
        onClick={(e) => setMenuAnchor(e.currentTarget)}
        sx={{
          width: "32px",
          height: "32px",
          p: 0,
          borderRadius: "8px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <i
          className="fi fi-br-menu-dots-vertical"
          style={{
            fontSize: "18px",
            display: "flex",
            lineHeight: 1,
            color: theme.palette.neutral[500],
          }}
        />
      </IconButton>

      <Menu
        anchorEl={menuAnchor}
        open={!!menuAnchor}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={handleEditClick} sx={{ gap: "8px", fontSize: "14px" }}>
          <i className="fi fi-rr-pencil" style={{ fontSize: "16px", display: "flex", lineHeight: 1 }} />
          {t("Edit")}
        </MenuItem>
        <MenuItem
          onClick={handleDeleteClick}
          sx={{ gap: "8px", fontSize: "14px", color: theme.palette.error.main }}
        >
          <i
            className="fi fi-rr-trash"
            style={{ fontSize: "16px", display: "flex", lineHeight: 1, color: theme.palette.error.main }}
          />
          {t("Delete")}
        </MenuItem>
      </Menu>

      {openDelete && (
        <DeleteAddress
          open={openDelete}
          handleClose={() => setOpenDelete(false)}
          addressId={id}
          refetch={refetch}
        />
      )}
    </Stack>
  );
};

AddressCard.propTypes = {};

export default AddressCard;
