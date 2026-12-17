import { Box } from "@mui/system";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import CustomSlider from "components/common/CustomSlider";
import ItemListCard from "components/common/ItemListCard";
import CustomImageContainer from "../../CustomImageContainer";
import PdfViewer, { isPdfSrc } from "components/common/PdfViewer";
import PrescriptionAttachmentViewDrawer from "components/home/module-wise-components/pharmacy/PrescriptionAttachmentViewDrawer";

const SingleOrderAttachment = (props) => {
  const { trackOrderData, configData } = props;
  const { t } = useTranslation();
  const [viewerOpen, setViewerOpen] = useState(false);
  const images = trackOrderData?.order_attachment_full_url ?? [];

  return (
    <>
      <ItemListCard
        title={t("Prescription Image")}
        sx={{ ml: { xs: "0px", sm: "20px", md: "25px" } }}
      >
        <CustomSlider
          items={images}
          getKey={(url, index) => index}
          renderItem={(url) => (
            <Box
              onClick={() => setViewerOpen(true)}
              sx={{
                width: "100px",
                height: "100px",
                overflow: "hidden",
                borderRadius: "4px",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {isPdfSrc(url) ? (
                <PdfViewer src={url} mode="thumbnail" />
              ) : (
                <CustomImageContainer
                  src={url}
                  width="100%"
                  height="100%"
                  objectfit="cover"
                  alt="prescription"
                  borderRadius="4px"
                />
              )}
            </Box>
          )}
          arrowVariant="inline"
          stretchItems={false}
          slidesPerView="auto"
          spaceBetween={16}
        />
      </ItemListCard>

      <PrescriptionAttachmentViewDrawer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={images}
      />
    </>
  );
};

SingleOrderAttachment.propTypes = {};

export default SingleOrderAttachment;
