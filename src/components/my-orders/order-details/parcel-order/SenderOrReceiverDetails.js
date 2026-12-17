import React from "react";
import { Typography } from "@mui/material";
import { t } from "i18next";
import { Stack } from "@mui/system";
import CustomImageContainer from "../../../CustomImageContainer";
import nodata from "../../assets/nodata.png";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PhoneIcon from "@mui/icons-material/Phone";
import { formatPhoneNumber } from "utils/CustomFunctions";

const detailTextSx = {
  fontSize: "14px",
  fontWeight: 400,
  lineHeight: 1.2,
  letterSpacing: "-0.42px",
  color: (theme) => theme.palette.customColor.textSecondary,
};

const detailIconSx = {
  fontSize: "16px",
  color: (theme) => theme.palette.customColor.textSecondary,
};

const SenderOrReceiverDetails = (props) => {
  const { address, phone, title, image, name, fullWidth } = props;
  return (
    <Stack
      spacing={1.5}
      sx={{
        flex: 1,
        minWidth: 0,
        maxWidth: fullWidth ? "100%" : { xs: "100%", md: "300px" },
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {t(title)}
      </Typography>
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <CustomImageContainer
          width="56px"
          height="56px"
          smHeight="56px"
          borderRadius="50%"
          src={image.src}
          objectfit="cover"
        />
        <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.42px",
              textTransform: "capitalize",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {name}
          </Typography>
          <Stack direction="row" alignItems="center" gap="4px">
            <LocationOnIcon sx={detailIconSx} />
            <Typography
              sx={{
                ...detailTextSx,
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "-webkit-box",
                WebkitLineClamp: "1",
                WebkitBoxOrient: "vertical",
              }}
            >
              {address}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" gap="4px">
            <PhoneIcon sx={detailIconSx} />
            <Typography sx={detailTextSx}>{formatPhoneNumber(phone)}</Typography>
          </Stack>
          <Typography sx={detailTextSx}>
            {props.road ? `Floor: ${props.road}, ` : ""}
            {props.house ? `House: ${props.house}, ` : ""}
            {props.floor ? `Floor: ${props.floor}, ` : ""}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
};

export default SenderOrReceiverDetails;
