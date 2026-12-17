import React, { useState } from "react";
import CancelIcon from "@mui/icons-material/Cancel";
import {
  Box,
  Button,
  IconButton,
  Radio,
  Skeleton,
  Stack,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import CloseIcon from "components/icons/CloseIcon";
import { t } from "i18next";
import useCancelBooking from "../../rental-api-manage/hooks/react-query/cancel-booking/useCancelBooking";
import useGetCancellationReasons from "../../rental-api-manage/hooks/react-query/cancel-booking/useGetCancellationReasons";
import toast from "react-hot-toast";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { getGuestId } from "helper-functions/getToken";

const NOTE_MAX = 1000;

// `cancel-trip` needs a reason from the admin's active list and takes an
// optional note (RENTAL_API_CHANGES §10); with no active reasons the trip
// can't be cancelled from the app.
const RentalCancelBooking = ({ tripDetails, refetchData, handleClose }) => {
  const { mutate: cancelMutate, isLoading: cancelLoading } = useCancelBooking();
  const { data: reasons = [], isLoading: reasonsLoading } =
    useGetCancellationReasons();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const handleCancelBooking = () => {
    const cancellationNote = note.trim();
    cancelMutate(
      {
        method: "PUT",
        trip_id: tripDetails?.id,
        guest_id: getGuestId(),
        cancellation_reason: reason,
        ...(cancellationNote ? { cancellation_note: cancellationNote } : {}),
      },
      {
        onSuccess: (response) => {
          toast.success(response?.message);
          refetchData();
          handleClose?.();
        },
        onError: (error) => {
          onSingleErrorResponse(error);
          // The trip changed under the user (e.g. the provider confirmed it):
          // reload it and close the popup so the chip and button are current.
          refetchData();
          handleClose?.();
        },
      }
    );
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "462px",
        p: 3,
        position: "relative",
        mx: "auto",
        backgroundColor: (theme) => theme.palette.background.paper,
        borderRadius: 2,
        boxShadow: (theme) => theme.shadows[3],
      }}
    >
      <IconButton
        onClick={handleClose}
        aria-label={t("Close")}
        sx={{
          position: "absolute",
          top: 8,
          right: 8,
          color: (theme) => theme.palette.text.primary,
        }}
      >
        <CloseIcon sx={{ fontSize: "16px" }} />
      </IconButton>

      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <CancelIcon
          sx={{
            color: (theme) => theme.palette.error.main,
            fontSize: "55px",
          }}
        />
      </Box>

      <Typography
        variant="h6"
        sx={{
          mt: 2,
          textAlign: "center",
          fontWeight: 700,
          color: (theme) => theme.palette.text.primary,
        }}
      >
        {t("Are you sure you want to cancel the booking?")}
      </Typography>

      <Typography
        id="rental-cancel-reason-label"
        sx={{
          mt: 3,
          mb: 1,
          fontSize: "14px",
          fontWeight: 600,
          color: (theme) => theme.palette.neutral[1050],
        }}
      >
        {t("Please select cancellation reason")}
      </Typography>

      {reasonsLoading ? (
        <Stack spacing={1}>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} variant="rounded" height={44} />
          ))}
        </Stack>
      ) : reasons.length ? (
        <Stack
          role="radiogroup"
          aria-labelledby="rental-cancel-reason-label"
          spacing={1}
          sx={{ maxHeight: "240px", overflowY: "auto" }}
        >
          {reasons.map((item) => {
            const selected = reason === item.reason;
            return (
              <Stack
                key={item.id}
                component="label"
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                gap={1}
                sx={{
                  px: 1.5,
                  py: 0.5,
                  cursor: "pointer",
                  borderRadius: "8px",
                  border: (theme) =>
                    `1px solid ${
                      selected
                        ? theme.palette.primary.main
                        : theme.palette.divider
                    }`,
                  backgroundColor: (theme) =>
                    selected
                      ? alpha(theme.palette.primary.main, 0.06)
                      : theme.palette.background.paper,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: selected ? 500 : 400,
                    color: (theme) =>
                      selected
                        ? theme.palette.neutral[1050]
                        : theme.palette.customColor.textSecondary,
                  }}
                >
                  {item.reason}
                </Typography>
                <Radio
                  size="small"
                  checked={selected}
                  onChange={() => setReason(item.reason)}
                  value={item.reason}
                  name="rental-cancel-reason"
                />
              </Stack>
            );
          })}
        </Stack>
      ) : (
        <Typography
          sx={{
            px: 1.5,
            py: 1,
            fontSize: "14px",
            borderRadius: "8px",
            color: (theme) => theme.palette.error.dangerText,
            backgroundColor: (theme) => theme.palette.error.dangerTertiary,
          }}
        >
          {t(
            "This trip can't be cancelled from the app right now. Please contact support."
          )}
        </Typography>
      )}

      {reasons.length ? (
        <>
          <Typography
            component="label"
            htmlFor="rental-cancel-note"
            sx={{
              display: "block",
              mt: 2,
              mb: 1,
              fontSize: "14px",
              fontWeight: 600,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Comments")}{" "}
            <Typography
              component="span"
              sx={{
                fontSize: "12px",
                color: (theme) => theme.palette.customColor.textSecondary,
              }}
            >
              ({t("Optional")})
            </Typography>
          </Typography>
          <TextField
            id="rental-cancel-note"
            fullWidth
            multiline
            minRows={2}
            value={note}
            onChange={(event) => setNote(event.target.value.slice(0, NOTE_MAX))}
            placeholder={t("Type here your cancel reason...")}
            helperText={`${note.length}/${NOTE_MAX}`}
            FormHelperTextProps={{ sx: { textAlign: "right", mx: 0 } }}
          />
        </>
      ) : null}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        justifyContent="center"
        sx={{ mt: 3 }}
      >
        <LoadingButton
          onClick={handleCancelBooking}
          loading={cancelLoading}
          disabled={!reason}
          variant="contained"
          fullWidth
          sx={{
            py: 1.5,
            fontSize: "14px",
            borderRadius: 1,
            // Yes, Cancel is the destructive action.
            backgroundColor: (theme) => theme.palette.error.main,
            "&:hover": {
              backgroundColor: (theme) => alpha(theme.palette.error.main, 0.85),
            },
          }}
        >
          {t("Yes, Cancel")}
        </LoadingButton>

        <Button
          onClick={handleClose}
          variant="contained"
          fullWidth
          sx={{ py: 1.5, fontSize: "14px", borderRadius: 1 }}
        >
          {t("Not Now")}
        </Button>
      </Stack>
    </Box>
  );
};

export default RentalCancelBooking;
