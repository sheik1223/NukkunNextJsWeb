import { Box, Skeleton, Stack, Typography } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { t } from "i18next";
import { useState } from "react";
import CustomImageContainer from "components/CustomImageContainer";
import CustomModal from "components/modal";
import ClosedNowScheduleWise from "components/closed-now/ClosedNowScheduleWise";
import VerifiedStoreBadge from "components/cards/VerifiedStoreBadge";
import CloseIcon from "components/icons/CloseIcon";
import { IconButton } from "@mui/material";
import RentalCarReviewModal from "../global/RentalReviewModal";

const Chip = ({ onClick, children }) => (
  <Stack
    onClick={onClick}
    sx={{
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "background.secondary",
      borderRadius: "10px",
      p: 1.1,
      cursor: onClick ? "pointer" : "default",
    }}
  >
    {children}
  </Stack>
);

const ChipValue = ({ children, icon }) => (
  <Stack direction="row" alignItems="center" spacing={0.5}>
    {icon}
    <Typography
      sx={{
        fontSize: { xs: "14px", md: "18px" },
        fontWeight: 400,
        color: "neutral.1050",
        lineHeight: 1.15,
        textAlign: "center",
      }}
    >
      {children}
    </Typography>
  </Stack>
);

const ChipLabel = ({ children }) => (
  <Typography
    sx={{
      fontSize: { xs: "10px", md: "11.5px" },
      color: "neutral.500",
      textAlign: "center",
    }}
  >
    {children}
  </Typography>
);

const RentalCarVehicleRating = ({
  data,
  configData,
  isLoading,
  hasOtherVendorStores,
  onOpenVendorDrawer,
  nameSentinelRef,
}) => {
  const [openReview, setOpenReview] = useState(false);
  const {
    logo_full_url,
    address,
    name,
    avg_rating,
    rating_count,
    total_vehicle_count,
    delivery_time,
  } = data || {};

  if (isLoading) {
    return (
      <Stack sx={{ height: "100%" }} justifyContent="center" spacing={2.5}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Skeleton variant="rounded" width={68} height={68} sx={{ borderRadius: "12px" }} />
          <Stack spacing={0.75} sx={{ flex: 1 }}>
            <Skeleton variant="text" width="60%" height={28} />
            <Skeleton variant="text" width="40%" height={18} />
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Skeleton variant="rounded" sx={{ flex: 1, height: 56, borderRadius: "10px" }} />
          <Skeleton variant="rounded" sx={{ flex: 1, height: 56, borderRadius: "10px" }} />
          <Skeleton variant="rounded" sx={{ flex: 1, height: 56, borderRadius: "10px" }} />
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack sx={{ height: "100%" }} justifyContent="center" spacing={2.5}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box
          sx={{
            position: "relative",
            width: "68px",
            height: "68px",
            borderRadius: "12px",
            overflow: "hidden",
            flexShrink: 0,
            backgroundColor: (theme) => `${theme.palette.primary.main}14`,
          }}
        >
          <CustomImageContainer
            src={logo_full_url}
            width="100%"
            height="100%"
            objectFit="cover"
            borderRadius="12px"
          />
          {data?.active !== undefined && (
            <ClosedNowScheduleWise
              active={data?.active}
              schedules={data?.schedules}
              open={data?.open}
              borderRadius="12px"
            />
          )}
        </Box>

        <Stack flex={1} spacing={0.5} sx={{ minWidth: 0 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0 }}>
            <Typography
              ref={nameSentinelRef}
              sx={{
                fontSize: { xs: "18px", sm: "22px" },
                fontWeight: 700,
                color: "neutral.1050",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {name}
            </Typography>
            <VerifiedStoreBadge verified={data?.verified_seller} fontSize="20px" />
          </Stack>

          {address ? (
            <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minWidth: 0 }}>
              <LocationOnOutlinedIcon sx={{ fontSize: "16px", color: "neutral.500", flexShrink: 0 }} />
              <Typography
                sx={{
                  fontSize: "13px",
                  color: "neutral.600",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {address}
              </Typography>
            </Stack>
          ) : null}

          {hasOtherVendorStores ? (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.25}
              onClick={onOpenVendorDrawer}
              sx={{
                cursor: "pointer",
                alignSelf: "flex-start",
                color: "info.blue",
                "&:hover": { textDecoration: "underline" },
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "inherit",
                  lineHeight: 1.2,
                }}
              >
                {t("More from same Provider")}
              </Typography>
              <ChevronRightIcon
                sx={{
                  fontSize: "18px",
                  transform: (theme) =>
                    theme.direction === "rtl" ? "scaleX(-1)" : "none",
                }}
              />
            </Stack>
          ) : null}
        </Stack>
      </Stack>

      <Stack direction="row" alignItems="stretch" justifyContent="flex-end" spacing={1}>
        {Number(avg_rating) > 0 || rating_count > 0 ? (
          <Chip onClick={() => setOpenReview(true)}>
            <ChipValue icon={<StarIcon sx={{ fontSize: { xs: "14px", md: "16px" }, color: "#F5A623" }} />}>
              {Number(avg_rating || 0).toFixed(1)}
            </ChipValue>
            <ChipLabel>{rating_count} {t("Reviews")}</ChipLabel>
          </Chip>
        ) : null}

        {delivery_time ? (
          <Chip>
            <ChipValue>{delivery_time}</ChipValue>
            <ChipLabel>{t("Approx. Pickup Time")}</ChipLabel>
          </Chip>
        ) : null}

        <Chip>
          <ChipValue>{total_vehicle_count ?? 0}</ChipValue>
          <ChipLabel>{t("Vehicles")}</ChipLabel>
        </Chip>
      </Stack>

      <CustomModal openModal={openReview} handleClose={() => setOpenReview(false)}>
        <IconButton onClick={() => setOpenReview(false)} sx={{ position: "absolute", top: 0, right: 0 }}>
          <CloseIcon sx={{ fontSize: "16px" }} />
        </IconButton>
        <RentalCarReviewModal
          product_avg_rating={avg_rating}
          reviews_comments_count={data?.reviews_comments_count}
          rating_count={rating_count}
          id={data?.id}
          restaurantDetails={data}
          configData={configData}
        />
      </CustomModal>
    </Stack>
  );
};

export default RentalCarVehicleRating;
