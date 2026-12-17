import LoadingButton from "@mui/lab/LoadingButton";
import { CircularProgress } from "@mui/material";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import useRequestRestock from "api-manage/hooks/react-query/restock/useRequestRestock";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import { setOpenSignInModal } from "redux/slices/utils";

// Fallback used only when the live config payload doesn't expose
// pharmacy_restock_notification_status yet.
export const NOTIFY_ME_ENABLED = true;

export const useNotifyMeEnabled = () => {
  const configData = useSelector((state) => state.configData?.configData);
  if (
    configData &&
    Object.prototype.hasOwnProperty.call(
      configData,
      "pharmacy_restock_notification_status"
    )
  ) {
    return Number(configData.pharmacy_restock_notification_status) === 1;
  }
  return NOTIFY_ME_ENABLED;
};

const NOTIFY_ME_BUTTON_SX = {
  minWidth: 0,
  height: "44px",
  py: "12px",
  px: "16px",
  gap: "8px",
  borderRadius: "12px",
  fontSize: "16px",
  fontWeight: 700,
  lineHeight: 1.1,
  letterSpacing: "-0.03em",
  textTransform: "capitalize",
  boxShadow: "none",
  color: "whiteContainer.main",
  backgroundColor: "primary.main",
  "&:hover": { boxShadow: "none", backgroundColor: "primary.dark" },
  "&.MuiLoadingButton-loading": {
    backgroundColor: "primary.main",
    opacity: 0.85,
    color: "whiteContainer.main",
  },
};

const NotifyMeButton = ({
  sx,
  itemId,
  storeId,
  alreadyRequested = false,
  loading = false,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const isLoggedIn = useIsLoggedIn();
  const { mutate, isLoading: isRequesting } = useRequestRestock();

  const handleClick = () => {
    if (isRequesting || loading || alreadyRequested) return;

    if (!isLoggedIn) {
      dispatch(setOpenSignInModal(true));
      return;
    }

    if (!itemId || !storeId) return;

    mutate(
      { item_id: itemId, store_id: storeId },
      {
        onSuccess: (data) => {
          toast.success(
            data?.content?.message ||
              t("You will be notified when this item is back in stock")
          );
        },
        onError: onErrorResponse,
      }
    );
  };

  return (
    <LoadingButton
      variant="contained"
      onClick={handleClick}
      loading={isRequesting}
      loadingPosition="end"
      loadingIndicator={
        <CircularProgress size={16} sx={{ color: "whiteContainer.main" }} />
      }
      endIcon={<span />}
      sx={{ ...NOTIFY_ME_BUTTON_SX, width: "100%", ...sx }}
    >
      {alreadyRequested ? t("Already Requested") : t("Notify Me When Available")}
    </LoadingButton>
  );
};

export default NotifyMeButton;
