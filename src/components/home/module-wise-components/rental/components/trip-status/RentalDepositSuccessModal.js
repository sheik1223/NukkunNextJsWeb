import { Box, IconButton, Typography } from "@mui/material";
import { t } from "i18next";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { getAmountWithSign } from "helper-functions/CardHelpers";

dayjs.extend(customParseFormat);

// `claimedAt` / `processingDays` come from the deposit-claim response (§10d).
const RentalDepositSuccessModal = ({
  depositAmount,
  claimedAt,
  processingDays,
  onClose,
}) => {
  const days = Number(processingDays) || 0;
  return (
    <Box
      sx={{
        width: { xs: "100%", md: "488px" },
        maxWidth: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2.5,
        px: 3,
        pt: 2.5,
        pb: 3,
        position: "relative",
      }}
    >
      {onClose ? (
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ position: "absolute", top: 12, right: 12 }}
        >
          <i
            className="fi fi-rr-cross-circle"
            style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
          />
        </IconButton>
      ) : null}

      <Box
        sx={{
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: (theme) => theme.palette.primary.main,
        }}
      >
        <i
          className="fi fi-rr-check"
          style={{
            display: "flex",
            lineHeight: 1,
            fontSize: "28px",
            color: "#fff",
          }}
        />
      </Box>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          width: "100%",
        }}
      >
        <Typography
          sx={{
            fontSize: "20px",
            fontWeight: 700,
            textAlign: "center",
            color: (theme) => theme.palette.neutral[1050],
          }}
        >
          {t("Deposit Request Submitted!")}
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
            width: "100%",
          }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {getAmountWithSign(depositAmount)}
          </Typography>
          <Box
            sx={{
              width: "100%",
              borderTop: (theme) => `1px solid ${theme.palette.divider}`,
            }}
          />
          <Typography
            sx={{
              fontSize: "14px",
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {t("Time")} :{" "}
            {(claimedAt
              ? dayjs(claimedAt, "YYYY-MM-DD HH:mm:ss")
              : dayjs()
            ).format("DD MMM YY, hh:mm A")}
          </Typography>
        </Box>

        <Box
          sx={{
            backgroundColor: (theme) => theme.palette.background.default,
            borderRadius: "12px",
            p: 1.5,
            width: "100%",
          }}
        >
          <Typography
            sx={{
              fontSize: "14px",
              textAlign: "center",
              color: (theme) => theme.palette.neutral[500],
            }}
          >
            {days > 0 ? (
              <>
                {t(
                  "Your security deposit claim is under review. It may take up to"
                )}{" "}
                <Typography
                  component="span"
                  sx={{
                    fontSize: "14px",
                    fontWeight: 700,
                    color: (theme) => theme.palette.neutral[1050],
                  }}
                >
                  {days} {t(days === 1 ? "day" : "days")}
                </Typography>{" "}
                {t(
                  "to process. We'll notify you once your request has been approved or rejected."
                )}
              </>
            ) : (
              t(
                "Your security deposit claim is under review. We'll notify you once your request has been approved or rejected."
              )
            )}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default RentalDepositSuccessModal;
