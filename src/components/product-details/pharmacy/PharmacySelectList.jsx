import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { handleStoreRedirect } from "helper-functions/handleStoreRedirect";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";

function RadioDot({ selected }) {
  return (
    <Box
      component="span"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        boxSizing: "border-box",
        width: "20px",
        height: "20px",
        borderRadius: "9999px",
        border: "1px solid",
        borderColor: selected ? "customColor.radioSelected" : "neutral.450",
      }}
    >
      {selected && (
        <Box
          component="span"
          sx={{
            width: "10px",
            height: "10px",
            borderRadius: "9999px",
            backgroundColor: "customColor.radioSelected",
          }}
        />
      )}
    </Box>
  );
}

const ROW_SX = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: "12px",
  width: "100%",
  textAlign: "start",
  py: "4px",
};

function PharmacyRowBody({
  name,
  logo,
  duration,
  durationUnit = "min",
  basePrice,
  discountedPrice,
  trailing,
  onTitleClick,
}) {
  const { t } = useTranslation();
  const payablePrice = discountedPrice ?? basePrice;

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        gap="12px"
        sx={{ flex: "1 1 132px", minWidth: 0 }}
      >
        <Box
          sx={{
            flexShrink: 0,
            width: "40px",
            height: "40px",
            borderRadius: "9999px",
            overflow: "hidden",
          }}
        >
          <CustomImageContainer
            src={logo}
            alt={name}
            height="100%"
            width="100%"
            objectfit="cover"
          />
        </Box>
        <Stack
          justifyContent="center"
          gap="4px"
          sx={{ flexGrow: 1, minWidth: 0 }}
        >
          <Typography
            noWrap
            title={name}
            sx={{
              fontSize: { xs: "15px", md: "16px" },
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
              textTransform: "capitalize",
              color: "neutral.1050",
            }}
          >
            <Box
              component="span"
              onClick={
                onTitleClick
                  ? (e) => {
                      e.stopPropagation();
                      onTitleClick();
                    }
                  : undefined
              }
              sx={
                onTitleClick
                  ? {
                      cursor: "pointer",
                      "&:hover": { textDecoration: "underline" },
                    }
                  : undefined
              }
            >
              {name}
            </Box>
          </Typography>
          {duration && (
            <Stack
              direction="row"
              alignItems="center"
              gap="4px"
              sx={{ minWidth: 0 }}
            >
              <Box
                component="i"
                className="fi fi-rr-clock"
                sx={{
                  display: "flex",
                  flexShrink: 0,
                  fontSize: "12px",
                  lineHeight: 1,
                  color: "customColor.deliveryText",
                }}
              />
              <Typography
                noWrap
                sx={{
                  fontSize: "13px",
                  fontWeight: 400,
                  lineHeight: 1.3,
                  letterSpacing: "-0.01em",
                  color: "neutral.1050",
                }}
              >
                {duration} {t(durationUnit)}
              </Typography>
            </Stack>
          )}
        </Stack>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        gap="16px"
        sx={{ flexShrink: 0, marginInlineStart: "auto" }}
      >
        <Stack alignItems="flex-end" gap="0" sx={{ py: "2px" }}>
          <Typography
            sx={{
              fontSize: { xs: "15px", md: "16px" },
              fontWeight: 600,
              lineHeight: 1.2,
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
              color: "neutral.1050",
            }}
          >
            {getAmountWithSign(payablePrice)}
          </Typography>
          {basePrice > payablePrice && (
            <Typography
              sx={{
                fontSize: "13px",
                fontWeight: 400,
                lineHeight: 1.3,
                letterSpacing: "-0.01em",
                whiteSpace: "nowrap",
                textDecorationLine: "line-through",
                color: "neutral.600",
              }}
            >
              {getAmountWithSign(basePrice)}
            </Typography>
          )}
        </Stack>
        {trailing}
      </Stack>
    </>
  );
}

export function PharmacyInfoRow(pharmacy) {
  return (
    <Box sx={ROW_SX}>
      <PharmacyRowBody {...pharmacy} />
    </Box>
  );
}

function PharmacySelectRow({ selected, onSelect, ...pharmacy }) {
  const router = useRouter();
  const handleTitleClick = () => {
    handleStoreRedirect(
      { id: pharmacy?.id, slug: pharmacy?.store_slug },
      router,
    );
  };

  return (
    <ButtonBase
      component="div"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      sx={{
        ...ROW_SX,
        "&.Mui-focusVisible": {
          outline: "2px solid",
          outlineColor: "customColor.radioSelected",
          outlineOffset: "4px",
          borderRadius: "8px",
        },
      }}
    >
      <PharmacyRowBody
        {...pharmacy}
        trailing={<RadioDot selected={selected} />}
        onTitleClick={handleTitleClick}
      />
    </ButtonBase>
  );
}

export default function PharmacySelectList({
  pharmacies,
  selectedId,
  onSelect,
  label,
}) {
  return (
    <Stack role="radiogroup" aria-label={label} gap="16px" sx={{ width: "100%" }}>
      {pharmacies.map((pharmacy, index) => (
        <Fragment key={pharmacy.id}>
          {index > 0 && (
            <Box
              aria-hidden
              sx={{
                width: "100%",
                height: "1px",
                backgroundColor: "divider",
              }}
            />
          )}
          <PharmacySelectRow
            {...pharmacy}
            selected={pharmacy.id === selectedId}
            onSelect={() => onSelect?.(pharmacy)}
          />
        </Fragment>
      ))}
    </Stack>
  );
}
