import { Paper, Stack, styled, Typography, alpha } from "@mui/material";
import { toast } from "react-hot-toast";
import NotificationsActiveRoundedIcon from "@mui/icons-material/NotificationsActiveRounded";
import { t } from "i18next";

export const CustomPaperRefer = styled(Paper)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: "16px 20px",
  borderRadius: "12px",
  gap: "18px",
  maxWidth: "375px",
  border: `1px solid ${alpha(theme.palette.text.primary, 0.08)}`,
  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.08)",

  [theme.breakpoints.down("md")]: {
    width: "350px",
  },
  [theme.breakpoints.down("sm")]: {
    width: "301px",
  },
}));

export const CustomToast = ({ title, description, icon, onClick, toastId }) => (
  <CustomPaperRefer>
    <Stack
      direction="row"
      alignItems="center"
      gap="14px"
      sx={{ cursor: onClick ? "pointer" : "default", flex: 1, minWidth: 0 }}
      onClick={() => {
        onClick?.();
        toast.dismiss(toastId);
      }}
    >
      {icon && (
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            flexShrink: 0,
            backgroundColor: (t) => `${t.palette.primary.main}1a`,
            color: "primary.main",
          }}
        >
          {icon}
        </Stack>
      )}
      <Stack gap="4px" sx={{ minWidth: 0 }}>
        <Typography fontSize="14px" fontWeight={700} sx={{ color: "primary.main" }}>
          {t(title)}
        </Typography>
        {description && (
          <Typography
            fontSize="12px"
            sx={{ width: "100%", maxWidth: "283px", color: "text.secondary" }}
          >
            {t(description)}
          </Typography>
        )}
      </Stack>
    </Stack>
  </CustomPaperRefer>
);

// Same visual treatment regardless of transport (Firebase or Reverb) - the
// recipient shouldn't be able to tell which one delivered a given notification.
export const showOrderStatusNotificationToast = (notification, router) => {
  const clickHandler = () => {
    if (notification.type === "order_status") {
      router.push(
        `/profile?orderId=${notification.order_id}&page=my-orders`,
        undefined,
        { shallow: true },
      );
    } else if (notification.type === "message") {
      router.push(
        {
          pathname: "/profile",
          query: {
            page: "inbox",
            conversationId: notification?.conversation_id,
            type: notification.sender_type,
            chatFrom: "true",
          },
        },
        undefined,
        { shallow: true },
      );
    }
  };

  toast.custom(
    (customToast) => (
      <CustomToast
        toastId={customToast.id}
        title={notification?.title}
        description={notification?.body}
        icon={<NotificationsActiveRoundedIcon sx={{ fontSize: 20 }} />}
        onClick={clickHandler}
      />
    ),
    {
      position: "top-center",
      duration: 5000,
    },
  );
};

// Dedicated chat-message toast (separate from showOrderStatusNotificationToast
// so it carries a chat-specific icon) - shared between the Firebase and Pusher
// chat paths so a new message looks identical regardless of which transport
// delivered it.
export const showChatMessageToast = ({
  senderName,
  conversationId,
  senderType,
  router,
}) => {
  const clickHandler = () => {
    router.push(
      {
        pathname: "/profile",
        query: {
          page: "inbox",
          conversationId,
          type: senderType,
          chatFrom: "true",
        },
      },
      undefined,
      { shallow: true },
    );
  };

  toast.custom(
    (customToast) => (
      <CustomToast
        toastId={customToast.id}
        title={
          senderName
            ? `You have a new message from ${senderName}`
            : "You have a new message"
        }
        icon={
          <i
            className="fi fi-rr-comment-alt-dots"
            style={{ fontSize: 18, display: "flex", lineHeight: 1 }}
          />
        }
        onClick={clickHandler}
      />
    ),
    {
      position: "top-center",
      duration: 5000,
    },
  );
};
