import { memo, useState } from "react";
import { Box, Stack, Typography, useTheme } from "@mui/material";
import { t } from "i18next";
import { useDispatch } from "react-redux";
import { getLanguage } from "helper-functions/getLanguage";
import PrescriptionOrderDrawer from "./PrescriptionOrderDrawer";
import { getToken } from "helper-functions/getToken";
import { toast } from "react-hot-toast";
import useGetPrescriptionRequestList from "api-manage/hooks/react-query/order/useGetPrescriptionRequestList";
import { setOpenSignInModal } from "redux/slices/utils";

const PrescriptionOrderSection = memo(({ onUploadClick, onReviewClick }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const isRTL = getLanguage() === "rtl";
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const token = getToken();

  const { data: requestListData } = useGetPrescriptionRequestList(
    1,
    !!token,
  );

  const reviewCount = requestListData?.total_size ?? 0;

  const handleUploadClick = () => {
    if (!token) {
      toast.error(t("Please login to use this feature"), {
        id: "PrescriptionOrderSection",
      });
      dispatch(setOpenSignInModal(true));
      return;
    }
    setUploadDrawerOpen(true);
    onUploadClick?.();
  };

  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        mx: "auto",
        borderRadius: "16px",
        "@media (max-width:600px)": {
          borderRadius: 0,
        },
        backgroundColor: (theme) => theme.palette.background.paper,
        backgroundImage: "url(/static/pharmacy/prescription-bg-shape.png)",
        backgroundRepeat: "no-repeat",
        backgroundPosition: isRTL ? "right" : "left",
        backgroundSize: "254px 254px",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "flex-start", md: "center" },
        justifyContent: "center",
        gap: { xs: "14px", md: "48px" },
        p: { xs: "16px", md: "32px" },
      }}
    >
      <Stack
        sx={{
          flex: 1,
          minWidth: 0,
          gap: { xs: "12px", md: "20px" },
          position: "relative",
        }}
      >
        <Stack sx={{ gap: "2px" }}>
          <Typography
            sx={{
              fontSize: { xs: "17px", md: "24px" },
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: { xs: "-0.51px", md: "-1.2px" },
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Prescription Order")}
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: "13px", md: "16px" },
              lineHeight: 1.3,
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {t("Easily upload your prescription and get fastest medicines.")}
          </Typography>
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          flexWrap={{ xs: "nowrap", md: "wrap" }}
          sx={{ gap: { xs: "8px", md: "16px" }, minWidth: 0, width: "100%" }}
        >
          <Box
            component="button"
            type="button"
            onClick={handleUploadClick}
            sx={{
              height: { xs: "36px", md: "44px" },
              px: { xs: "12px", md: "20px" },
              border: 0,
              borderRadius: "8px",
              cursor: "pointer",
              backgroundColor: (theme) => theme.palette.primary.main,
              fontFamily: "inherit",
              fontSize: { xs: "13px", md: "16px" },
              fontWeight: 700,
              letterSpacing: "-0.48px",
              lineHeight: 1.1,
              color: (theme) => theme.palette.primary.contrastText,
              textTransform: "capitalize",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {t("Upload Prescription")}
          </Box>

          {reviewCount > 0 && token ? (
            <Stack
              direction="row"
              alignItems="center"
              onClick={onReviewClick}
              sx={{
                gap: { xs: "6px", md: "8px" },
                p: { xs: "6px", md: "8px" },
                borderRadius: "8px",
                backgroundColor: (theme) => theme.palette.warning.light,
                cursor: onReviewClick ? "pointer" : "default",
                minWidth: 0,
                flex: { xs: "1 1 auto", md: "0 0 auto" },
                overflow: "hidden",
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                sx={{
                  gap: { xs: "6px", md: "8px" },
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{
                    width: { xs: "24px", md: "28px" },
                    height: { xs: "24px", md: "28px" },
                    borderRadius: "4px",
                    flexShrink: 0,
                    backgroundColor: (theme) => theme.palette.background.paper,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "16px" },
                      fontWeight: 700,
                      letterSpacing: "-0.48px",
                      lineHeight: 1.1,
                      color: (theme) => theme.palette.neutral[1050],
                    }}
                  >
                    {reviewCount}
                  </Typography>
                </Stack>
                <Typography
                  sx={{
                    display: "none",
                    "@media (max-width:360px)": { display: "block" },
                    fontSize: "12px",
                    letterSpacing: "-0.48px",
                    lineHeight: 1.1,
                    color: (theme) =>
                      theme.palette.getContrastText(
                        theme.palette.warning.light,
                      ),
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {t("Prescription")}
                </Typography>
                <Typography
                  sx={{
                    display: "block",
                    "@media (max-width:360px)": { display: "none" },
                    fontSize: { xs: "12px", md: "16px" },
                    letterSpacing: "-0.48px",
                    lineHeight: 1.1,
                    color: (theme) =>
                      theme.palette.getContrastText(
                        theme.palette.warning.light,
                      ),
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {t("Prescription under review")}
                </Typography>
              </Stack>
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: { xs: "24px", md: "28px" },
                  height: { xs: "24px", md: "28px" },
                  borderRadius: "50%",
                  flexShrink: 0,
                  display: { xs: "none", sm: "flex" },
                }}
              >
                <i
                  className="fi fi-rr-angle-small-right"
                  style={{
                    display: "flex",
                    lineHeight: 1,
                    fontSize: "16px",
                    color: theme.palette.getContrastText(
                      theme.palette.warning.light,
                    ),
                  }}
                />
              </Stack>
            </Stack>
          ) : null}
        </Stack>
      </Stack>

      <Box
        component="img"
        src="/static/pharmacy/prescription-steps.png"
        alt=""
        sx={{
          display: { xs: "none", md: "block" },
          width: "304px",
          maxWidth: "100%",
          height: "80px",
          flexShrink: 0,
        }}
      />

      <PrescriptionOrderDrawer
        mode="any_store"
        open={uploadDrawerOpen}
        onClose={() => setUploadDrawerOpen(false)}
      />
    </Box>
  );
});

export default PrescriptionOrderSection;
