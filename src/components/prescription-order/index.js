import {
  alpha,
  Box,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import useGetPrescriptionRequestList from "api-manage/hooks/react-query/order/useGetPrescriptionRequestList";
import PrescriptionOrderList from "./partials/PrescriptionOrderList";
import { mapPrescriptionRequest } from "./partials/mapPrescriptionRequest";
import { scrollPageToTop } from "hooks/useScrollDirection";

const PrescriptionOrdersPage = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { modules } = useSelector((state) => state.configData);
  const [offset, setOffset] = useState(1);
  const prevOffsetRef = useRef(offset);

  const { data: requestListData, isLoading, isFetching } =
    useGetPrescriptionRequestList(offset);

  const orders = useMemo(
    () => (requestListData?.requests || []).map(mapPrescriptionRequest),
    [requestListData],
  );

  useEffect(() => {
    if (prevOffsetRef.current !== offset && !isFetching) {
      scrollPageToTop();
    }
    if (!isFetching) {
      prevOffsetRef.current = offset;
    }
  }, [offset, isFetching]);

  const pharmacyModule = modules?.find((m) => m?.module_type === "pharmacy");
  const tabLabel = pharmacyModule?.module_name ?? t("Pharmacy");

  const cardShadow = `0px 1px 4px ${alpha(
    theme.palette.text.primary,
    0.1
  )}, 0px 1px 4px ${alpha(theme.palette.text.primary, 0.05)}`;

  return (
    <Box sx={{ backgroundColor: "background.default" }}>
      {isMobile ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "background.paper",
            px: "16px",
            py: "12px",
          }}
        >
          <Box
            sx={{
              px: "12px",
              py: "8px",
              borderRadius: "6px",
              backgroundColor: "primary.main",
            }}
          >
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.48px",
                color: "whiteContainer.main",
                whiteSpace: "nowrap",
                textTransform: "capitalize",
              }}
            >
              {tabLabel}
            </Typography>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            clipPath: "inset(-20px -20px 0 -20px)",
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              minWidth: "100px",
              px: "24px",
              py: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "background.paper",
              borderRadius: "16px 16px 0 0",
              boxShadow: cardShadow,
            }}
          >
            <Typography
              sx={{
                fontSize: "18px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.54px",
                color: "neutral.1050",
                whiteSpace: "nowrap",
              }}
            >
              {tabLabel}
            </Typography>
          </Box>
        </Box>
      )}

      {/* ── Content card ── */}
      <Box
        sx={{
          p: { xs: 2, md: 3 },
          backgroundColor: "background.paper",
          borderRadius: { xs: 0, md: "0 16px 16px 16px" },
          boxShadow: { xs: "none", md: cardShadow },
          position: "relative",
          zIndex: 0,
        }}
      >
        <PrescriptionOrderList
          orders={orders}
          isLoading={isLoading}
          totalSize={requestListData?.total_size}
          offset={offset}
          setOffset={setOffset}
        />
      </Box>
    </Box>
  );
};

export default PrescriptionOrdersPage;
