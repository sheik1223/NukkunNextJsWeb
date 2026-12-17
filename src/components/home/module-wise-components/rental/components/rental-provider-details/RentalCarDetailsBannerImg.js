import { alpha, Box, IconButton, Skeleton, Stack, Tooltip, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import DirectionsIcon from "@mui/icons-material/Directions";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { t } from "i18next";
import { toast } from "react-hot-toast";
import { useState } from "react";
import CustomSlider from "components/common/CustomSlider";
import StoreShare from "components/store-details/StoreShare";

const FloatingIconButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: alpha(theme.palette.background.paper, 0.92),
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  backdropFilter: "blur(4px)",
  boxShadow: "0px 2px 6px rgba(0,0,0,0.12)",
  "&:hover": {
    backgroundColor: theme.palette.background.paper,
  },
}));

const RentalCarDetailsBannerImg = ({
  cover_photo_url,
  bannerData,
  bannerLoading,
  isLoading,
  data,
  isWishlisted,
  onToggleWishlist,
  onDirections,
  onBack,
  onOpenSchedule,
}) => {
  const tempBanner = Array.isArray(bannerData)
    ? [...bannerData, { image_full_url: cover_photo_url }]
    : [{ image_full_url: cover_photo_url }];

  const [openShareModal, setOpenShareModal] = useState(false);

  const handleBannerClick = (link) => {
    if (link) window.open(link, "_blank");
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    toast(() => <span>{t("Your store URL has been copied")}</span>);
  };

  const showSkeleton = isLoading || (bannerLoading && !cover_photo_url);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: { xs: "160px", md: "210px" },
        borderRadius: { xs: "0 0 8px 8px", md: "16px" },
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          "& .swiper, & .swiper-wrapper, & .swiper-slide": { height: "100%" },
        }}
      >
        {showSkeleton ? (
          <Skeleton variant="rectangular" width="100%" height="100%" />
        ) : tempBanner.length <= 1 ? (
          <CustomImageContainer
            src={tempBanner[0]?.image_full_url}
            width="100%"
            height="100%"
            objectFit="cover"
          />
        ) : (
          <CustomSlider
            items={tempBanner}
            getKey={(banner, index) => banner?.id ?? index}
            renderItem={(banner) => (
              <Stack
                onClick={banner?.link ? () => handleBannerClick(banner?.link) : undefined}
                sx={{
                  cursor: banner?.link ? "pointer" : "default",
                  width: "100%",
                  height: "100%",
                }}
              >
                <CustomImageContainer src={banner?.image_full_url} width="100%" height="100%" objectFit="cover" />
              </Stack>
            )}
            arrowVariant="none"
            allowOverflowY={false}
            loop={tempBanner.length > 1}
            autoplay={tempBanner.length > 1}
            autoplayDelay={3000}
            speed={800}
            slidesPerView={1}
          />
        )}
      </Box>

      {showSkeleton ? null : (
      <Box
        sx={{
          display: { xs: "block", md: "none" },
          position: "absolute",
          top: 10,
          left: 10,
          zIndex: 2,
        }}
      >
        <FloatingIconButton onClick={onBack} aria-label={t("Back")}>
          <ChevronLeftIcon sx={{ fontSize: "20px", color: (theme) => theme.palette.neutral[1050] }} />
        </FloatingIconButton>
      </Box>
      )}

      {showSkeleton ? null : (
      <Stack
        direction="row"
        sx={{
          position: "absolute",
          top: 10,
          right: 10,
          zIndex: 2,
          flexDirection: { xs: "row-reverse", md: "row" },
          gap: { xs: 1.5, md: 0.75 },
        }}
      >
        <Tooltip title={isWishlisted ? t("Remove from wishlist") : t("Add to wishlist")} arrow>
          <FloatingIconButton onClick={onToggleWishlist}>
            {isWishlisted ? (
              <FavoriteIcon sx={{ fontSize: "16px", color: (theme) => theme.palette.error.red }} />
            ) : (
              <FavoriteBorderIcon sx={{ fontSize: "16px", color: (theme) => theme.palette.common.black }} />
            )}
          </FloatingIconButton>
        </Tooltip>
        {onDirections ? (
          <Tooltip title={t("Location")} arrow>
            <FloatingIconButton onClick={onDirections}>
              <DirectionsIcon sx={{ fontSize: "16px", color: (theme) => theme.palette.common.black }} />
            </FloatingIconButton>
          </Tooltip>
        ) : null}
        {onOpenSchedule ? (
          <Tooltip title={t("View Service Time")} arrow>
            <FloatingIconButton onClick={onOpenSchedule}>
              <ScheduleOutlinedIcon sx={{ fontSize: "16px", color: (theme) => theme.palette.common.black }} />
            </FloatingIconButton>
          </Tooltip>
        ) : null}
        <Tooltip title={t("Share")} arrow>
          <FloatingIconButton onClick={() => setOpenShareModal(true)}>
            <ShareOutlinedIcon sx={{ fontSize: "16px", color: (theme) => theme.palette.common.black }} />
          </FloatingIconButton>
        </Tooltip>
      </Stack>
      )}

      {openShareModal && (
        <StoreShare
          handleCopy={handleCopy}
          setOpenShareModal={setOpenShareModal}
          openShareModal={openShareModal}
        />
      )}

      {showSkeleton || !data?.discount ? null : (
        <Stack
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: (theme) => alpha(theme.palette.primary.main, 0.7),
            color: (theme) => theme.palette.neutral[100],
            padding: "10px",
          }}
        >
          <Typography fontSize="13px" fontWeight="600" textAlign="center">
            {`${data?.discount?.discount}% ${t("discount will be applicable when booking amount is more than")} ${getAmountWithSign(
              data?.discount?.min_purchase,
            )} ${t("max")} ${getAmountWithSign(data?.discount?.max_discount)} ${t("discount is applicable.")}`}
          </Typography>
        </Stack>
      )}
    </Box>
  );
};

export default RentalCarDetailsBannerImg;
