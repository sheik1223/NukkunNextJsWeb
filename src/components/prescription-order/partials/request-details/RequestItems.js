import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import {
  alpha,
  Box,
  ButtonBase,
  Stack,
  SvgIcon,
  Typography,
} from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";
import { getAmountWithSign } from "helper-functions/CardHelpers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import UnavailableInfoModal from "./UnavailableInfoModal";

const SectionHeading = ({ children, isMock, trailing }) => (
  <Stack direction="row" alignItems="center" gap="10px">
    <Typography
      component="h3"
      sx={{
        flex: 1,
        minWidth: 0,
        fontSize: "18px",
        fontWeight: 700,
        lineHeight: "20px",
        letterSpacing: "-0.54px",
        color: "neutral.1050",
      }}
    >
      {children}
      {/* TEMP: remove once the request details are wired to the real API */}
      {isMock && (
        <Box
          component="span"
          sx={{
            marginInlineStart: "8px",
            fontSize: "14px",
            color: "error.main",
            fontWeight: 700,
          }}
        >
          (Mock Data)
        </Box>
      )}
    </Typography>
    {trailing}
  </Stack>
);

const ItemImage = ({ src, alt, bordered }) => (
  <Box
    sx={{
      width: "44px",
      height: "44px",
      flexShrink: 0,
      boxSizing: "border-box",
      overflow: "hidden",
      borderRadius: "8px",
      backgroundColor: bordered ? "background.secondary" : "background.paper",
      ...(bordered && {
        border: (theme) => `1px solid ${theme.palette.customColor.tagBg}`,
      }),
    }}
  >
    <CustomImageContainer
      src={src}
      alt={alt}
      width="100%"
      height="100%"
      objectfit="cover"
    />
  </Box>
);

const UNIT_LINE = {
  available: { size: "12px", height: "16px", color: "neutral.1050", gap: "4px" },
  unavailable: {
    size: "14px",
    height: "18px",
    color: "customColor.textSecondary",
    gap: "2px",
  },
  alternative: {
    size: "14px",
    height: "18px",
    color: "customColor.textSecondary",
    gap: "4px",
  },
};

const QuantityChip = ({ quantity }) => (
  <Box
    sx={{
      flexShrink: 0,
      minWidth: "22px",
      height: "22px",
      px: "6px",
      borderRadius: "6px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: (theme) => alpha(theme.palette.text.primary, 0.08),
    }}
  >
    <Typography
      sx={{
        fontSize: "12px",
        fontWeight: 700,
        lineHeight: "14px",
        color: "neutral.1050",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {quantity}
    </Typography>
  </Box>
);

const getVariationText = (item) => item?.variant || null;

const RequestItemRow = ({ item, variant, trailing, showQuantity = true }) => {
  const { t } = useTranslation();
  const unitLine = UNIT_LINE[variant];
  const hasDiscount = item.original_price > item.price;
  const variationText = variant === "available" ? getVariationText(item) : null;

  return (
    <Stack direction="row" alignItems="center" gap="8px">
      <ItemImage
        src={item.image_full_url}
        alt={item.name}
        bordered={variant === "alternative"}
      />
      <Stack gap={unitLine.gap} sx={{ flex: 1, minWidth: 0 }}>
        <Stack gap="4px">
          <Stack direction="row" alignItems="center" gap="6px">
            <Typography
              noWrap
              sx={{
                flex: 1,
                minWidth: 0,
                fontSize: "16px",
                fontWeight: 400,
                lineHeight: "18px",
                letterSpacing: "-0.48px",
                textTransform: "capitalize",
                color: "neutral.1050",
              }}
            >
              {item.name}
            </Typography>
            {showQuantity && item.quantity != null && (
              <QuantityChip quantity={item.quantity} />
            )}
          </Stack>
          <Stack
            direction="row"
            alignItems="center"
            flexWrap="wrap"
            columnGap="4px"
            rowGap="2px"
          >
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 700,
                lineHeight: "18px",
                letterSpacing: "-0.48px",
                color: "neutral.1050",
              }}
            >
              {getAmountWithSign(item.price)}
            </Typography>
            {hasDiscount && (
              <Typography
                sx={{
                  fontSize: "14px",
                  lineHeight: "17px",
                  letterSpacing: "-0.42px",
                  textDecoration: "line-through",
                  color: "customColor.textSecondary",
                }}
              >
                {getAmountWithSign(item.original_price)}
              </Typography>
            )}
          </Stack>
        </Stack>
        {item.unit && (
          <Typography
            sx={{
              fontSize: unitLine.size,
              lineHeight: unitLine.height,
              color: unitLine.color,
            }}
          >
            {t("per {{unit}}", { unit: item.unit })}
          </Typography>
        )}
        {variationText && (
          <Typography
            sx={{
              fontSize: "12px",
              color: "neutral.500",
              lineHeight: 1.3,
            }}
          >
            <Box component="span" sx={{ fontWeight: 600 }}>
              {t("Variation")}:
            </Box>{" "}
            {variationText}
          </Typography>
        )}
      </Stack>
      {trailing}
    </Stack>
  );
};

