import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { EditButton, SelectedCheck } from "../SelectionParts";

export function DriveOptionContent({
  icon,
  title,
  description,
  titleSx,
  descriptionSx,
}) {
  return (
    <>
      <Box
        component="img"
        src={icon}
        alt=""
        sx={{ flexShrink: 0, width: "24px", height: "24px" }}
      />
      <Stack gap="2px" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            textTransform: "capitalize",
            color: "neutral.1050",
            ...titleSx,
          }}
        >
          {title}
        </Typography>
        <Typography
          noWrap
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            lineHeight: 1.2,
            letterSpacing: "-0.03em",
            color: "customColor.textDefaultSecondary",
            ...descriptionSx,
          }}
        >
          {description}
        </Typography>
      </Stack>
    </>
  );
}

function DriveSelectionSummary({ icon, title, description, onEdit }) {
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap="16px"
      sx={{
        width: "100%",
        p: "12px",
        borderRadius: "8px",
        border: "1px solid",
        borderColor: "customColor.tagBg",
        backgroundColor: "background.paper",
      }}
    >
      <DriveOptionContent {...{ icon, title, description }} />
      {onEdit && <EditButton onClick={onEdit} />}
    </Stack>
  );
}

function DriveSelectionOptions({ heading, options = [], value, onChange }) {
  const { t } = useTranslation();

  return (
    <Stack gap="12px" sx={{ width: "100%" }}>
      <Typography
        component="h2"
        sx={{
          fontSize: "16px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          textTransform: "capitalize",
          color: "customColor.textDefaultSecondary",
        }}
      >
        {heading ?? t("Driven By")}
      </Typography>
      <Stack
        role="radiogroup"
        aria-label={t("Driven By")}
        sx={{
          overflow: "hidden",
          borderRadius: "8px",
          border: "1px solid",
          borderColor: "customColor.tagBg",
          backgroundColor: "background.paper",
        }}
      >
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <ButtonBase
              key={option.value}
              component="div"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange?.(option.value)}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
                gap: "16px",
                width: "100%",
                px: "12px",
                py: "16px",
                textAlign: "start",
                backgroundColor: selected ? "background.default" : "transparent",
              }}
            >
              <DriveOptionContent
                icon={option.icon}
                title={option.title}
                description={option.description}
              />
              {selected && <SelectedCheck />}
            </ButtonBase>
          );
        })}
      </Stack>
    </Stack>
  );
}

export default function DriveSelection({ variant = "summary", ...props }) {
  return variant === "options" ? (
    <DriveSelectionOptions {...props} />
  ) : (
    <DriveSelectionSummary {...props} />
  );
}
