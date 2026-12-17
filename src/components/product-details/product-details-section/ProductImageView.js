import {
  IconButton,
  NoSsr,
  Typography,
  alpha,
  styled,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box, Stack } from "@mui/system";
import CustomSlider from "components/common/CustomSlider";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { getLanguage } from "helper-functions/getLanguage";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import CustomImageContainer from "../../CustomImageContainer";
import CustomModal from "../../modal";
import ImageMagnifier from "./ImageMagnifier";
import VideoPlayer from "./VideoPlayer";

const ChildrenImageWrapper = styled(Box)(({ theme, index, image_index }) => {
  const active = index === image_index;
  return {
    cursor: "pointer",
    boxSizing: "border-box",
    flexShrink: 0,
    width: "60px",
    height: "60px",
    borderRadius: "12px",
    border: active
      ? `2px solid ${theme.palette.customColor.textNeutral}`
      : `1px solid ${theme.palette.customColor.tagBg}`,
    position: "relative",
    overflow: "hidden",
    backgroundColor: theme.palette.background.paper,
    transition: "border-color 0.15s ease",
    "&:hover": {
      borderColor: active
        ? theme.palette.customColor.textNeutral
        : theme.palette.primary.main,
    },
  };
});

const FILL_VIDEO_SX = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100% !important",
  objectFit: "cover",
  pointerEvents: "none",
};

const THUMB_ARROW_SIZE = 28;
const THUMB_ARROW_INSET = 2;
const THUMB_ARROW_GAP = 12;
const THUMB_NEXT_RAMP = 40;
const THUMB_PREV_RAMP = 24;

const ThumbArrow = ({ side, icon, ramp, onClick }) => {
  const theme = useTheme();
  const paper = theme.palette.background.paper;
  const shadowColor = theme.palette.text.primary;
  return (
    <>
      <Box
        sx={{
          position: "absolute",
          top: 0,
          bottom: 0,
          [side]: 0,
          width: ramp + THUMB_ARROW_SIZE + THUMB_ARROW_GAP,
          zIndex: 1,
          pointerEvents: "none",
          background: `linear-gradient(to ${side}, ${alpha(
            paper,
            0.05,
          )} 0, ${paper} ${ramp * 0.9}px)`,
        }}
      />
      <IconButton
        onClick={onClick}
        sx={{
          position: "absolute",
          [side]: THUMB_ARROW_INSET,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 2,
          width: THUMB_ARROW_SIZE,
          height: THUMB_ARROW_SIZE,
          p: "4px",
          borderRadius: "50%",
          backgroundColor: paper,
          boxShadow: `0 2px 8px ${alpha(shadowColor, 0.1)}`,
          "&:hover": { backgroundColor: paper },
        }}
      >
        <i
          className={`fi fi-rr-${icon}`}
          style={{
            fontSize: "20px",
            display: "flex",
            lineHeight: 1,
            color: theme.palette.neutral[1050],
          }}
        />
      </IconButton>
    </>
  );
};

const VIDEO_SENTINEL = "__VIDEO__";

