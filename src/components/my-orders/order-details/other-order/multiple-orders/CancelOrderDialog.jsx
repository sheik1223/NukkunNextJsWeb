import LoadingButton from "@mui/lab/LoadingButton";
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";
import useCancelServiceBooking from "components/home/module-wise-components/service/service-api-manage/hooks/react-query/booking/useCancelServiceBooking";
import usePostOrderCancel from "api-manage/hooks/react-query/order/usePostOrderCancel";
import { useGetOrderCancelReason } from "api-manage/hooks/react-query/order/useGetOrderCancelReason";
import { onErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import CustomModal from "components/modal";
import CustomTextFieldWithFormik from "components/form-fields/CustomTextFieldWithFormik";
import { getGuestId } from "helper-functions/getToken";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

const CancelOrderDialog = ({ order, isBooking, timeFormat, onClose }) => {
  const { t } = useTranslation();
  const [cancelReason, setCancelReason] = useState("");
  const [note, setNote] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const { data: cancelReasonsData, refetch: refetchCancelReasons } =
    useGetOrderCancelReason();
  const { mutate: cancelBooking, isLoading: isCancelingBooking } =
    useCancelServiceBooking();
  const { mutate: cancelOrderRepeat, isLoading: isCancelingOrder } =
    usePostOrderCancel();
  const isLoading = isBooking ? isCancelingBooking : isCancelingOrder;
  const scheduled = order?.schedule_at ? dayjs(order.schedule_at) : null;
  const confirmLabel = isBooking ? t("Cancel Booking") : t("Cancel Order");
  const canSubmit = isBooking || Boolean(cancelReason || noteDraft.trim());
  const commentFieldKey = `cancel-order-dialog-comment-${order?.id ?? "closed"}`;

  useEffect(() => {
    if (order && !isBooking) {
      refetchCancelReasons();
    }
  }, [order, isBooking, refetchCancelReasons]);

  useEffect(() => {
    if (!order) {
      setCancelReason("");
      setNote("");
      setNoteDraft("");
    }
  }, [order]);

  const handleConfirm = () => {
    if (isBooking) {
      cancelBooking(
        { booking_id: order.id, guest_id: getGuestId() },
        {
          onSuccess: (response) => {
            toast.success(
              response?.content?.message ?? t("Booking cancelled successfully"),
            );
            onClose();
          },
        },
      );
      return;
    }
    cancelOrderRepeat(
      {
        order_id: order.id,
        guest_id: getGuestId(),
        reason: cancelReason,
        note,
        _method: "put",
      },
      {
        onSuccess: (response) => {
          toast.success(
            response?.content?.message ?? t("Order cancelled successfully"),
          );
          onClose();
        },
        onError: onErrorResponse,
      },
    );
  };

  return (
    <CustomModal
      openModal={Boolean(order)}
      handleClose={onClose}
      closeButton
      maxWidth="440px"
    >
      <DialogTitle sx={{ pb: 0 }}>
        <Typography
          noWrap
          sx={{ fontSize: "18px", fontWeight: 700, color: "neutral.1050" }}
        >
          {isBooking ? confirmLabel : t("What's Wrong With This Order?")}
        </Typography>
      </DialogTitle>
      <DialogContent>
        {isBooking ? (
          <Typography sx={{ fontSize: "14px", color: "text.secondary" }}>
            {`${t("Are you sure you want to cancel this scheduled service")}${
              scheduled
                ? ` (${scheduled.format("ddd, MMM D")}, ${scheduled.format(timeFormat)})`
                : ""
            }?`}
          </Typography>
        ) : (
          <Stack spacing={2}>
            {cancelReasonsData?.data?.length > 0 && (
              <FormControl component="fieldset">
                <RadioGroup
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                >
                  <Stack spacing={1}>
                    {cancelReasonsData.data.map((reason) => (
                      <FormControlLabel
                        key={reason?.id}
                        value={reason.reason}
                        control={<Radio />}
                        label={reason.reason}
                        sx={{
                          m: 0,
                          px: "12px",
                          py: "6px",
                          borderRadius: "8px",
                          backgroundColor: (theme) =>
                            cancelReason === reason.reason
                              ? theme.palette.action.selected
                              : "transparent",
                          "&:hover": {
                            backgroundColor: (theme) =>
                              theme.palette.action.hover,
                          },
                        }}
                      />
                    ))}
                  </Stack>
                </RadioGroup>
              </FormControl>
            )}
            <Stack
              spacing="10px"
              onInput={(e) => setNoteDraft(e.target.value ?? "")}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
                {t("Comments")}
              </Typography>
              <CustomTextFieldWithFormik
                key={commentFieldKey}
                id="cancel-order-dialog-comment"
                placeholder={t("Type here your cancel reason...")}
                multiline
                rows={4}
                value={note}
                onChangeHandler={(val) => setNote(val)}
              />
            </Stack>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: "24px", pb: "20px", gap: "10px" }}>
        <Button onClick={onClose} variant="outlined" sx={{ flex: 1 }}>
          {t("Back")}
        </Button>
        <LoadingButton
          onClick={handleConfirm}
          loading={isLoading}
          disabled={!canSubmit}
          variant="contained"
          color="error"
          sx={{ flex: 1 }}
        >
          {confirmLabel}
        </LoadingButton>
      </DialogActions>
    </CustomModal>
  );
};

export default CancelOrderDialog;
