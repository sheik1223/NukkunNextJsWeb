import { Box, IconButton, Menu, MenuItem, Stack, Typography } from "@mui/material";
import useCancelPrescriptionRequest from "api-manage/hooks/react-query/order/useCancelPrescriptionRequest";
import CustomSlider from "components/common/CustomSlider";
import StatusBadge from "components/common/StatusBadge";
import { haveRtlLanguages } from "components/header/top-navbar/language/rtlLanguageList";
import { ModuleTypes } from "helper-functions/moduleTypes";
import { saveModuleParam } from "utils/moduleParamManager";
import dayjs from "dayjs";
import { useRouter } from "next/router";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedModule } from "redux/slices/utils";
import { setOfferSelection } from "redux/slices/prescriptionSlice";
import CancelRequestConfirmModal from "./request-details/CancelRequestConfirmModal";
import PharmacyResponseCard from "./PharmacyResponseCard";
import PrescriptionSlider from "./PrescriptionSlider";
import RequestDetailsSheet from "./request-details";

const STATUS_BADGE_LABEL = {
  cancelled: "Cancelled",
  approved: "Approved",
};

const OrderCardHeader = ({ createdAt, isMock, status, onCancelClick }) => {
  const { t } = useTranslation();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const badgeLabel = STATUS_BADGE_LABEL[status];

  const handleCancelMenuClick = () => {
    setMenuAnchor(null);
    onCancelClick();
  };

  return (
    <Stack direction="row" alignItems="center" gap="8px">
      <Typography
        sx={{
          flex: 1,
          minWidth: 0,
          fontSize: { xs: "14px", md: "18px" },
          lineHeight: 1.3,
          letterSpacing: "-0.36px",
          color: "neutral.1050",
        }}
      >
        {t("Order Created")}: {dayjs(createdAt).format("D MMM, YYYY h:mm A")}
        {/* TEMP: remove once prescription orders are wired to the real API */}
        {isMock && (
          <Box
            component="span"
            sx={{ marginInlineStart: "8px", color: "error.main", fontWeight: 700 }}
          >
            (Mock Data)
          </Box>
        )}
      </Typography>

      {badgeLabel ? (
        <StatusBadge status={status} label={badgeLabel} sx={{ flexShrink: 0 }} />
      ) : (
        <>
          <IconButton
            onClick={(e) => setMenuAnchor(e.currentTarget)}
            aria-label={t("More options")}
            sx={{
              width: { xs: "24px", md: "32px" },
              height: { xs: "24px", md: "32px" },
              p: 0,
              flexShrink: 0,
            }}
          >
            <Box
              component="i"
              className="fi fi-br-menu-dots-vertical"
              sx={{
                fontSize: { xs: "14px", md: "18px" },
                display: "flex",
                lineHeight: 1,
                color: "neutral.500",
              }}
            />
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={!!menuAnchor}
            onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <MenuItem
              onClick={handleCancelMenuClick}
              sx={{ gap: "8px", fontSize: "14px", color: "error.main" }}
            >
              <Box
                component="i"
                className="fi fi-rr-cross-circle"
                sx={{ fontSize: "16px", display: "flex", lineHeight: 1 }}
              />
              {t("Cancel Request")}
            </MenuItem>
          </Menu>
        </>
      )}
    </Stack>
  );
};

const PharmacyResponseList = ({ responses = [], onView, disabled }) => {
  const { t, i18n } = useTranslation();
  const isRtl = haveRtlLanguages.includes(i18n.language);

  return (
    <CustomSlider
      items={responses}
      getKey={(pharmacy) => pharmacy.id}
      renderItem={(pharmacy) => (
        <PharmacyResponseCard
          {...{ t, isRtl, disabled }}
          name={pharmacy.store_name}
          logo={pharmacy.logo_full_url}
          rating={pharmacy.avg_rating}
          deliveryFee={pharmacy.delivery_charge}
          availableItems={pharmacy.available_items}
          unavailableItems={pharmacy.unavailable_items}
          onView={() => onView(pharmacy)}
        />
      )}
      slidesPerView="auto"
      spaceBetween={16}
      arrowVariant="none"
      allowOverflowY={false}
    />
  );
};

