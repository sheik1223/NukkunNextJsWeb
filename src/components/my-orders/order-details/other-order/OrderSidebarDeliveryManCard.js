import { Box, IconButton, Stack, Typography } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { useRouter } from "next/router";
import { hasChatAndReview } from "./StoreDetails";

const OrderSidebarDeliveryManCard = ({
  deliveryManData,
  storeData,
  t,
  title,
  allowChatWithoutStore,
}) => {
  const router = useRouter();
  const isLoggedIn = useIsLoggedIn();

  if (!deliveryManData) return null;

  const handleChatClick = () => {
    router.push({
      pathname: "/profile",
      query: {
        page: "inbox",
        type: "delivery_man",
        id: deliveryManData?.id,
        routeName: "delivery_man_id",
        chatFrom: "true",
        deliveryman_name: deliveryManData?.f_name,
        deliveryManData_image: deliveryManData?.image_full_url,
      },
    });
  };

  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
        borderRadius: "8px",
        p: "16px 20px",
        mb: { xs: 2, md: 2.5 },
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: 1.5,
        }}
      >
        {title ?? t("Delivery Man")}
      </Typography>

      <Stack direction="row" alignItems="center" spacing={1}>
        <Box
          sx={{
            border: (theme) => `1px solid ${theme.palette.divider}`,
            borderRadius: "6px",
            overflow: "hidden",
            flexShrink: 0,
            width: "46px",
            height: "46px",
          }}
        >
          <CustomImageContainer
            src={deliveryManData?.image_full_url}
            width="46px"
            height="46px"
            objectfit="cover"
          />
        </Box>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "4px",
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.42px",
              textTransform: "capitalize",
              color: (theme) => theme.palette.neutral[1050],
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {deliveryManData?.name ? deliveryManData?.name : deliveryManData?.f_name}
          </Typography>
          {deliveryManData?.phone && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: 1.2,
                letterSpacing: "-0.42px",
                color: (theme) => theme.palette.customColor.textSecondary,
              }}
            >
              {deliveryManData?.phone}
            </Typography>
          )}
        </Box>
        {isLoggedIn &&
        (allowChatWithoutStore ||
          hasChatAndReview(storeData)?.isChat === 1) ? (
          <IconButton
            size="small"
            onClick={handleChatClick}
            sx={{
              width: "36px",
              height: "36px",
              alignSelf: "center",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            <i
              className="fi fi-rr-messages"
              style={{ display: "flex", lineHeight: 1, fontSize: "16px" }}
            />
          </IconButton>
        ) : null}
      </Stack>
    </Box>
  );
};

export default OrderSidebarDeliveryManCard;
