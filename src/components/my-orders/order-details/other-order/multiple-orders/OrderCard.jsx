import {
  Box,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import dayjs from "dayjs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import StatusBadge from "components/common/StatusBadge";
import { capitalizeLabel } from "helper-functions/stringHelpers";
import PrescriptionAttachmentCard from "components/my-orders/order-details/shared/PrescriptionAttachmentCard";
import { canViewDetails, isCanceled, isCompleted } from "./multipleOrders";

export const TIME_FORMATS = { 12: "hh:mmA", 24: "HH:mm" };

const HIGHLIGHT_TONES = {
  ongoing: {
    background: (theme) => theme.palette.warning.lighter,
    label: (theme) => theme.palette.warning.secondary,
  },
  next: {
    background: (theme) => theme.palette.info.tertiary,
    label: (theme) => theme.palette.text.info,
  },
};

const ICON_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "2",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const ArrowCircleRightIcon = () => {
  const theme = useTheme();
  return (
    <SvgIcon
      viewBox="0 0 24 24"
      sx={{
        width: "16px",
        height: "16px",
        transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
      }}
    >
      <circle cx="12" cy="12" r="10" {...ICON_STROKE} />
      <polyline points="12 16 16 12 12 8" {...ICON_STROKE} />
      <line x1="8" y1="12" x2="16" y2="12" {...ICON_STROKE} />
    </SvgIcon>
  );
};

const MoreVerticalIcon = () => (
  <SvgIcon viewBox="0 0 24 24" sx={{ width: "16px", height: "16px" }}>
    <circle cx="12" cy="12" r="1" {...ICON_STROKE} />
    <circle cx="12" cy="5" r="1" {...ICON_STROKE} />
    <circle cx="12" cy="19" r="1" {...ICON_STROKE} />
  </SvgIcon>
);

const iconButtonSx = { width: "28px", height: "28px", p: "6px" };

const cardPadding = { xs: "10px 10px 10px 14px", md: "12px 12px 12px 16px" };
const cardGap = { xs: "8px", md: "12px" };

const cardLabelSx = {
  flex: 1,
  fontSize: { xs: "12px", md: "14px" },
  fontWeight: 500,
  lineHeight: { xs: "14px", md: "15px" },
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
};

const formatSchedule = (scheduleAt, timeFormat) => {
  const scheduled = dayjs(scheduleAt);
  return scheduleAt && scheduled.isValid()
    ? `${scheduled.format("DD MMM YY")}, ${scheduled.format(timeFormat)}`
    : "-";
};

const OrderInfo = ({ item, timeFormat, showStatus }) => {
  const { t } = useTranslation();
  const [statusKey, statusLabel] = isCompleted(item)
    ? ["delivered", "Delivered"]
    : [item.booking_status, capitalizeLabel(item.booking_status)];
  return (
    <Stack sx={{ flex: 1, minWidth: 0, gap: { xs: "2px", md: "4px" } }}>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ gap: "8px", height: { xs: "16px", md: "18px" } }}
      >
        <Typography
          sx={{
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: 500,
            lineHeight: { xs: "16px", md: "18px" },
            letterSpacing: "-0.03em",
            textTransform: "capitalize",
            color: "neutral.1050",
          }}
        >
          {`${t("ID")} #${item.display_id ?? item.id}`}
        </Typography>
        {showStatus && <StatusBadge status={statusKey} label={statusLabel} />}
      </Stack>
      <Typography
        sx={{
          fontSize: { xs: "12px", md: "14px" },
          fontWeight: 400,
          lineHeight: { xs: "15px", md: "17px" },
          letterSpacing: "-0.03em",
          color: "customColor.ratingCount",
        }}
      >
        {formatSchedule(item.schedule_at, timeFormat)}
      </Typography>
    </Stack>
  );
};

const getItemActions = (item, actions = []) =>
  actions.filter((action) => action.isVisible?.(item) ?? true);