const NoPharmacyResponse = () => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        minHeight: { xs: "40px", md: "48px" },
        px: { xs: "12px", md: "16px" },
        py: { xs: "8px", md: "12px" },
        borderRadius: "8px",
        backgroundColor: "customColor.statusPendingBg",
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "13px", md: "16px" },
          lineHeight: 1.2,
          letterSpacing: "-0.48px",
          color: "text.link",
        }}
      >
        {t("No pharmacies responded yet")}
      </Typography>
    </Box>
  );
};

const PrescriptionOrderCard = ({ order, isMock }) => {
  const hasResponses = order.pharmacy_responses?.length > 0;
  const isCancelled = order.status === "cancelled";
  const isApproved = order.status === "approved";
  const isFinal = isCancelled || isApproved;
  const [sheet, setSheet] = useState({ open: false, pharmacy: null });
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { modules } = useSelector((state) => state.configData);
  const { mutate: cancelRequestMutate, isLoading: cancelLoading } =
    useCancelPrescriptionRequest();

  const handleConfirmCancel = () => {
    cancelRequestMutate(order.id, {
      onSuccess: (res) => {
        toast.success(res?.data?.message || t("Prescription request cancelled"));
        setConfirmCancelOpen(false);
      },
    });
  };

  // TODO: once the real "confirm prescription order" API exists, cross-check
  // this order's module type/id against the current module and only switch
  // when they differ, instead of unconditionally forcing pharmacy.
  const handleConfirm = (pharmacy, selectedAlternativeIds = []) => {
    const pharmacyModule = modules?.find(
      (m) => m?.module_type === ModuleTypes.PHARMACY,
    );
    if (pharmacyModule) {
      localStorage.setItem("module", JSON.stringify(pharmacyModule));
      dispatch(setSelectedModule(pharmacyModule));
      saveModuleParam(pharmacyModule?.id, pharmacyModule?.slug);
    }

    dispatch(
      setOfferSelection({
        requestId: order.id,
        offerId: pharmacy?.id,
        selectedAlternativeIds,
      }),
    );

    router.push({
      pathname: "/checkout",
      query: {
        page: "prescription",
        store_id: pharmacy?.store_id,
        offer_id: pharmacy?.id,
        prescription_request_id: order.id,
        pharmacy_confirm_checkout: "true",
        module: ModuleTypes.PHARMACY,
      },
    });
  };

  return (
    <Stack
      gap="16px"
      sx={{ p: 2, borderRadius: "16px", backgroundColor: "background.default" }}
    >
      <OrderCardHeader
        createdAt={order.created_at}
        isMock={isMock}
        status={order.status}
        onCancelClick={() => setConfirmCancelOpen(true)}
      />
      <Box sx={{ p: "2px" }}>
        <PrescriptionSlider images={order.prescription_images} />
      </Box>
      {hasResponses ? (
        <PharmacyResponseList
          responses={order.pharmacy_responses}
          onView={(pharmacy) => {
            if (isFinal) return;
            setSheet({ open: true, pharmacy });
          }}
          disabled={isFinal}
        />
      ) : (
        <NoPharmacyResponse />
      )}
      {sheet.pharmacy && (
        <RequestDetailsSheet
          key={sheet.pharmacy.id}
          open={sheet.open}
          onClose={() => setSheet((prev) => ({ ...prev, open: false }))}
          onConfirm={(selectedAlternativeIds) =>
            handleConfirm(sheet.pharmacy, selectedAlternativeIds)
          }
          pharmacy={sheet.pharmacy}
          requestId={order.id}
          images={order.prescription_images}
          isMock={isMock}
        />
      )}

      <CancelRequestConfirmModal
        open={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        onConfirm={handleConfirmCancel}
        isLoading={cancelLoading}
      />
    </Stack>
  );
};

export default PrescriptionOrderCard;
