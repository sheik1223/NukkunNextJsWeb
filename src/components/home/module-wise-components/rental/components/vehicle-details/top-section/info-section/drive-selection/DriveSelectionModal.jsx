import { Box, ButtonBase, Stack } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  SelectionBody,
  SelectionFooter,
  SelectionModal,
} from "../SelectionParts";
import { DriveOptionContent } from "./DriveSelection";

export default function DriveSelectionModal({
  open,
  onClose,
  options = [],
  value,
  onConfirm,
}) {
  const { t } = useTranslation();

  return (
    <SelectionModal
      open={open}
      onClose={onClose}
      title={t("Select Driving Option")}
      subtitle={t("Choose how you want to rent.")}
    >
      <DriveChoices
        {...{ options, value }}
        onConfirm={(next) => {
          onConfirm?.(next);
          onClose?.();
        }}
      />
    </SelectionModal>
  );
}

function DriveChoices({ options, value, onConfirm }) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(value);

  return (
    <>
      <SelectionBody>
        <Stack
          role="radiogroup"
          aria-label={t("Select Driving Option")}
          gap="12px"
          sx={{
            p: "16px",
            borderRadius: "8px",
            backgroundColor: "background.default",
          }}
        >
          {options.map((option) => {
            const selected = option.value === draft;
            return (
              <ButtonBase
                key={option.value}
                component="div"
                role="radio"
                aria-checked={selected}
                aria-disabled={option.disabled || undefined}
                disabled={option.disabled}
                onClick={() => setDraft(option.value)}
                sx={{
                  opacity: option.disabled ? 0.5 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  gap: "16px",
                  width: "100%",
                  p: "12px",
                  textAlign: "start",
                  border: "1px solid",
                  borderColor: selected ? "customColor.tagBg" : "transparent",
                  borderRadius: selected ? "4px" : "8px",
                }}
              >
                <DriveOptionContent
                  icon={option.icon}
                  title={option.title}
                  description={option.disabledReason || option.description}
                  titleSx={{ fontSize: { xs: "14px", md: "16px" } }}
                  descriptionSx={{ fontSize: { xs: "12px", md: "14px" } }}
                />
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
                    borderColor: selected
                      ? "customColor.radioSelected"
                      : "neutral.450",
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
              </ButtonBase>
            );
          })}
        </Stack>
      </SelectionBody>
      <SelectionFooter onConfirm={() => onConfirm(draft)} />
    </>
  );
}
