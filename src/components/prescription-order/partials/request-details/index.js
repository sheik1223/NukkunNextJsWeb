import {
  alpha,
  Box,
  ButtonBase,
  CircularProgress,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import useGetPrescriptionOfferDetails from "api-manage/hooks/react-query/order/useGetPrescriptionOfferDetails";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PharmacyIdentity } from "../PharmacyResponseCard";
import PrescriptionSlider from "../PrescriptionSlider";
import { mapOfferDetails } from "./mapOfferDetails";
import { AvailableItems, UnavailableItems } from "./RequestItems";

const TILE_WIDTH = 376;
const TILE_HEIGHT = 500;
const PHONE_SLIDES_PER_VIEW = 1.17;

const FooterButton = ({ sx, ...props }) => (
  <ButtonBase
    sx={{
      flex: 1,
      height: "40px",
      px: "20px",
      py: "12px",
      gap: "8px",
      borderRadius: "8px",
      fontFamily: "inherit",
      fontSize: "16px",
      fontWeight: 700,
      lineHeight: "18px",
      letterSpacing: "-0.48px",
      textTransform: "capitalize",
      ...sx,
    }}
    {...props}
  />
);

const RequestDetailsSheet = ({
  open,
  onClose,
  pharmacy,
  requestId,
  images = [],
  isMock,
  onConfirm = onClose,
}) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isPhone = useMediaQuery(theme.breakpoints.down("sm"));

  const sliderLayout = isPhone
    ? {
        width: "100%",
        height: "auto",
        aspectRatio: `${TILE_WIDTH} / ${TILE_HEIGHT}`,
        slidesPerView: images.length > 1 ? PHONE_SLIDES_PER_VIEW : 1,
      }
    : {
        width: `${TILE_WIDTH}px`,
        height: `${TILE_HEIGHT}px`,
        slidesPerView: "auto",
      };

  const { data: offerDetailsData, isLoading: offerDetailsLoading } =
    useGetPrescriptionOfferDetails(requestId, pharmacy?.id, open);

  const offerDetails = useMemo(
    () => mapOfferDetails(offerDetailsData),
    [offerDetailsData],
  );
  const available = offerDetails.available;
  const unavailable = offerDetails.unavailable;

  const [selectedAlternatives, setSelectedAlternatives] = useState(
    () => new Set(),
  );
  // Default-select every alternative of every unavailable item once the
  // offer details load — they arrive async now, so this can't be a
  // one-time useState initializer.
  useEffect(() => {
    setSelectedAlternatives(
      new Set(
        unavailable.flatMap((item) =>
          (item.alternatives || []).map((alternative) => alternative.id),
        ),
      ),
    );
  }, [offerDetailsData, open]);
  const toggleAlternative = (id) =>
    setSelectedAlternatives((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <Drawer
      anchor={isMobile ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      elevation={0}
      sx={{ zIndex: 1400 }}
      PaperProps={{
        sx: isMobile
          ? {
              width: "100%",
              height: "90dvh",
              borderRadius: "16px 16px 0 0",
              backgroundColor: "background.paper",
            }
          : {
              width: "500px",
              maxWidth: "100vw",
              backgroundColor: "background.paper",
            },
      }}
    >
      <Stack sx={{ height: "100%", minHeight: 0 }}>
        <Stack
          direction="row"
          alignItems="center"
          gap="12px"
          sx={{
            flexShrink: 0,
            mb: "4px",
            pt: "8px",
            pb: "12px",
            paddingInlineStart: "12px",
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0, pt: "8px", px: "16px" }}>
            <Typography
              component="h2"
              sx={{
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                color: "neutral.1050",
              }}
            >
              {t("Request Details")}
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label={t("Close")}
            sx={{
              flexShrink: 0,
              width: "44px",
              height: "44px",
              p: "12px",
              borderRadius: "16px",
            }}
          >
            <Box
              component="i"
              className="fi fi-rr-cross-circle"
              sx={{
                display: "flex",
                fontSize: "20px",
                lineHeight: 1,
                color: "customColor.textSecondary",
              }}
            />
          </IconButton>
        </Stack>

        <Stack
          gap="24px"
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            px: { xs: "16px", md: "24px" },
            py: "16px",
          }}
        >
          <Stack
            gap="8px"
            justifyContent="center"
            sx={{
              p: "12px",
              borderRadius: "8px",
              backgroundColor: "background.default",
            }}
          >
            <Stack direction="row" sx={{ pb: "2px" }}>
              <PharmacyIdentity
                name={pharmacy.store_name}
                logo={pharmacy.logo_full_url}
                rating={pharmacy.avg_rating}
                deliveryFee={pharmacy.delivery_charge}
              />
            </Stack>
          </Stack>

          {images.length > 0 && (
            <PrescriptionSlider
              images={images}
              borderRadius="8px"
              bordered={false}
              {...sliderLayout}
            />
          )}

          {offerDetailsLoading ? (
            <Stack alignItems="center" sx={{ py: 4 }}>
              <CircularProgress size={28} />
            </Stack>
          ) : (
            <>
              {available.length > 0 && (
                <AvailableItems items={available} isMock={isMock} />
              )}

              {available.length > 0 && unavailable.length > 0 && (
                <Box
                  aria-hidden
                  sx={{
                    flexShrink: 0,
                    height: "1px",
                    backgroundColor: "background.secondary",
                  }}
                />
              )}

              {unavailable.length > 0 && (
                <UnavailableItems
                  items={unavailable}
                  selectedAlternatives={selectedAlternatives}
                  onToggleAlternative={toggleAlternative}
                  isMock={isMock}
                />
              )}
            </>
          )}
        </Stack>

        <Stack
          direction="row"
          gap="20px"
          sx={{
            flexShrink: 0,
            px: { xs: "16px", md: "32px" },
            pt: "16px",
            pb: "20px",
            backgroundColor: "background.paper",
            boxShadow: `0px -1px 4px ${alpha(
              theme.palette.text.primary,
              0.1
            )}, 0px -1px 4px ${alpha(theme.palette.text.primary, 0.05)}`,
          }}
        >
          <FooterButton
            onClick={() => onConfirm(Array.from(selectedAlternatives))}
            sx={{
              backgroundColor: "primary.main",
              color: "whiteContainer.main",
              "&:hover": { backgroundColor: "primary.dark" },
            }}
          >
            {t("Confirm Order")}
          </FooterButton>
        </Stack>
      </Stack>
    </Drawer>
  );
};

export default RequestDetailsSheet;