const AlternativeCheckbox = ({ checked, onToggle, label }) => (
  <ButtonBase
    role="checkbox"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    sx={{
      width: "22px",
      height: "22px",
      flexShrink: 0,
      boxSizing: "border-box",
      borderRadius: "6px",
      backgroundColor: checked ? "primary.main" : "background.paper",
      border: (theme) =>
        checked ? "none" : `1.5px solid ${theme.palette.customColor.tagBg}`,
      color: (theme) => alpha(theme.palette.whiteContainer.main, 0.95),
      transition: "background-color 0.15s ease, border-color 0.15s ease",
      "&:hover": {
        borderColor: (theme) =>
          checked ? "transparent" : theme.palette.primary.main,
      },
    }}
  >
    {checked && (
      <SvgIcon viewBox="0 0 20 20" sx={{ fontSize: "18px", fill: "none" }}>
        <path
          d="M5.3 9.9L8.4 12.8L14.7 7.2"
          stroke="currentColor"
          strokeWidth="1.875"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </SvgIcon>
    )}
  </ButtonBase>
);

export const AvailableItems = ({ items, isMock }) => {
  const { t } = useTranslation();

  return (
    <Stack gap="16px">
      <SectionHeading isMock={isMock}>
        {t("Available Items")} ({items.length})
      </SectionHeading>
      <Stack gap="20px">
        {items.map((item) => (
          <RequestItemRow key={item.id} item={item} variant="available" />
        ))}
      </Stack>
    </Stack>
  );
};

const UnavailableCard = ({ item, selectedAlternatives, onToggleAlternative }) => {
  const { t } = useTranslation();
  const alternatives = item.alternatives || [];

  return (
    <Stack
      gap="12px"
      justifyContent="center"
      sx={{
        p: "12px",
        borderRadius: "12px",
        backgroundColor: "background.default",
      }}
    >
      <RequestItemRow item={item} variant="unavailable" />
      <Box sx={{ height: "1px", backgroundColor: "background.secondary" }} />
      <Stack gap="12px">
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 600,
            lineHeight: "17px",
            letterSpacing: "-0.42px",
            color: "neutral.1050",
          }}
        >
          {alternatives.length > 0
            ? t("Alternative Item")
            : t("No Alternative Item")}
        </Typography>
        {alternatives.map((alternative) => (
          <RequestItemRow
            key={alternative.id}
            item={alternative}
            variant="alternative"
            showQuantity={false}
            trailing={
              <Stack alignItems="center" gap="10px">
                {alternative.quantity != null && (
                  <QuantityChip quantity={alternative.quantity} />
                )}
                <AlternativeCheckbox
                  checked={selectedAlternatives.has(alternative.id)}
                  onToggle={() => onToggleAlternative(alternative.id)}
                  label={`${t("Alternative Item")}: ${alternative.name}`}
                />
              </Stack>
            }
          />
        ))}
      </Stack>
    </Stack>
  );
};

export const UnavailableItems = ({
  items,
  selectedAlternatives,
  onToggleAlternative,
  isMock,
}) => {
  const { t } = useTranslation();
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <Stack gap="20px">
      <SectionHeading
        isMock={isMock}
        trailing={
          <ButtonBase
            onClick={() => setInfoOpen(true)}
            aria-label={t("What are unavailable and alternative items?")}
            sx={{ borderRadius: "50%" }}
          >
            <ErrorOutlineIcon sx={{ fontSize: "20px", color: "text.info" }} />
          </ButtonBase>
        }
      >
        {t("Unavailable Items")} ({items.length})
      </SectionHeading>
      <Stack gap="20px">
        {items.map((item) => (
          <UnavailableCard
            key={item.id}
            item={item}
            selectedAlternatives={selectedAlternatives}
            onToggleAlternative={onToggleAlternative}
          />
        ))}
      </Stack>
      <UnavailableInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </Stack>
  );
};
