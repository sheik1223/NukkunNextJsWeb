import React from "react";
import PropTypes from "prop-types";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Stack } from "@mui/material";
import CustomImageContainer from "../../CustomImageContainer";
import CustomModal from "../../modal";

const PrescriptionImageModal = ({ open, image, onClose }) => (
  <CustomModal openModal={open} handleClose={onClose}>
    <Stack
      alignItems="center"
      sx={{
        position: "relative",
        p: 2,
        pt: 6,
        width: { md: "600px" },
        maxWidth: "100%",
      }}
    >
      <Box
        component="button"
        aria-label="close"
        onClick={onClose}
        sx={{
          position: "absolute",
          top: 8,
          insetInlineEnd: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "2rem",
          height: "2rem",
          p: 0,
          border: "none",
          borderRadius: "50%",
          cursor: "pointer",
          backgroundColor: "neutral.200",
          color: "text.primary",
        }}
      >
        <CloseIcon sx={{ fontSize: "16px" }} />
      </Box>
      <CustomImageContainer
        src={image}
        alt="prescription"
        width="100%"
        maxWidth="600px"
        objectfit="contain"
        sx={{ "& img": { height: "auto", maxHeight: "75vh" } }}
      />
    </Stack>
  </CustomModal>
);

PrescriptionImageModal.propTypes = {
  open: PropTypes.bool.isRequired,
  image: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default PrescriptionImageModal;
