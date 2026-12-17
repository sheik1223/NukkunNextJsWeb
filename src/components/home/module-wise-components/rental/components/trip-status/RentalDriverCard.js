import { Box, IconButton, Stack, Typography } from "@mui/material";
import ClickToCall from "components/header/top-navbar/ClickToCall";
import CustomImageContainer from "components/CustomImageContainer";
import { t } from "i18next";

const DriverRow = ({ identity, providerName }) => {
  const driver = identity?.driver_data;
  return (
    <Stack direction="row" alignItems="center" spacing={1}>
      <Box
        sx={{
          border: (theme) => `1px solid ${theme.palette.divider}`,
          borderRadius: "50%",
          overflow: "hidden",
          flexShrink: 0,
          width: "46px",
          height: "46px",
        }}
      >
        <CustomImageContainer
          src={driver?.image_full_url}
          width="46px"
          height="46px"
          objectfit="cover"
        />
      </Box>
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "4px",
        }}
      >
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 700,
            lineHeight: 1.1,
            color: (theme) => theme.palette.neutral[1050],
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {`${driver?.first_name ?? ""} ${driver?.last_name ?? ""}`.trim() ||
            providerName}
        </Typography>
        {driver?.phone ? (
          <Typography
            sx={{
              fontSize: "14px",
              fontWeight: 400,
              lineHeight: 1.2,
              color: (theme) => theme.palette.neutral[400],
            }}
          >
            {driver.phone}
          </Typography>
        ) : null}
        {identity?.license_plate_number ? (
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              {t("Vehicle")} :
            </Typography>
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                color: (theme) => theme.palette.neutral[1050],
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {identity.license_plate_number}
            </Typography>
          </Stack>
        ) : null}
      </Box>
      {driver?.phone ? (
        <ClickToCall phone={driver.phone}>
          <IconButton
            size="small"
            sx={{
              width: "36px",
              height: "36px",
              alignSelf: "center",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            <i
              className="fi fi-rr-phone-call"
              style={{ display: "flex", lineHeight: 1, fontSize: "16px" }}
            />
          </IconButton>
        </ClickToCall>
      ) : null}
    </Stack>
  );
};

const RentalDriverCard = ({ tripDetails }) => {
  const driverIdentities =
    tripDetails?.vehicle_identity?.filter((item) => item?.driver_data) ?? [];

  // Driver-driven trips show the card before assignment too (QA HS-RW-082);
  // self-driven trips never have a driver.
  const awaitingDriver =
    !driverIdentities.length &&
    (tripDetails?.driven_by ?? "driver") !== "self" &&
    ["pending", "confirmed"].includes(tripDetails?.trip_status);
  if (!driverIdentities.length && !awaitingDriver) return null;

  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.background.default,
        borderRadius: "8px",
        p: "16px 20px",
        mb: 2.5,
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "16px", md: "18px" },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.54px",
          color: (theme) => theme.palette.neutral[1050],
          mb: 1.5,
        }}
      >
        {t("Driver")}
      </Typography>

      {awaitingDriver ? (
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: "46px",
              height: "46px",
              borderRadius: "50%",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: (theme) => theme.palette.customColor.textSecondary,
              backgroundColor: (theme) => theme.palette.background.secondary,
            }}
          >
            <i
              className="fi fi-rr-steering-wheel"
              style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
            />
          </Box>
          <Typography
            sx={{
              fontSize: "14px",
              lineHeight: 1.3,
              color: (theme) => theme.palette.customColor.textSecondary,
            }}
          >
            {t("The provider will assign a driver soon.")}
          </Typography>
        </Stack>
      ) : null}
      <Stack
        spacing={1.5}
        divider={
          <Box
            sx={{
              height: "1px",
              backgroundColor: (theme) => theme.palette.divider,
            }}
          />
        }
      >
        {driverIdentities.map((identity) => (
          <DriverRow
            key={identity?.id}
            identity={identity}
            providerName={tripDetails?.provider?.name}
          />
        ))}
      </Stack>
    </Box>
  );
};

export default RentalDriverCard;
