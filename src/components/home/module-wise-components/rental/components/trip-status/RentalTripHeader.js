import { IconButton, Stack, Typography, useTheme } from "@mui/material";
import { CustomStackFullWidth } from "styled-components/CustomStyles.style";
import StatusBadge from "components/common/StatusBadge";
import dayjs from "dayjs";
import { t } from "i18next";
import { useRouter } from "next/router";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { useRentalModuleId } from "../utils/useRentalModuleId";

const capitalizeText = (text) => {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const RentalTripHeader = ({ tripDetails, activityStatus }) => {
  const theme = useTheme();
  const router = useRouter();
  const isLoggedIn = useIsLoggedIn();
  const rentalModuleId = useRentalModuleId();

  const goBack = () => {
    // Straight to the list, not through history: the previous entry can be
    // checkout or a payment gateway's return. A guest has no list to go to.
    if (!isLoggedIn && window.history.length > 1) {
      router.back();
      return;
    }
    const orderTabModule = router.query.orderTabModule ?? rentalModuleId;
    router.push({
      pathname: "/profile",
      query: {
        page: "my-orders",
        ...(orderTabModule ? { orderTabModule } : {}),
        ...(router.query.orderTab ? { orderTab: router.query.orderTab } : {}),
      },
    });
  };

  return (
    <CustomStackFullWidth
      alignItems="center"
      justifyContent="space-between"
      direction="row"
      padding={{
        xs: "16px 16px 12px 16px",
        sm: "30px 20px 0 25px",
        md: "30px 20px 0 25px",
      }}
      rowGap="10px"
      flexWrap="wrap"
    >
      <Stack
        direction="row"
        alignItems="center"
        gap="4px"
        onClick={goBack}
        sx={{
          cursor: "pointer",
          width: "100%",
          // Below `md` the page's mobile header has the back arrow.
          display: { xs: "none", md: "flex" },
        }}
      >
        <IconButton
          size="small"
          sx={{ p: "2px", color: theme.palette.text.link }}
        >
          <i
            className="fi fi-rr-arrow-small-left"
            style={{ fontSize: "18px", lineHeight: 1, display: "flex" }}
          />
        </IconButton>
        <Typography
          sx={{
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: 600,
            color: theme.palette.text.link,
            lineHeight: 1.2,
          }}
        >
          {t("Back to List")}
        </Typography>
      </Stack>

      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "flex-end" }}
        gap="8px"
        flexWrap="wrap"
        width="100%"
      >
        <Stack spacing={{ xs: 1, md: 1 }} flexGrow="1" sx={{ minWidth: 0 }}>
          <Stack direction="row" alignItems="center" flexWrap="wrap" gap="8px">
            <Typography
              component="h1"
              sx={{
                fontSize: { xs: "18px", md: "24px" },
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: { xs: "-0.54px", md: "-1.2px" },
                color: theme.palette.neutral[1050],
              }}
            >
              {`${t("Trip")} #${tripDetails?.id ?? ""}`}
            </Typography>
            <StatusBadge
              // Match the trip list: confirmed trips display as Accepted.
              status={
                activityStatus === "confirmed" ? "accepted" : activityStatus
              }
              label={
                activityStatus === "confirmed"
                  ? t("Accepted")
                  : t(capitalizeText(activityStatus))
              }
            />
          </Stack>

          <Typography
            fontSize={{ xs: "11px", md: "12px" }}
            fontWeight="500"
            color={theme.palette.neutral[500]}
            sx={{ display: { xs: "block", md: "none" } }}
          >
            {t("Trip Date:")}
            <Typography
              component="span"
              fontSize={{ xs: "11px", md: "12px" }}
              fontWeight="600"
              marginLeft="5px"
              color={theme.palette.neutral[700]}
            >
              {tripDetails?.created_at
                ? dayjs(tripDetails.created_at).format("DD MMM, YYYY")
                : "--"}
            </Typography>
          </Typography>
        </Stack>

        <Stack
          alignItems="flex-end"
          spacing={0.5}
          sx={{ display: { xs: "none", md: "flex" }, whiteSpace: "nowrap" }}
        >
          <Typography
            fontSize="14px"
            fontWeight="400"
            color={theme.palette.neutral[500]}
            lineHeight={1.2}
          >
            {t("Booking Placed")}
          </Typography>
          <Typography
            fontSize="16px"
            fontWeight="700"
            color={theme.palette.neutral[1050]}
            lineHeight={1.1}
          >
            {tripDetails?.created_at
              ? dayjs(tripDetails.created_at).format("D MMM, YYYY h:mm A")
              : "--"}
          </Typography>
        </Stack>
      </Stack>
    </CustomStackFullWidth>
  );
};

export default RentalTripHeader;
