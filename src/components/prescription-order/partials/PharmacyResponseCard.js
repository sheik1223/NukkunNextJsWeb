import { Box, ButtonBase, Stack, SvgIcon, Typography } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useTranslation } from "react-i18next";

const PharmacyRating = ({ rating }) => (
  <Stack direction="row" alignItems="center" gap="2px" sx={{ flexShrink: 0 }}>
    <Box
      component="i"
      className="fi fi-sr-star"
      sx={{
        display: "flex",
        fontSize: "12px",
        lineHeight: 1,
        color: "customColor.newBadge",
      }}
    />
    <Typography
      sx={{
        fontSize: "14px",
        lineHeight: 1.2,
        letterSpacing: "-0.42px",
        color: "neutral.1050",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {Number(rating).toFixed(1)}
    </Typography>
  </Stack>
);

const PharmacyDeliveryFee = ({ fee }) => {
  const { t } = useTranslation();

  if (fee === null || fee === undefined) return null;

  const numericFee = Number(fee);
  const label = numericFee === 0 ? t("Free") : getAmountWithSign(numericFee);

  return (
    <Stack direction="row" alignItems="center" gap="4px" sx={{ flexShrink: 0 }}>
      <Box
        component="i"
        className="fi fi-rs-biking-mountain"
        sx={{
          display: "flex",
          fontSize: "14px",
          lineHeight: 1,
          color: "customColor.deliveryText",
        }}
      />
      <Typography
        sx={{
          fontSize: "14px",
          lineHeight: 1.3,
          color: "customColor.deliveryText",
        }}
      >
        {label}
      </Typography>
    </Stack>
  );
};

export const PharmacyIdentity = ({ name, logo, rating, deliveryFee }) => (
  <Stack direction="row" alignItems="center" gap="8px" sx={{ minWidth: 0 }}>
    <Box sx={{ width: "40px", height: "40px", flexShrink: 0 }}>
      <CustomImageContainer
        src={logo}
        alt={name}
        width="40px"
        height="40px"
        borderRadius="50%"
        objectfit="cover"
      />
    </Box>
    <Stack gap="4px" sx={{ minWidth: 0 }}>
      <Typography
        noWrap
        sx={{
          fontSize: "16px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.48px",
          textTransform: "capitalize",
          color: "customColor.textNeutral",
        }}
      >
        {name}
      </Typography>
      <Stack direction="row" alignItems="center" gap="6px">
        {Number(rating) > 0 && (
          <>
            <PharmacyRating rating={rating} />
            {deliveryFee !== null && deliveryFee !== undefined && (
              <Box
                sx={{
                  width: "4px",
                  height: "4px",
                  flexShrink: 0,
                  borderRadius: "50%",
                  backgroundColor: "customColor.featureSeparator",
                }}
              />
            )}
          </>
        )}
        <PharmacyDeliveryFee fee={deliveryFee} />
      </Stack>
    </Stack>
  </Stack>
);

const ViewButton = ({ label, isRtl, onClick }) => (
  <ButtonBase
    aria-label={label}
    onClick={onClick}
    sx={{
      width: "28px",
      height: "28px",
      flexShrink: 0,
      borderRadius: "60px",
      backgroundColor: "background.secondary",
      color: "neutral.1050",
      "&:hover": { opacity: 0.8 },
    }}
  >
    <SvgIcon
      viewBox="0 0 16 16"
      sx={{
        fontSize: "16px",
        fill: "none",
        transform: isRtl ? "scaleX(-1)" : "none",
      }}
    >
      <path
        d="M3.35 8H12.65M8 3.35L12.65 8L8 12.65"
        stroke="currentColor"
        strokeWidth="1.33"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgIcon>
  </ButtonBase>
);

const countTextSx = {
  fontSize: "14px",
  lineHeight: 1.2,
  letterSpacing: "-0.42px",
  color: "customColor.textSecondary",
};

const ItemCount = ({ label, value, separator }) => (
  <Typography sx={countTextSx}>
    {label}:{" "}
    <Box component="strong" sx={{ fontWeight: 700, color: "neutral.1050" }}>
      {value}
    </Box>
    {separator}
  </Typography>
);

const PAGE_HORIZONTAL_INSET = "64px";

const PharmacyResponseCard = ({
  t,
  isRtl,
  name,
  logo,
  rating,
  deliveryFee,
  availableItems = 0,
  unavailableItems = 0,
  onView,
  disabled = false,
  width = "304px",
}) => (
  <Stack
    gap="8px"
    justifyContent="center"
    sx={{
      width: `min(${width}, calc(100vw - ${PAGE_HORIZONTAL_INSET}))`,
      minWidth: 0,
      p: "12px",
      borderRadius: "8px",
      backgroundColor: "background.paper",
    }}
  >
    <Stack
      direction="row"
      alignItems="flex-start"
      justifyContent="space-between"
      gap="8px"
      sx={{ pb: "2px" }}
    >
      <PharmacyIdentity {...{ name, logo, rating, deliveryFee }} />
      {!disabled && <ViewButton label={t("View")} isRtl={isRtl} onClick={onView} />}
    </Stack>
    <Box sx={{ height: "1px", backgroundColor: "background.default" }} />
    <Stack direction="row" flexWrap="wrap" columnGap="6px" rowGap="2px">
      <ItemCount
        label={t("Available Items")}
        value={availableItems}
        separator=","
      />
      <ItemCount label={t("Unavailable Items")} value={unavailableItems} />
    </Stack>
  </Stack>
);

export default PharmacyResponseCard;
