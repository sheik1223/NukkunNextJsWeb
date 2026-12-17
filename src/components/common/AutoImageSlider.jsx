import { useEffect, useRef, useState } from "react";
import { alpha, useTheme } from "@mui/material";
import { Box, keyframes } from "@mui/system";
import NextImage from "components/NextImage";

const slideIn = keyframes`
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
`;
const slideOut = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-100%); }
`;

// First slide after the pointer comes in: a full interval would feel like the
// hover did nothing.
const HOVER_FIRST_STEP = 800;

// Fills its nearest positioned ancestor: the parent needs `position: relative`
// and a size. `autoplay`: true slides on its own, "hover" only while the
// pointer is over the images, false never (the dots always work).
const AutoImageSlider = ({
  images = [],
  alt = "",
  interval = 3000,
  duration = 500,
  autoplay = true,
  loop = true,
  showIndicators = true,
  imageWidth = "400",
  imageHeight = "200",
  sx,
}) => {
  const theme = useTheme();
  const count = images.length;
  const [slide, setSlide] = useState({ active: 0, previous: null });
  const [hovered, setHovered] = useState(false);
  // True until the first step of a hover, which comes sooner.
  const hoverJustStarted = useRef(false);
  const playing = autoplay === "hover" ? hovered : Boolean(autoplay);

  useEffect(() => {
    setSlide((current) =>
      current.active === 0 && current.previous === null
        ? current
        : { active: 0, previous: null }
    );
  }, [count]);

  useEffect(() => {
    if (!playing || count < 2) return undefined;
    if (!loop && slide.active >= count - 1) return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const delay = hoverJustStarted.current ? HOVER_FIRST_STEP : interval;
    const timer = setTimeout(() => {
      hoverJustStarted.current = false;
      setSlide(({ active }) => ({
        active: (active + 1) % count,
        previous: active,
      }));
    }, delay);
    return () => clearTimeout(timer);
  }, [playing, loop, count, interval, slide.active]);

  const hoverHandlers =
    autoplay === "hover"
      ? {
          onMouseEnter: () => {
            hoverJustStarted.current = true;
            setHovered(true);
          },
          onMouseLeave: () => setHovered(false),
        }
      : {};

  // An empty src makes NextImage paint its placeholder.
  const slides = count > 0 ? images : [""];

  return (
    <Box
      {...hoverHandlers}
      sx={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        "& img": {
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          maxWidth: "100%",
          objectFit: "cover",
        },
        ...sx,
      }}
    >
      {slides.map((src, index) => {
        const isActive = index === slide.active;
        const isLeaving = index === slide.previous;
        let animation = "none";
        if (isActive && slide.previous !== null) {
          animation = `${slideIn} ${duration}ms ease-out both`;
        } else if (isLeaving) {
          animation = `${slideOut} ${duration}ms ease-out both`;
        }
        return (
          <Box
            key={src || "placeholder"}
            sx={{
              position: "absolute",
              inset: 0,
              visibility: isActive || isLeaving ? "visible" : "hidden",
              transform: isActive || isLeaving ? "none" : "translateX(100%)",
              animation,
            }}
          >
            <NextImage
              src={src}
              alt={alt}
              width={imageWidth}
              height={imageHeight}
              objectFit="cover"
            />
          </Box>
        );
      })}

      {showIndicators && count > 1 && (
        <Box
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          sx={{
            position: "absolute",
            left: 10,
            bottom: 10,
            zIndex: 1,
            display: "flex",
            alignItems: "center",
            gap: "4px",
            p: "2px",
            borderRadius: "9999px",
            backgroundColor: alpha(theme.palette.primary.overLay, 0.3),
          }}
        >
          {images.map((src, index) => (
            <Box
              key={src}
              component="button"
              type="button"
              aria-label={`${index + 1} / ${count}`}
              aria-current={index === slide.active ? "true" : undefined}
              onClick={() =>
                setSlide((current) =>
                  current.active === index
                    ? current
                    : { active: index, previous: current.active }
                )
              }
              sx={{
                position: "relative",
                width: 8,
                height: 8,
                p: 0,
                border: 0,
                borderRadius: "20px",
                cursor: "pointer",
                backgroundColor:
                  index === slide.active
                    ? theme.palette.whiteContainer.main
                    : theme.palette.customColor.sliderDot,
                transition: "background-color 0.3s ease",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  inset: "-6px -2px",
                },
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default AutoImageSlider;