const OrderActionsMenu = ({ item, actions }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isRtl = theme.direction === "rtl";
  const [menuAnchor, setMenuAnchor] = useState(null);

  const runAction = (action) => {
    setMenuAnchor(null);
    action.onSelect(item);
  };

  return (
    <>
      <IconButton
        onClick={(event) => setMenuAnchor(event.currentTarget)}
        aria-label={t("More")}
        sx={{ ...iconButtonSx, color: "neutral.1050" }}
      >
        <MoreVerticalIcon />
      </IconButton>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: isRtl ? "left" : "right" }}
        transformOrigin={{ vertical: "top", horizontal: isRtl ? "left" : "right" }}
        sx={{ zIndex: (theme) => theme.zIndex.modal + 20 }}
        PaperProps={{
          sx: (theme) => ({
            borderRadius: "10px",
            boxShadow: `0 4px 16px ${alpha(theme.palette.text.primary, 0.12)}`,
            minWidth: 160,
          }),
        }}
      >
        {actions.map((action) => (
          <MenuItem
            key={action.key}
            onClick={() => runAction(action)}
            sx={{ gap: "8px" }}
          >
            <ListItemIcon
              sx={{ minWidth: "auto", color: action.color ?? "neutral.500" }}
            >
              <i
                className={`fi ${action.icon}`}
                style={{ fontSize: "16px", display: "flex" }}
              />
            </ListItemIcon>
            <Typography sx={{ fontSize: "14px", color: action.color }}>
              {t(action.label)}
            </Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

const HighlightCard = ({ tone, label, item, timeFormat, onOpen, actions }) => {
  const { t } = useTranslation();
  const itemActions = getItemActions(item, actions);
  return (
    <Stack
      sx={(theme) => ({
        gap: cardGap,
        p: cardPadding,
        borderRadius: "8px",
        backgroundColor: HIGHLIGHT_TONES[tone].background(theme),
      })}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ gap: "10px" }}
      >
        <Typography
          sx={(theme) => ({
            ...cardLabelSx,
            color: HIGHLIGHT_TONES[tone].label(theme),
          })}
        >
          {label}
        </Typography>
        {canViewDetails(item) ? (
          <IconButton
            onClick={() => onOpen(item)}
            aria-label={t("View Details")}
            sx={{ ...iconButtonSx, borderRadius: "9999px", color: "text.info" }}
          >
            <ArrowCircleRightIcon />
          </IconButton>
        ) : itemActions.length > 0 ? (
          <OrderActionsMenu item={item} actions={itemActions} />
        ) : (
          <Box sx={iconButtonSx} />
        )}
      </Stack>
      <OrderInfo item={item} timeFormat={timeFormat} />
    </Stack>
  );
};

const OrderRow = ({ item, timeFormat, actions, label }) => {
  const itemActions = getItemActions(item, actions);

  const moreButton = itemActions.length > 0 && (
    <OrderActionsMenu item={item} actions={itemActions} />
  );

  return (
    <Stack
      direction={label ? "column" : "row"}
      alignItems={label ? "stretch" : "center"}
      sx={{
        gap: label ? cardGap : "12px",
        p: cardPadding,
        borderRadius: "8px",
        backgroundColor: "background.default",
      }}
    >
      {label && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ gap: "10px" }}
        >
          <Typography sx={{ ...cardLabelSx, color: "text.secondary" }}>
            {label}
          </Typography>
          {moreButton || <Box sx={iconButtonSx} />}
        </Stack>
      )}
      <OrderInfo
        item={item}
        timeFormat={timeFormat}
        showStatus={isCanceled(item) || isCompleted(item)}
      />
      {item?.module_type === "pharmacy" && item?.order_attachment_full_url && (
        <PrescriptionAttachmentCard
          mode="view"
          images={item.order_attachment_full_url}
          deliveryInstruction={item?.delivery_instruction}
        />
      )}
      {!label && moreButton}
    </Stack>
  );
};

export const OrderListSection = ({ title, tone, items, timeFormat, actions }) => (
  <Stack sx={{ gap: "12px" }}>
    <Typography
      sx={{
        fontSize: { xs: "16px", md: "18px" },
        fontWeight: 700,
        lineHeight: { xs: "18px", md: "20px" },
        letterSpacing: "-0.03em",
        color: "neutral.1050",
      }}
    >
      {title}
    </Typography>
    {items.map((item) => (
      <OrderCard
        key={item.id}
        tone={tone}
        item={item}
        timeFormat={timeFormat}
        actions={actions}
      />
    ))}
  </Stack>
);

const OrderCard = ({ tone, ...cardProps }) =>
  HIGHLIGHT_TONES[tone] ? (
    <HighlightCard tone={tone} {...cardProps} />
  ) : (
    <OrderRow {...cardProps} />
  );

export default OrderCard;
