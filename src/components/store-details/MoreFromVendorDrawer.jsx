import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloseIcon from "@mui/icons-material/HighlightOff";
import StarIcon from "@mui/icons-material/Star";
import {
  Box,
  IconButton,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import VerifiedStoreBadge from "components/cards/VerifiedStoreBadge";
import CustomSideDrawer from "components/side-drawer/CustomSideDrawer";
import { handleStoreRedirect } from "helper-functions/handleStoreRedirect";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";

const Divider = () => (
  <Box sx={{ width: "1px", height: "10px", backgroundColor: "divider" }} />
);

const openingLabel = (moduleType, t) => {
  if (moduleType === ModuleTypes.FOOD) return t("Opening restaurant...");
  if (moduleType === ModuleTypes.SERVICE) return t("Opening provider...");
  return t("Opening store...");
};

const StoreRow = ({ store, onClick }) => {
  const clusters = [];

  if (store.ratingCount > 0) {
    clusters.push(
      <Stack key="rating" direction="row" alignItems="center" gap="2px">
        <StarIcon sx={{ fontSize: "12px", color: "warning.main" }} />
        <Typography sx={{ fontSize: "12px", color: "text.primary" }}>
          {store.rating}
        </Typography>
        <Typography sx={{ fontSize: "12px", color: "neutral.400" }}>
          ({store.ratingCount})
        </Typography>
      </Stack>,
    );
  }

  if (store.deliveryTime) {
    clusters.push(
      <Stack key="time" direction="row" alignItems="center" gap="4px">
        <AccessTimeIcon sx={{ fontSize: "12px", color: "neutral.600" }} />
        <Typography sx={{ fontSize: "12px", color: "neutral.700" }}>
          {store.deliveryTime}
        </Typography>
        {store.distanceKm !== null && (
          <Typography sx={{ fontSize: "12px", color: "neutral.400" }}>
            ({store.distanceKm} km)
          </Typography>
        )}
      </Stack>,
    );
  }

  return (
    <Stack
      direction="row"
      alignItems="center"
      gap="12px"
      onClick={onClick}
      sx={{
        position: "relative",
        p: "12px",
        borderRadius: "12px",
        cursor: "pointer",
        backgroundColor: "background.paper",
        transition: "box-shadow .18s ease",
        "&:hover": {
          boxShadow: (theme) =>
            `0 2px 8px ${alpha(theme.palette.neutral[1000], 0.08)}`,
        },
      }}
    >
      <CustomImageContainer
        src={store.logoUrl}
        width="60px"
        height="60px"
        maxWidth="60px"
        borderRadius="8px"
        loading="lazy"
      />

      <Stack sx={{ minWidth: 0, flex: 1, gap: "4px" }}>
        <Stack
          direction="row"
          alignItems="center"
          gap="2px"
          sx={{ minWidth: 0 }}
        >
          <Typography
            noWrap
            sx={{ fontSize: "16px", fontWeight: 700, color: "text.primary" }}
          >
            {store.name}
          </Typography>
          {store.verifiedSeller && (
            <VerifiedStoreBadge
              verified={store.verifiedSeller}
              fontSize="14px"
            />
          )}
        </Stack>

        {store.categories.length > 0 && (
          <Typography noWrap sx={{ fontSize: "12px", color: "text.secondary" }}>
            {store.categories.join(", ")}
          </Typography>
        )}

        {clusters.length > 0 && (
          <Stack direction="row" alignItems="center" gap="8px" flexWrap="wrap">
            {clusters.map((cluster, index) => (
              <Fragment key={index}>
                {index > 0 && <Divider />}
                {cluster}
              </Fragment>
            ))}
          </Stack>
        )}
      </Stack>

      {store.isCurrent && (
        <CheckCircleIcon
          sx={{
            position: "absolute",
            top: "10px",
            right: "10px",
            fontSize: "22px",
            color: "success.main",
          }}
        />
      )}
    </Stack>
  );
};

const MoreFromVendorDrawer = ({ open, onClose, view, isLoading }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isRental = getCurrentModuleType() === ModuleTypes.RENTAL;

  const { vendor, stores, total } = view;

  const goToStore = (store) => {
    if (store.isCurrent) return;

    const toastId = toast.loading(openingLabel(store.moduleType, t), {
      duration: 8000,
      style: {
        borderRadius: "10px",
        padding: "10px 16px",
        fontSize: "14px",
        fontWeight: 500,
        color: theme.palette.text.primary,
        backgroundColor: theme.palette.background.paper,
        boxShadow: `0 4px 20px ${alpha(theme.palette.neutral[1000], 0.12)}`,
      },
      iconTheme: {
        primary: theme.palette.primary.main,
        secondary: alpha(theme.palette.primary.main, 0.2),
      },
    });

    const dismiss = () => {
      toast.dismiss(toastId);
      router.events.off("routeChangeComplete", dismiss);
      router.events.off("routeChangeError", dismiss);
    };
    router.events.on("routeChangeComplete", dismiss);
    router.events.on("routeChangeError", dismiss);

    onClose?.();
    handleStoreRedirect(
      { id: store.id, slug: store.slug },
      router,
      store.moduleId,
    );
  };

  return (
    <CustomSideDrawer
      anchor={isMobile ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      width="100%"
      maxWidth={isMobile ? "100%" : "460px"}
      height={isMobile ? "85vh" : "100%"}
      borderRadius={isMobile ? "16px 16px 0 0" : undefined}
    >
      <Stack
        width="100%"
        height="100%"
        sx={{ backgroundColor: "background.paper" }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ p: "16px 20px" }}
        >
          <Typography
            sx={{ fontSize: "19px", fontWeight: 700, color: "neutral.1050" }}
          >
            {t(isRental ? "More from same Provider" : "More from same Vendor")}
          </Typography>
          <IconButton onClick={onClose} sx={{ p: "4px", color: "neutral.500" }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <Stack sx={{ flex: 1, overflowY: "auto", pb: "20px" }}>
          {isLoading ? (
            <Stack sx={{ p: "20px", gap: "12px" }}>
              <Skeleton
                variant="circular"
                width={80}
                height={80}
                sx={{ alignSelf: "center" }}
              />
              <Skeleton
                variant="text"
                width="50%"
                height={30}
                sx={{ alignSelf: "center" }}
              />
              {[...Array(4)].map((_, i) => (
                <Skeleton
                  key={i}
                  variant="rectangular"
                  height={84}
                  sx={{ borderRadius: "12px" }}
                />
              ))}
            </Stack>
          ) : (
            <>
              {vendor && (
                <Stack
                  alignItems="center"
                  sx={{ gap: "6px", px: "20px", pt: "8px", pb: "20px" }}
                >
                  <CustomImageContainer
                    src={vendor.imageUrl}
                    alt={vendor.name}
                    width="80px"
                    height="80px"
                    maxWidth="80px"
                    borderRadius="50%"
                  />
                  <Typography
                    sx={{
                      fontSize: "20px",
                      fontWeight: 700,
                      color: "neutral.1050",
                    }}
                  >
                    {vendor.name}
                  </Typography>
                  {(vendor.phone || vendor.email) && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap="8px"
                      flexWrap="wrap"
                      justifyContent="center"
                      sx={{ width: "100%", maxWidth: "100%", px: "8px" }}
                    >
                      {vendor.phone && (
                        <Typography
                          sx={{
                            fontSize: "13.5px",
                            color: "neutral.600",
                            wordBreak: "break-word",
                          }}
                        >
                          {vendor.phone}
                        </Typography>
                      )}
                      {vendor.phone && vendor.email && (
                        <Box sx={{ color: "divider" }}>|</Box>
                      )}
                      {vendor.email && (
                        <Typography
                          sx={{
                            fontSize: "13.5px",
                            color: "neutral.600",
                            wordBreak: "break-word",
                            maxWidth: "100%",
                          }}
                        >
                          {vendor.email}
                        </Typography>
                      )}
                    </Stack>
                  )}
                  {vendor.address && (
                    <Typography
                      sx={{
                        fontSize: "13.5px",
                        color: "neutral.600",
                        textAlign: "center",
                        wordBreak: "break-word",
                        maxWidth: "100%",
                        px: "8px",
                      }}
                    >
                      {vendor.address}
                    </Typography>
                  )}
                </Stack>
              )}

              <Box sx={{ px: "16px", pt: "16px" }}>
                <Stack
                  sx={{
                    gap: "12px",
                    p: "16px",
                    borderRadius: "14px",
                    backgroundColor: "background.secondary",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "16px",
                      fontWeight: 700,
                      color: "neutral.1050",
                    }}
                  >
                    {t(isRental ? "Provider List" : "Store List")} ({total})
                  </Typography>

                  {stores.length ? (
                    stores.map((store) => (
                      <StoreRow
                        key={store.id}
                        store={store}
                        onClick={() => goToStore(store)}
                      />
                    ))
                  ) : (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ py: "20px", textAlign: "center" }}
                    >
                      {t("No stores found")}
                    </Typography>
                  )}
                </Stack>
              </Box>
            </>
          )}
        </Stack>
      </Stack>
    </CustomSideDrawer>
  );
};

export default MoreFromVendorDrawer;
