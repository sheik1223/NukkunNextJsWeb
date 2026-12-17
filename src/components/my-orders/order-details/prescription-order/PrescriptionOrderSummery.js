import React, { useState } from "react";
import { CustomStackFullWidth } from "../../../../styled-components/CustomStyles.style";
import { Typography } from "@mui/material";
import { Stack } from "@mui/system";
import { t } from "i18next";
import CustomImageContainer from "../../../CustomImageContainer";
import { useSelector } from "react-redux";
import { getAmountWithSign } from "../../../../helper-functions/CardHelpers";
import PrescriptionAttachmentViewDrawer from "components/home/module-wise-components/pharmacy/PrescriptionAttachmentViewDrawer";

const PrescriptionOrderSummery = ({ data, trackOrderData }) => {
  const { configData } = useSelector((state) => state.configData);
  const [openModal, setModalOpen] = useState(false);

  const handleImageOnClick = () => {
    setModalOpen(true);
  };
  const handleModalClose = () => {
    setModalOpen(false);
  };
  return (
    <>
      <Stack
        direction="row"
        gap="20px"
        flexWrap="wrap"
        paddingLeft={{ xs: "0px", sm: "20px", md: "28px" }}
        paddingBottom={{ xs: "16px", md: "20px" }}
      >
        {data?.order_attachment_full_url?.map((attachment, index) => {
          return (
            <Stack
              key={index}
              onClick={handleImageOnClick}
              sx={{ cursor: "pointer" }}
            >
              <CustomImageContainer
                src={attachment}
                width="100px"
                height="100px"
                alt="prescription"
                borderRadius="2px"
                smWidth="60px"
                smHeight="60px"
              />
            </Stack>
          );
        })}
      </Stack>
      <PrescriptionAttachmentViewDrawer
        open={openModal}
        onClose={handleModalClose}
        images={data?.order_attachment_full_url}
      />
    </>
  );
};

export default PrescriptionOrderSummery;
