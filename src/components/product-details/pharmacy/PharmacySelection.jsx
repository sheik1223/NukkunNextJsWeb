import { alpha, Box, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePharmacyActionSlot } from "./PharmacyActionSlot";
import { usePharmacyStoreSelection } from "./PharmacyStoreSelection";
import PharmacySelectList, { PharmacyInfoRow } from "./PharmacySelectList";

const CARD_PADDING = "16px";
const CARD_RADIUS = "16px";

const ACTION_FOOTER_SX = {
  display: { xs: "none", md: "block" },
  "&:empty": { display: "none" },
  mx: `-${CARD_PADDING}`,
  mb: `-${CARD_PADDING}`,
  p: "16px 16px 20px",
  borderRadius: `0 0 ${CARD_RADIUS} ${CARD_RADIUS}`,
  backgroundColor: "background.paper",
  boxShadow: ({ palette }) =>
    `0px -1px 4px ${alpha(palette.neutral[900], 0.1)}, 0px -1px 4px ${alpha(
      palette.neutral[900],
      0.05
    )}`,
};

const LIST_FOCUS_ROOM = "6px";

const LIST_SCROLL_SX = {
  m: `-${LIST_FOCUS_ROOM}`,
  p: LIST_FOCUS_ROOM,
  maxHeight: { md: "420px" },
  overflowY: { md: "auto" },
  "&::-webkit-scrollbar": { width: "6px" },
  "&::-webkit-scrollbar-track": { backgroundColor: "transparent" },
  "&::-webkit-scrollbar-thumb": {
    backgroundColor: "customColor.tagBg",
    borderRadius: "9999px",
  },
  "@supports not selector(::-webkit-scrollbar)": {
    scrollbarWidth: "thin",
    scrollbarColor: ({ palette }) => `${palette.customColor.tagBg} transparent`,
  },
};

const VARIANT_SX = {
  card: {
    container: { p: CARD_PADDING, backgroundColor: "background.paper" },
    title: { fontSize: { xs: "18px", md: "20px" }, letterSpacing: "-0.03em" },
  },
  outlined: {
    container: {
      p: "16px",
      border: "1px solid",
      borderColor: "customColor.tagBg",
      backgroundColor: "background.paper",
    },
    title: { fontSize: { xs: "16px", md: "20px" }, letterSpacing: "-0.03em" },
  },
};

export default function PharmacySelection({
  pharmacies,
  onSelect,
  disabled,
  initialSelectedId,
  variant = "card",
}) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState(null);
  const actionSlot = usePharmacyActionSlot();
  const storeSelectionCtx = usePharmacyStoreSelection();

  const list = pharmacies ?? [];

  if (list.length === 0) return null;

  const isSinglePharmacy = list.length === 1;
  const isDisabled = disabled ?? storeSelectionCtx?.locked ?? false;

  const activeId = list.some(({ id }) => id === selectedId)
    ? selectedId
    : list.some(({ id }) => id === initialSelectedId)
    ? initialSelectedId
    : list[0].id;

  const handleSelect = (pharmacy) => {
    if (isDisabled) return;
    setSelectedId(pharmacy.id);
    if (onSelect) {
      onSelect(pharmacy);
    } else {
      storeSelectionCtx?.setSelectedStore?.(pharmacy);
    }
  };

  const pharmacyList = isSinglePharmacy ? (
    <PharmacyInfoRow {...list[0]} />
  ) : (
    <PharmacySelectList
      pharmacies={list}
      selectedId={activeId}
      onSelect={handleSelect}
      label={t("Choose Pharmacy")}
    />
  );

  return (
    <Stack
      gap="20px"
      sx={{ borderRadius: CARD_RADIUS, ...VARIANT_SX[variant].container }}
    >
      <Stack
        gap="20px"
        sx={
          isDisabled && {
            pointerEvents: "none",
            opacity: 0.6,
          }
        }
      >
        <Typography
          component="h2"
          sx={{
            fontWeight: 700,
            lineHeight: 1.1,
            color: "neutral.1050",
            ...VARIANT_SX[variant].title,
          }}
        >
          {isSinglePharmacy ? t("Pharmacy") : t("Choose Pharmacy")}
        </Typography>

        {variant === "card" ? (
          <Box sx={LIST_SCROLL_SX}>{pharmacyList}</Box>
        ) : (
          pharmacyList
        )}
      </Stack>

      {actionSlot && variant === "card" && (
        <Box ref={actionSlot.setNode} sx={ACTION_FOOTER_SX} />
      )}
    </Stack>
  );
}
