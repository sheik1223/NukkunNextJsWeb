import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import {
  Box,
  Drawer,
  IconButton,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { dmSans } from "theme/base-theme-options";
import CancelOrderDialog from "./CancelOrderDialog";
import OrderCard, { OrderListSection, TIME_FORMATS } from "./OrderCard";
import useOrderActions from "./useOrderActions";

const SHEET_WIDTH = 492;

const MultipleOrdersSheet = ({
  open,
  onClose,
  groups,
  isBooking,
  rootBookingId,
  canCancelSeries,
}) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { configData } = useSelector((state) => state.configData);
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const timeFormat = TIME_FORMATS[configData?.timeformat] ?? TIME_FORMATS[24];
  const { openOrder, actionsByTone, orderToCancel, closeCancelDialog } =
    useOrderActions({ isBooking, rootBookingId, onOpened: onClose, canCancelSeries });

  return (
    <Drawer
      anchor={isSmall ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      sx={{ zIndex: theme.zIndex.modal + 10 }}
      PaperProps={{
        sx: {
          fontFamily: dmSans.style.fontFamily,
          boxShadow: `0px 16px 32px -8px ${alpha(theme.palette.neutral[900], 0.3)}`,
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
            {t("Multiple Orders")}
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
      <Stack
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          gap: { xs: "16px", md: "24px" },
          p: { xs: "12px 16px 16px", md: "16px 24px" },
          backgroundColor: "background.paper",
        }}
      >
        {groups.ongoing && (
          <OrderCard
            tone="ongoing"
            label={t("Ongoing Order")}
            item={groups.ongoing}
            timeFormat={timeFormat}
            onOpen={openOrder}
            actions={actionsByTone.ongoing}
          />
        )}
        {groups.next && (
          <OrderCard
            tone="next"
            label={t("Next Order")}
            item={groups.next}
            timeFormat={timeFormat}
            onOpen={openOrder}
            actions={actionsByTone.next}
          />
        )}
        {groups.following.length > 0 && (
          <OrderListSection
            title={t("Following Orders")}
            tone="following"
            items={groups.following}
            timeFormat={timeFormat}
            actions={actionsByTone.following}
          />
        )}
        {groups.completed.length > 0 && (
          <OrderListSection
            title={t("Completed Orders")}
            tone="completed"
            items={groups.completed}
            timeFormat={timeFormat}
            actions={actionsByTone.completed}
          />
        )}
        {groups.canceled.length > 0 && (
          <OrderListSection
            title={t("Canceled Orders")}
            tone="canceled"
            items={groups.canceled}
            timeFormat={timeFormat}
            actions={actionsByTone.canceled}
          />
        )}
      </Stack>
      <CancelOrderDialog
        order={orderToCancel}
        isBooking={isBooking}
        timeFormat={timeFormat}
        onClose={closeCancelDialog}
      />
    </Drawer>
  );
};

export default MultipleOrdersSheet;
