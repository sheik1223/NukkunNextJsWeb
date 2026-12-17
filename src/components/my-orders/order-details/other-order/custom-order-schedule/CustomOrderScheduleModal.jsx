import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import StatusBadge from "components/common/StatusBadge";
import CustomModal from "components/modal";
import { capitalizeLabel } from "helper-functions/stringHelpers";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { dmSans } from "theme/base-theme-options";
import { isCompleted } from "../multiple-orders/multipleOrders";

const MODAL_WIDTH = "452px";
const DATE_FORMAT = "ddd, MMM D";
const EMPTY_VALUE = "-";
const TIME_FORMATS = { 12: "hh.mm A", 24: "HH.mm" };

const BADGE_SX = {
  ongoing: {
    backgroundColor: (theme) =>
      theme.palette.warning.tagBg ?? theme.palette.warning.lighter,
  },
};

const ScheduleRow = ({ item, timeFormat }) => {
  const scheduledAt = dayjs(item.schedule_at);
  const hasSchedule = Boolean(item.schedule_at) && scheduledAt.isValid();
  const [statusKey, statusLabel] = isCompleted(item)
    ? ["delivered", "Delivered"]
    : [item.booking_status, capitalizeLabel(item.booking_status)];

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{ gap: { xs: "10px", md: "20px" }, minHeight: "20px" }}
    >
      <Stack
        direction="row"
        alignItems="center"
        sx={{ flex: 1, gap: { xs: "10px", md: "20px" } }}
      >
        <Typography
          sx={{
            flexShrink: 0,
            width: { md: "76px" },
            fontSize: "14px",
            lineHeight: "18px",
            whiteSpace: "nowrap",
            color: "neutral.1050",
          }}
        >
          {hasSchedule ? scheduledAt.format(DATE_FORMAT) : EMPTY_VALUE}
        </Typography>
        {item.booking_status && (
          <StatusBadge
            status={statusKey}
            label={statusLabel}
            sx={BADGE_SX[statusKey]}
          />
        )}
      </Stack>
      <Typography
        sx={{
          flex: 1,
          textAlign: { xs: "right", md: "center" },
          fontSize: "14px",
          lineHeight: "18px",
          whiteSpace: "nowrap",
          color: "neutral.1050",
        }}
      >
        {hasSchedule ? scheduledAt.format(timeFormat) : EMPTY_VALUE}
      </Typography>
    </Stack>
  );
};

const CustomOrderScheduleModal = ({ open, onClose, items, isMock }) => {
  const { t } = useTranslation();
  const { configData } = useSelector((state) => state.configData);
  const timeFormat = TIME_FORMATS[configData?.timeformat] ?? TIME_FORMATS[24];

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth={MODAL_WIDTH}>
      <Stack
        sx={{
          position: "relative",
          gap: "20px",
          p: { xs: "20px 16px 32px", md: "24px 24px 48px" },
          fontFamily: dmSans.style.fontFamily,
        }}
      >
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{
            position: "absolute",
            top: 0,
            right: 0,
            width: "44px",
            height: "44px",
            p: "12px",
            borderRadius: "16px",
            color: "customColor.textDefaultSecondary",
          }}
        >
          <HighlightOffIcon sx={{ fontSize: "20px" }} />
        </IconButton>
        <Typography
          sx={{
            pr: "32px",
            fontSize: { xs: "16px", md: "18px" },
            fontWeight: 700,
            lineHeight: { xs: "18px", md: "20px" },
            letterSpacing: "-0.03em",
            color: "neutral.1050",
          }}
        >
          {t("Custom Order Date & Time")}
          {isMock && (
            <>
              {/* TEMP: remove once the pharmacy multiple order schedule is wired to the real API */}
              <Box
                component="span"
                sx={{
                  marginInlineStart: "8px",
                  color: "error.main",
                  fontWeight: 700,
                }}
              >
                (Mock Data)
              </Box>
            </>
          )}
        </Typography>
        <Stack
          sx={{
            gap: "16px",
            p: { xs: "12px", md: "12px 12px 12px 16px" },
            borderRadius: "8px",
            backgroundColor: "background.default",
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: "14px", md: "16px" },
              fontWeight: 700,
              lineHeight: { xs: "16px", md: "18px" },
              letterSpacing: "-0.03em",
              textTransform: "capitalize",
              color: "neutral.1050",
            }}
          >
            {`${t("Selected Days & Time")} ${items.length} ${t("Times")}`}
          </Typography>
          <Stack
            sx={{
              gap: "12px",
              maxHeight: { xs: "50vh", md: "340px" },
              overflowY: "auto",
            }}
          >
            {items.map((item, index) => (
              <Stack key={item.id ?? index} sx={{ gap: "12px" }}>
                <ScheduleRow item={item} timeFormat={timeFormat} />
                {index < items.length - 1 && (
                  <Box
                    sx={{
                      height: "1px",
                      backgroundColor: "customColor.tagBg",
                    }}
                  />
                )}
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </CustomModal>
  );
};

export default CustomOrderScheduleModal;