// Append YouTube/Vimeo autoplay-loop params for the inline embed preview.
// Handles watch URLs, youtu.be short links, and existing /embed/ URLs.
const buildEmbedAutoplayUrl = (url) => {
  if (!url) return url;
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:embed\/|watch\?v=|v\/|shorts\/)|youtu\.be\/)([\w-]{11})/
  );
  let baseUrl = url;
  let videoId = null;
  if (ytMatch) {
    videoId = ytMatch[1];
    baseUrl = `https://www.youtube.com/embed/${videoId}`;
  } else {
    const embedMatch = url.match(/\/embed\/([^?/&]+)/);
    videoId = embedMatch?.[1];
  }
  const params = [
    "autoplay=1",
    "mute=1",
    "loop=1",
    "controls=0",
    "modestbranding=1",
    "playsinline=1",
    "rel=0",
    videoId ? `playlist=${videoId}` : "",
  ]
    .filter(Boolean)
    .join("&");
  const sep = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${sep}${params}`;
};

const ProductImageView = ({
  productImage,
  productThumbImage,
  imageBaseUrl,
  configData,
  addToWishlistHandler,
  removeFromWishlistHandler,
  isWishlisted,
  productDetailsData,
  videoMeta,
  containerRadius = "12px",
  onClose,
  showOutOfStockBadge = false,
  thumbsInset = 0,
}) => {
  const hasVideo = !!videoMeta;
  const [preViewImage, setPreViewImage] = useState(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [isVideoSelected, setIsVideoSelected] = useState(hasVideo);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const inlineVideoRef = useRef(null);
  const [isInlineVideoPlaying, setIsInlineVideoPlaying] = useState(true);
  const [modalStartTime, setModalStartTime] = useState(0);
  const modalTimeRef = useRef(0);
  const modalPlayingRef = useRef(true);

  const toggleInlineVideo = (e) => {
    e.stopPropagation();
    const video = inlineVideoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsInlineVideoPlaying(true);
    } else {
      video.pause();
      setIsInlineVideoPlaying(false);
    }
  };

  const openVideoModal = () => {
    const inline = inlineVideoRef.current;
    const t = inline?.currentTime ?? 0;
    if (inline) {
      inline.pause();
      setIsInlineVideoPlaying(false);
    }
    setModalStartTime(t);
    modalTimeRef.current = t;
    modalPlayingRef.current = true;
    setVideoModalOpen(true);
  };

  const closeVideoModal = () => {
    setVideoModalOpen(false);
    const inline = inlineVideoRef.current;
    if (inline) {
      try {
        inline.currentTime = modalTimeRef.current || 0;
      } catch (_) {
        // ignore
      }
      if (modalPlayingRef.current) {
        inline.play().then(
          () => setIsInlineVideoPlaying(true),
          () => {}
        );
      } else {
        inline.pause();
        setIsInlineVideoPlaying(false);
      }
    }
  };

  useEffect(() => {
    if (!isVideoSelected || !videoMeta?.inlineUrl) return;
    const v = inlineVideoRef.current;
    if (!v) return;
    v.muted = true;
    const tryPlay = () =>
      v.play().then(
        () => setIsInlineVideoPlaying(true),
        () => setIsInlineVideoPlaying(false)
      );
    if (v.readyState >= 2) {
      tryPlay();
    } else {
      v.addEventListener("loadeddata", tryPlay, { once: true });
      return () => v.removeEventListener("loadeddata", tryPlay);
    }
  }, [isVideoSelected, videoMeta?.inlineUrl]);
  const theme = useTheme();
  const { t } = useTranslation();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const showDiscount = productDetailsData?.discount > 0;
  const showFreeDelivery = !!productDetailsData?.store_details?.free_delivery;
  const showNew = productDetailsData?.new_tag === 1;
  const tempProduct = productImage;
  useEffect(() => {
    setPreViewImage(tempProduct);
  }, [productImage]);

  const allThumbs = hasVideo
    ? [VIDEO_SENTINEL, ...(productThumbImage || [])]
    : productThumbImage || [];

  const handleClick = (item, index) => {
    if (item === VIDEO_SENTINEL) {
      setIsVideoSelected(true);
    } else {
      setIsVideoSelected(false);
      setPreViewImage(item);
    }
    setImageIndex(index);
  };

  const goToSlide = (next) => {
    if (next < 0 || next >= allThumbs.length) return;
    handleClick(allThumbs[next], next);
  };

  const goPrev = () => goToSlide(imageIndex - 1);
  const goNext = () => goToSlide(imageIndex + 1);

  const isRTL = getLanguage() === "rtl";
  const thumbsSwiperRef = useRef(null);
  // Arrows only when the thumbnail row overflows; Swiper locks itself when
  // every thumbnail already fits, and there is nothing to slide to.
  const [thumbsOverflow, setThumbsOverflow] = useState(false);
  const syncThumbsOverflow = (swiper) => setThumbsOverflow(!swiper.isLocked);

  useEffect(() => {
    const swiper = thumbsSwiperRef.current;
    const slide = swiper?.slides?.[imageIndex];
    if (!swiper || !slide) return;
    const view = swiper.el.getBoundingClientRect();
    const rect = slide.getBoundingClientRect();
    const zone = THUMB_ARROW_SIZE + THUMB_ARROW_GAP;
    const prevZone = imageIndex > 0 ? zone + THUMB_PREV_RAMP : 0;
    const nextZone =
      imageIndex < allThumbs.length - 1 ? zone + THUMB_NEXT_RAMP : 0;
    const leftZone = isRTL ? nextZone : prevZone;
    const rightZone = isRTL ? prevZone : nextZone;
    if (rect.left < view.left + leftZone || rect.right > view.right - rightZone) {
      swiper.slideTo(Math.max(imageIndex - 1, 0));
    }
  }, [imageIndex]);

  return (
    <Stack justifyContent="flex-start" width="100%">
      <NoSsr>
        <Stack sx={{ position: "relative" }}>
          {(showDiscount || showFreeDelivery || showNew) && (
            <Stack
              alignItems="flex-start"
              gap="4px"
              position="absolute"
              left={{ xs: "12px", md: "10px" }}
              top={{ xs: "12px", md: "10px" }}
              zIndex="99"
            >
              {(showDiscount || showFreeDelivery) && (
                <Stack direction="row" alignItems="center" gap="4px">
                  {showDiscount && (
                    <Box
                      sx={{
                        backgroundColor: "error.danger",
                        borderRadius: "24px",
                        px: "8px",
                        py: "4px",
                        display: "inline-flex",
                        alignItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: "16px",
                          fontWeight: 400,
                          color: alpha(theme.palette.whiteContainer.main, 0.95),
                          lineHeight: "120%",
                          letterSpacing: "-0.03em",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {productDetailsData?.discount_type === "percent"
                          ? `-${productDetailsData?.discount}%`
                          : `-${getAmountWithSign(productDetailsData?.discount)}`}
                      </Typography>
                    </Box>
                  )}
                  {showFreeDelivery && (
                    <Box
                      sx={{
                        backgroundColor: "error.dangerLight",
                        borderRadius: "24px",
                        px: "8px",
                        py: "4px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        flexShrink: 0,
                      }}
                    >
                      <i
                        className="fi fi-rs-biking-mountain"
                        style={{
                          fontSize: "12px",
                          lineHeight: 1,
                          display: "flex",
                          color: theme.palette.error.dangerText,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "error.dangerText",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t("Free")}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              )}
              {showNew && (
                <Box
                  sx={{
                    backgroundColor: theme.palette.customColor.newBadge,
                    borderRadius: 9999,
                    px: "8px",
                    py: "2px",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: alpha(theme.palette.whiteContainer.main, 0.95),
                      lineHeight: 1.2,
                      letterSpacing: "-0.42px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {t("New")}
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
          {!productDetailsData?.isCampaignItem && (
            <Stack
              position="absolute"
              right={{ xs: "12px", md: "10px" }}
              top={{ xs: "12px", md: "10px" }}
              zIndex="99"
            >
              <IconButton
                onClick={(e) =>
                  isWishlisted
                    ? removeFromWishlistHandler(e)
                    : addToWishlistHandler(e)
                }
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "8px",
                  backgroundColor: theme.palette.background.secondary,
                  "&:hover": {
                    backgroundColor: theme.palette.background.secondary,
                  },
                }}
              >
                <i
                  className={
                    isWishlisted ? "fi fi-sr-heart" : "fi fi-rr-heart"
                  }
                  style={{
                    fontSize: "20px",
                    display: "flex",
                    lineHeight: 1,
                    color: isWishlisted
                      ? theme.palette.error.main
                      : theme.palette.neutral[1050],
                  }}
                />
              </IconButton>
            </Stack>
          )}
          {showOutOfStockBadge && (
            <Box
              sx={{
                position: "absolute",
                insetInlineEnd: "10px",
                bottom: "10px",
                zIndex: 99,
                px: "8px",
                py: "4px",
                borderRadius: "8px",
                backgroundColor: "error.danger",
              }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 400,
                  lineHeight: "120%",
                  letterSpacing: "-0.03em",
                  whiteSpace: "nowrap",
                  color: alpha(theme.palette.whiteContainer.main, 0.95),
                }}
              >
                {t("Out of Stock")}
              </Typography>
            </Box>
          )}
          <Box
            sx={{
              position: "relative",
              width: "100%",
              aspectRatio: "1 / 1",
              borderRadius: containerRadius,
              overflow: "hidden",
            }}
          >
            {/* Close button — mobile only, scrolls with content */}
            {onClose && isMobile && (
              <IconButton
                onClick={onClose}
                size="small"
                sx={{
                  position: "absolute",
                  top: 12,
                  left: 12,
                  zIndex: 5,
                  width: 28,
                  height: 28,
                  padding: 0,
                  backgroundColor: "rgba(0,0,0,0.35)",
                  borderRadius: "50%",
                  "&:hover": { backgroundColor: "rgba(0,0,0,0.55)" },
                }}
              >
                <i
                  className="fi fi-rr-cross-small"
                  style={{
                    fontSize: 16,
                    display: "flex",
                    lineHeight: 1,
                    color: "#fff",
                  }}
                />
              </IconButton>
            )}
            <Box
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: "1 / 1",
                overflow: "hidden",
              }}
            >
              {isVideoSelected && hasVideo ? (
                <Box
                  onClick={
                    videoMeta?.previewType === "upload"
                      ? openVideoModal
                      : undefined
                  }
                  sx={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1 / 1",
                    cursor:
                      videoMeta?.previewType === "upload"
                        ? "pointer"
                        : "default",
                    overflow: "hidden",
                    borderRadius: "12px",
                    backgroundColor: theme.palette.neutral?.[100] || "#f5f5f5",
                  }}
                >
                  {videoMeta?.previewType === "upload" &&
                  videoMeta?.inlineUrl ? (
                    <Box
                      component="video"
                      key={videoMeta.inlineUrl}
                      ref={inlineVideoRef}
                      src={videoMeta.inlineUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="auto"
                      onPlay={() => setIsInlineVideoPlaying(true)}
                      onPause={() => setIsInlineVideoPlaying(false)}
                      sx={FILL_VIDEO_SX}
                    />
                  ) : videoMeta?.previewType === "embed" &&
                    videoMeta?.inlineUrl ? (
                    <iframe
                      key={videoMeta.inlineUrl}
                      src={buildEmbedAutoplayUrl(videoMeta.inlineUrl)}
                      title="Product video preview"
                      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                      loading="eager"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        border: 0,
                        pointerEvents: "none",
                      }}
                    />
                  ) : (
                    <iframe
                      src={buildEmbedAutoplayUrl(videoMeta?.modalUrl)}
                      title={productDetailsData?.name || "Product Video"}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        border: 0,
                        pointerEvents: "auto",
                      }}
                    />
                  )}
                  {videoMeta?.previewType === "upload" &&
                  videoMeta?.inlineUrl ? (
                    <Box
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleInlineVideo(e);
                      }}
                      sx={{
                        position: "absolute",
                        inset: 0,
                        margin: "auto",
                        zIndex: 2,
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        backgroundColor: "rgba(255,255,255,0.92)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.18)",
                        transition: "transform 0.2s ease",
                        "&:hover": { transform: "scale(1.05)" },
                      }}
                    >
                      <i
                        className={
                          isInlineVideoPlaying
                            ? "fi fi-sr-pause"
                            : "fi fi-sr-play"
                        }
                        style={{
                          color: "#1a1a1a",
                          fontSize: 24,
                          display: "flex",
                          lineHeight: 1,
                          marginLeft: isInlineVideoPlaying ? 0 : 3,
                        }}
                      />
                    </Box>
                  ) : null}
                </Box>
              ) : (
                <ImageMagnifier
                  src={preViewImage}
                  alt={productDetailsData?.name || "image"}
                  radius={containerRadius}
                />
              )}
              {allThumbs.length > 1 && (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{
                    position: "absolute",
                    bottom: 12,
                    left: 12,
                    zIndex: 3,
                  }}
                >
                  <IconButton
                    onClick={goPrev}
                    disabled={imageIndex <= 0}
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      backgroundColor: theme.palette.background.paper,
                      boxShadow: `0 2px 8px ${alpha(
                        theme.palette.text.primary,
                        0.1,
                      )}`,
                      "&:hover": {
                        backgroundColor: theme.palette.background.paper,
                      },
                      "&.Mui-disabled": {
                        opacity: 0.4,
                        backgroundColor: theme.palette.background.paper,
                      },
                    }}
                  >
                    <i
                      className={`fi fi-rr-${
                        isRTL ? "angle-small-right" : "angle-small-left"
                      }`}
                      style={{
                        fontSize: "16px",
                        display: "flex",
                        lineHeight: 1,
                        color: theme.palette.neutral[1050],
                      }}
                    />
                  </IconButton>
                  <IconButton
                    onClick={goNext}
                    disabled={imageIndex >= allThumbs.length - 1}
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      backgroundColor: theme.palette.background.paper,
                      boxShadow: `0 2px 8px ${alpha(
                        theme.palette.text.primary,
                        0.1,
                      )}`,
                      "&:hover": {
                        backgroundColor: theme.palette.background.paper,
                      },
                      "&.Mui-disabled": {
                        opacity: 0.4,
                        backgroundColor: theme.palette.background.paper,
                      },
                    }}
                  >
                    <i
                      className={`fi fi-rr-${
                        isRTL ? "angle-small-left" : "angle-small-right"
                      }`}
                      style={{
                        fontSize: "16px",
                        display: "flex",
                        lineHeight: 1,
                        color: theme.palette.neutral[1050],
                      }}
                    />
                  </IconButton>
                </Stack>
              )}
            </Box>
          </Box>
        </Stack>
      </NoSsr>

      {allThumbs?.length > 0 && (
        <Box sx={{ position: "relative", mt: "12px", p: "2px", mx: thumbsInset }}>
          <CustomSlider
            items={allThumbs}
            getKey={(item, index) => (item === VIDEO_SENTINEL ? "video-thumb" : index)}
            renderItem={(item, index) => {
              if (item === VIDEO_SENTINEL) {
                return (
                  <ChildrenImageWrapper
                    onClick={() => handleClick(VIDEO_SENTINEL, index)}
                    index={index}
                    image_index={imageIndex}
                  >
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {videoMeta?.previewType === "upload" &&
                      videoMeta?.inlineUrl ? (
                        <Box
                          component="video"
                          src={videoMeta.inlineUrl}
                          muted
                          playsInline
                          sx={FILL_VIDEO_SX}
                        />
                      ) : (
                        <Box
                          component="img"
                          src={videoMeta?.thumbnailUrl}
                          alt="Video"
                          sx={{
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            pointerEvents: "none",
                          }}
                        />
                      )}
                      <Box
                        sx={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          zIndex: 2,
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          backgroundColor: theme.palette.whiteContainer.main,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: `0 0 16px -1px ${alpha(
                            theme.palette.text.primary,
                            0.1,
                          )}`,
                        }}
                      >
                        <i
                          className="fi fi-sr-play"
                          style={{
                            color: theme.palette.neutral[450],
                            fontSize: 12,
                            display: "flex",
                            lineHeight: 1,
                            marginLeft: "2px",
                          }}
                        />
                      </Box>
                    </Box>
                  </ChildrenImageWrapper>
                );
              }
              return (
                <ChildrenImageWrapper
                  onClick={() => handleClick(item, index)}
                  index={index}
                  image_index={imageIndex}
                >
                  <CustomImageContainer
                    src={item}
                    width="100%"
                    height="100%"
                    objectfit="cover"
                  />
                </ChildrenImageWrapper>
              );
            }}
            arrowVariant="none"
            slidesPerView="auto"
            spaceBetween={8}
            allowOverflowY={false}
            swiperProps={{
              onSwiper: (swiper) => {
                thumbsSwiperRef.current = swiper;
                syncThumbsOverflow(swiper);
              },
              onResize: syncThumbsOverflow,
              onUpdate: syncThumbsOverflow,
              onLock: syncThumbsOverflow,
              onUnlock: syncThumbsOverflow,
            }}
          />
          {thumbsOverflow && imageIndex > 0 && (
            <ThumbArrow
              side={isRTL ? "right" : "left"}
              icon={isRTL ? "angle-small-right" : "angle-small-left"}
              ramp={THUMB_PREV_RAMP}
              onClick={goPrev}
            />
          )}
          {thumbsOverflow && imageIndex < allThumbs.length - 1 && (
            <ThumbArrow
              side={isRTL ? "left" : "right"}
              icon={isRTL ? "angle-small-left" : "angle-small-right"}
              ramp={THUMB_NEXT_RAMP}
              onClick={goNext}
            />
          )}
        </Box>
      )}

      <CustomModal
        openModal={videoModalOpen}
        handleClose={closeVideoModal}
        maxWidth="md"
      >
        <VideoPlayer
          videoMeta={videoMeta}
          productName={productDetailsData?.name}
          onClose={closeVideoModal}
          startTime={modalStartTime}
          onTimeUpdate={(t) => {
            modalTimeRef.current = t;
          }}
        />
      </CustomModal>
    </Stack>
  );
};

export default ProductImageView;
