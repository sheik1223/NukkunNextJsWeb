import { Box } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import CustomSlider from "components/common/CustomSlider";
import CustomModal from "components/modal";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";
import { useState } from "react";
import { useTranslation } from "react-i18next";

const PrescriptionImageTile = ({
  src,
  alt,
  width,
  height,
  aspectRatio,
  borderRadius,
  bordered,
  onClick,
}) => (
  <Box
    role="button"
    tabIndex={0}
    aria-label={alt}
    onClick={onClick}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick();
      }
    }}
    sx={{
      width,
      height,
      aspectRatio,
      flexShrink: 0,
      overflow: "hidden",
      cursor: "pointer",
      borderRadius,
      backgroundColor: "background.paper",
      border: bordered
        ? (theme) => `1px solid ${theme.palette.customColor.tagBg}`
        : "none",
      transition: "border-color 0.2s",
      "&:hover, &:focus-visible": {
        borderColor: "primary.main",
        outline: "none",
      },
    }}
  >
    {isPdfSrc(src) ? (
      <PdfViewer src={src} fileName={alt} mode="thumbnail" />
    ) : (
      <CustomImageContainer
        src={src}
        alt={alt}
        width="100%"
        height="100%"
        objectfit="cover"
      />
    )}
  </Box>
);

const PrescriptionImageFullView = ({ src, alt, onClose }) => (
  <CustomModal openModal handleClose={onClose} closeButton maxWidth="720px">
    <Box sx={{ p: { xs: 1.5, md: 3 }, pt: { xs: 0, md: 1 } }}>
      {isPdfSrc(src) ? (
        <Box sx={{ height: { xs: "70vh", md: "75vh" }, width: "100%" }}>
          <PdfViewer src={src} fileName={alt} mode="full" />
        </Box>
      ) : (
        <CustomImageContainer
          src={src}
          alt={alt}
          width="100%"
          height="auto"
          objectfit="contain"
          sx={{
            display: "flex",
            "& img": { height: "auto", maxHeight: { xs: "70vh", md: "75vh" } },
          }}
        />
      )}
    </Box>
  </CustomModal>
);

const PrescriptionSlider = ({
  images = [],
  width = "225px",
  height = "300px",
  aspectRatio,
  borderRadius = "12px",
  bordered = true,
  spaceBetween = 16,
  slidesPerView = "auto",
}) => {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const altFor = (index) => `${t("Prescription")} ${index + 1}`;

  return (
    <>
      <CustomSlider
        items={images}
        getKey={(image) => image.id}
        renderItem={(image, index) => (
          <PrescriptionImageTile
            src={image.image_full_url}
            alt={altFor(index)}
            {...{ width, height, aspectRatio, borderRadius, bordered }}
            onClick={() => setSelectedIndex(index)}
          />
        )}
        slidesPerView={slidesPerView}
        spaceBetween={spaceBetween}
        arrowVariant="none"
        allowOverflowY={false}
      />
      {selectedIndex !== null && (
        <PrescriptionImageFullView
          src={images[selectedIndex]?.image_full_url}
          alt={altFor(selectedIndex)}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </>
  );
};

export default PrescriptionSlider;
