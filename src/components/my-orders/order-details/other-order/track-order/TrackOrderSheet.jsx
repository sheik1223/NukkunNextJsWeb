import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import {
  Box,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { dmSans } from "theme/base-theme-options";
import MapComponent from "components/Map/location-view/MapComponent";
import TrackOrderMap from "components/track-order/TrackOrderMap";
import TrackOrderStep from "./TrackOrderStep";

const SHEET_WIDTH = 492;
const MAP_CARD_HEIGHT = { xs: 240, md: 384 };
const MAP_CARD_BORDER = 1;
const TIME_FORMAT = "DD MMM YYYY hh:mm A";

const getMapContainerStyle = (cardHeight) => ({
  width: "100%",
  height: `${cardHeight - MAP_CARD_BORDER * 2}px`,
});

const MAP_CONTAINER_STYLE = {
  xs: getMapContainerStyle(MAP_CARD_HEIGHT.xs),
  md: getMapContainerStyle(MAP_CARD_HEIGHT.md),
};

const TrackOrderSheet = ({ open, onClose, steps, trackOrderData, booking }) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const mapContainerStyle = isSmall
    ? MAP_CONTAINER_STYLE.xs
    : MAP_CONTAINER_STYLE.md;

  const userLocation = {
    lat: trackOrderData?.delivery_address?.latitude,
    lng: trackOrderData?.delivery_address?.longitude,
  };

  return (
    <Drawer
      anchor={isSmall ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      sx={{ zIndex: theme.zIndex.modal + 10 }}
      PaperProps={{
        sx: {
          fontFamily: dmSans.style.fontFamily,
          ...(isSmall
            ? {
                borderRadius: "16px 16px 0 0",
                minHeight: "50vh",
                maxHeight: "92vh",
              }
            : { width: SHEET_WIDTH, maxWidth: "100%" }),
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        sx={{
          height: { xs: "56px", md: "64px" },
          flexShrink: 0,
          gap: { xs: "8px", md: "12px" },
          p: { xs: "6px 4px 6px 12px", md: "8px 0 12px 12px" },
          backgroundColor: "background.paper",
        }}
      >
        <Stack
          sx={{
            flex: 1,
            justifyContent: "center",
            px: { xs: "8px", md: "16px" },
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "18px", md: "20px" },
              fontWeight: 700,
              lineHeight: "110%",
              letterSpacing: "-0.03em",
              color: "neutral.1050",
            }}
          >
            {t("Track Your Order")}
          </Typography>
        </Stack>
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{
            width: "44px",
            height: "44px",
            p: "12px",
            borderRadius: "16px",
            color: "customColor.textDefaultSecondary",
          }}
        >
          <HighlightOffIcon sx={{ fontSize: "20px" }} />
        </IconButton>
      </Stack>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          p: { xs: "12px 16px 16px", md: "16px 24px" },
          backgroundColor: "background.paper",
        }}
      >
        {steps.length > 0 && (
          <Stack sx={{ px: { xs: "4px", md: "12px" } }}>
            {steps.map((step, index) => {
              const { time, reached, pendingText } = step;
              return (
                <TrackOrderStep
                  key={step.key}
                  title={t(step.title)}
                  subtitle={
                    reached
                      ? time && dayjs(time).format(TIME_FORMAT)
                      : pendingText && t(pendingText)
                  }
                  reached={reached}
                  isLast={index === steps.length - 1}
                >
                  {step.showMap && (
                    <Box
                      sx={{
                        position: "relative",
                        boxSizing: "border-box",
                        height: {
                          xs: `${MAP_CARD_HEIGHT.xs}px`,
                          md: `${MAP_CARD_HEIGHT.md}px`,
                        },
                        overflow: "hidden",
                        backgroundColor: "background.paper",
                        border: (theme) =>
                          `${MAP_CARD_BORDER}px solid ${theme.palette.customColor.tagBg}`,
                        borderRadius: "16px",
                      }}
                    >
                      {booking ? (
                        <MapComponent
                          latitude={booking.service_location.lat}
                          longitude={booking.service_location.lng}
                          receiver={{
                            contact_person_name: t("Service Provided at"),
                          }}
                          mapContainerStyle={mapContainerStyle}
                        />
                      ) : (
                        <TrackOrderMap
                          trackOrderData={trackOrderData}
                          userLocation={userLocation}
                          mapContainerStyle={mapContainerStyle}
                          inSheet
                        />
                      )}
                    </Box>
                  )}
                </TrackOrderStep>
              );
            })}
          </Stack>
        )}
      </Box>
    </Drawer>
  );
};

export default TrackOrderSheet;
