import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { IconButton, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  SelectionBody,
  SelectionFooter,
  SelectionModal,
} from "../SelectionParts";

// Edits a trip's length (hours / days / months) or distance (km) with a - / + stepper.
// The pick stays local until "Confirm & Continue", so closing discards it.
export default function TripSelectionModal({
  open,
  onClose,
  title,
  subtitle,
  label,
  unit,
  value,
  step = 1,
  onConfirm,
}) {
  return (
    <SelectionModal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <TripStepper
        {...{ label, unit, value, step }}
        onConfirm={(next) => {
          onConfirm?.(next);
          onClose?.();
        }}
      />
    </SelectionModal>
  );
}

// Mounts with the modal, so `draft` starts from `value` on every open
function TripStepper({ label, unit, value, step, onConfirm }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(value);

  const change = (delta) =>
    setDraft((current) => Math.max(step, Number((current + delta).toFixed(2))));

  return (
    <>
      <SelectionBody>
        <Stack
          gap="12px"
          sx={{
            p: "16px",
            borderRadius: "8px",
            backgroundColor: "background.default",
          }}
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "neutral.1050",
            }}
          >
            {label}
          </Typography>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              p: "8px",
              borderRadius: "8px",
              border: "1px solid",
              borderColor: "customColor.tagBg",
              backgroundColor: "background.paper",
            }}
          >
            <IconButton
              aria-label={t("Decrease")}
              disabled={draft <= step}
              onClick={() => change(-step)}
            >
              <RemoveIcon sx={{ color: "neutral.1050" }} />
            </IconButton>
            <Typography
              sx={{
                fontSize: "16px",
                fontWeight: 400,
                letterSpacing: "-0.03em",
                color: "neutral.1050",
              }}
            >
              {draft} {unit}
            </Typography>
            <IconButton aria-label={t("Increase")} onClick={() => change(step)}>
              <AddIcon sx={{ color: "neutral.1050" }} />
            </IconButton>
          </Stack>
        </Stack>
      </SelectionBody>
      <SelectionFooter onConfirm={() => onConfirm(draft)} />
    </>
  );
}
