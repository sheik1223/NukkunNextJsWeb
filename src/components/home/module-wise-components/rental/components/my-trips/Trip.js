import {
  Box,
  Button,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { CustomPaperBigCard } from "styled-components/CustomStyles.style";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { setDeliveryManInfoByDispatch } from "redux/slices/searchFilter";
import StatusBadge from "components/common/StatusBadge";
import CustomImageContainer from "components/CustomImageContainer";
import CustomFormatedDateTime from "components/date/CustomFormatedDateTime";
import { useGetProviderDetails } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/provider/useGetProviderDetails";

export const CustomPaper = styled(CustomPaperBigCard)(({ theme }) => ({
  padding: "10px",
  backgroundColor: "transparent",
  boxShadow: "none",
}));

const RUNNING_STATUSES = ["pending", "confirmed", "ongoing", "payment_failed"];

const Trip = ({ order }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useDispatch();
  const { modules, configData } = useSelector((state) => state.configData);
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const status = order?.trip_status ?? "";
  const isRunning = RUNNING_STATUSES.includes(status);

  // When this card is shown inside the orders rental tab, forward the rental
  // module id so the trip-status page's back button can return to that exact
  // list + tab. Resolve from the URL first, then fall back to the rental module.
  const rentalModuleId =
    router.query.orderTabModule ??
    modules?.find((m) => m.module_type === "rental")?.id;

  // The trip list does not always carry the provider's logo; then it is looked
  // up from the provider (one request per provider, shared by its rows).
  const listedLogo = order?.provider?.logo_full_url;
  const { data: providerDetails } = useGetProviderDetails(
    order?.provider?.id,
    undefined,
    !listedLogo,
    rentalModuleId
  );
  const providerLogo = listedLogo || providerDetails?.logo_full_url;
  const tripStatusTarget = {
    pathname: "/profile",
    query: {
      page: "my-orders",
      orderId: order?.id,
      ...(rentalModuleId ? { orderTabModule: rentalModuleId } : {}),
      ...(router.query.orderTab ? { orderTab: router.query.orderTab } : {}),
    },
  };

  const goToDetails = () => {
    router.push(tripStatusTarget);
  };

  const handleTrack = (e) => {
    e?.stopPropagation?.();
    if (order?.delivery_man) dispatch(setDeliveryManInfoByDispatch(order.delivery_man));
    router.push(tripStatusTarget);
  };

  // Phones follow Figma 5506-129223; wider screens keep their own copy and date.
  const actionLabel = isMobile
    ? t("Details")
    : isRunning
    ? t("Track Order")
    : t("View Details");
  const mobileDate = dayjs(order?.created_at).format(
    configData?.timeformat === "12"
      ? "D MMM YYYY, h:mm A"
      : "D MMM YYYY, HH:mm"
  );

  return (
    <Box
      onClick={goToDetails}
      sx={{
        cursor: "pointer",
        display: "grid",
        gridTemplateColumns: { xs: "1fr auto", md: "2fr 2fr 1fr 1fr" },
        gridTemplateAreas: {
          xs: `"col1 col1" "col2 col2" "col3 col4"`,
          md: `"col1 col2 col3 col4"`,
        },
        columnGap: "16px",
        rowGap: { xs: "8px", md: "16px" },
        alignItems: "center",
        width: "100%",
      }}
    >
      {/* Col 1: Provider image + Trip # + Status */}
      <Stack spacing={isMobile ? "4px" : "6px"} sx={{ minWidth: 0, gridArea: "col1" }}>
        <Stack direction="row" alignItems="center" gap={{ xs: "8px", md: "10px" }}>
          <Box
            sx={{
              width: { xs: 40, md: 52 },
              height: { xs: 40, md: 52 },
              borderRadius: "8px",
              overflow: "hidden",
              flexShrink: 0,
              border: "1px solid",
              borderColor: { xs: "customColor.tagBg", md: "divider" },
              backgroundColor: { xs: "background.paper", md: "background.secondary" },
            }}
          >
            <CustomImageContainer
              src={providerLogo}
              width="52px"
              height="52px"
              smWidth="40px"
              smHeight="40px"
              objectfit="cover"
            />
          </Box>
          <Stack spacing="4px" sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: { xs: "16px", md: "18px" },
                fontWeight: 700,
                color: "neutral.1050",
                lineHeight: 1.1,
                letterSpacing: { xs: "-0.48px", md: "-0.54px" },
                textTransform: { xs: "capitalize", md: "none" },
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {order?.provider?.name}
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              gap="8px"
              flexWrap="wrap"
              sx={{ pb: { xs: "2px", md: 0 } }}
            >
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: 400,
                  color: { xs: "customColor.textDefaultSecondary", md: "neutral.500" },
                  lineHeight: 1.3,
                  whiteSpace: "nowrap",
                }}
              >
                {t("Order")} #{order?.id}
              </Typography>
              <StatusBadge
                // Same name and green style as the trip details header.
                status={status === "confirmed" ? "accepted" : status}
                label={
                  status === "confirmed"
                    ? t("Accepted")
                    : t(status.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()))
                }
              />
            </Stack>
          </Stack>
        </Stack>
      </Stack>

      {/* Col 2: Vehicles + date */}
      <Stack spacing="4px" sx={{ minWidth: 0, gridArea: "col2", mb: { xs: "-4px", md: 0 } }}>
        {order?.trip_type !== "rental" && (
          <Typography
            sx={{
              fontSize: { xs: "12px", md: "14px" },
              fontWeight: 400,
              color: { xs: "customColor.textDefaultSecondary", md: "neutral.500" },
              lineHeight: { xs: 1.2, md: 1.3 },
              letterSpacing: { xs: "-0.36px", md: "normal" },
            }}
          >
            {order?.quantity} {t(order?.quantity === 1 ? "Vehicle" : "Vehicles")}
          </Typography>
        )}
        <Typography
          sx={{
            fontSize: { xs: "12px", md: "13px" },
            color: { xs: "customColor.textDefaultSecondary", md: "neutral.500" },
            lineHeight: { xs: 1.2, md: 1.3 },
            letterSpacing: { xs: "-0.36px", md: "normal" },
          }}
        >
          {isMobile ? mobileDate : <CustomFormatedDateTime date={order?.created_at} />}
        </Typography>
      </Stack>

      {/* Col 3: Amount */}
      <Box
        sx={{
          minWidth: 0,
          gridArea: "col3",
          display: "flex",
          alignItems: "center",
          justifyContent: { xs: "flex-start", md: "flex-end" },
        }}
      >
        <Typography
          sx={{
            fontSize: { xs: "18px", md: "20px" },
            fontWeight: 700,
            color: "neutral.1050",
            lineHeight: 1.1,
            letterSpacing: { xs: "-0.54px", md: "-0.6px" },
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {getAmountWithSign(order?.trip_amount)}
        </Typography>
      </Box>

      {/* Col 4: Action button */}
      <Box
        sx={{
          gridArea: "col4",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="contained"
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            isRunning ? handleTrack(e) : goToDetails();
          }}
          sx={{
            height: "36px",
            px: "16px",
            borderRadius: "8px",
            textTransform: "none",
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: "-0.42px",
            flexShrink: 0,
            boxShadow: "none",
            "&:hover": { boxShadow: "none" },
          }}
        >
          {actionLabel}
        </Button>
      </Box>
    </Box>
  );
};

export default Trip;
