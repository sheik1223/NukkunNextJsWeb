import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import CustomSlider from "components/common/CustomSlider";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { EditButton, SelectedCheck } from "../SelectionParts";

const valueSx = {
  fontSize: "20px",
  fontWeight: 700,
  lineHeight: 1.1,
  letterSpacing: "-0.03em",
  color: "neutral.1050",
};

const mutedSx = {
  fontSize: "14px",
  fontWeight: 400,
  lineHeight: 1.2,
  letterSpacing: "-0.03em",
  color: "customColor.textDefaultSecondary",
};
function Price({ amount, original, amountSx, originalSx }) {
  return (
    <Stack direction="row" alignItems="center" gap="2px" flexWrap="wrap">
      <Typography
        component="span"
        sx={{ ...valueSx, overflowWrap: "anywhere", ...amountSx }}
      >
        {amount}
      </Typography>
      {original && (
        <Typography
          component="span"
          sx={{
            ...mutedSx,
            textDecoration: "line-through",
            color: "neutral.450",
            overflowWrap: "anywhere",
            ...originalSx,
          }}
        >
          {original}
        </Typography>
      )}
    </Stack>
  );
}


// Below this width the normal gaps leave the fare too little room for its digits.
const NARROW_PHONE = "@media (max-width: 359.95px)";

const summaryAmountSx = { fontSize: { xs: "18px", md: "20px" } };
const summaryOriginalSx = {
  fontSize: { xs: "14px", md: "16px" },
  lineHeight: 1.1,
  textDecoration: { xs: "none", md: "line-through" },
};

function Stat({ label, children, sx }) {
  return (
    <Stack gap="2px" sx={{ minWidth: 0, ...sx }}>
      <Typography
        sx={{ ...mutedSx, lineHeight: 1.1, textTransform: "capitalize" }}
      >
        {label}
      </Typography>
      {children}
    </Stack>
  );
}

function TripSelectionSummary({
  title,
  fare,
  originalFare,
  metricLabel,
  metricValue,
  onEdit,
}) {
  const { t } = useTranslation();

  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        gap: "16px",
        [NARROW_PHONE]: { gap: "8px" },
        width: "100%",
        p: "12px",
        borderRadius: "8px",
        border: "1px solid",
        borderColor: "customColor.tagBg",
        backgroundColor: "background.paper",
      }}
    >
      <Stack gap="8px" sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: "14px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            textTransform: "capitalize",
            color: "neutral.1050",
          }}
        >
          {title}
        </Typography>
        <Stack
          direction="row"
          alignItems="flex-start"
          sx={{ gap: "12px", [NARROW_PHONE]: { gap: "8px" } }}
        >
          <Stat label={t("Total Fare")}>
            <Price
              amount={fare}
              original={originalFare}
              amountSx={summaryAmountSx}
              originalSx={summaryOriginalSx}
            />
          </Stat>
          <Box
            sx={{
              width: "1px",
              alignSelf: "stretch",
              flexShrink: 0,
              backgroundColor: "customColor.tagBg",
            }}
          />
          {/* Keeps "4 Months" on one line; the fare gives way on narrow phones. */}
          <Stat label={metricLabel} sx={{ flexShrink: 0 }}>
            <Typography
              sx={{
                ...valueSx,
                whiteSpace: "nowrap",
                fontSize: { xs: "16px", md: "18px" },
                textTransform: { xs: "capitalize", md: "none" },
              }}
            >
              {metricValue}
            </Typography>
          </Stat>
        </Stack>
      </Stack>
      {onEdit && <EditButton onClick={onEdit} />}
    </Stack>
  );
}

function TripOption({ option, selected, onSelect }) {
  return (
    <ButtonBase
      component="div"
      aria-pressed={selected}
      onClick={() => onSelect?.(option.value)}
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "2px",
        width: { xs: "220px", sm: "240px" },
        maxWidth: "100%",
        p: "12px 16px",
        textAlign: "start",
        borderRadius: "8px",
        border: "1px solid",
        borderColor: selected ? "transparent" : "customColor.tagBg",
        backgroundColor: selected ? "background.default" : "background.paper",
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
        {option.title}
      </Typography>
      <Typography sx={mutedSx}>{option.subtitle}</Typography>
      <Box sx={{ mt: "6px" }}>
        <Price amount={option.price} original={option.originalPrice} />
      </Box>
      {selected && (
        <Box sx={{ position: "absolute", top: "12px", insetInlineEnd: "12px" }}>
          <SelectedCheck />
        </Box>
      )}
    </ButtonBase>
  );
}

function TripSelectionOptions({ heading, options = [], value, onChange }) {
  const { t } = useTranslation();
  const swiperRef = useRef(null);

  const reveal = (swiper, optionValue) => {
    if (!swiper || swiper.destroyed) return;
    const index = options.findIndex((option) => option.value === optionValue);
    const slide = swiper.slides?.[index];
    if (!slide) return;
    const view = swiper.el.getBoundingClientRect();
    const card = slide.getBoundingClientRect();
    if (card.left < view.left - 1 || card.right > view.right + 1) {
      swiper.slideTo(index);
    }
  };

  const handleSelect = (next) => {
    onChange?.(next);
    reveal(swiperRef.current, next);
  };

  const title = (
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
      {heading ?? t("Trip Type")}
    </Typography>
  );

  const renderOption = (option) => (
    <TripOption
      key={option.value}
      option={option}
      selected={option.value === value}
      onSelect={handleSelect}
    />
  );

  return (
    <CustomSlider
      title={title}
      items={options}
      getKey={(option) => option.value}
      renderItem={renderOption}
      slidesPerView="auto"
      spaceBetween={12}
      arrowStyle="plain"
      edgeFade
      allowOverflowY={false}
      wrapperSx={{ width: "100%" }}
      swiperProps={{
        onSwiper: (swiper) => {
          swiperRef.current = swiper;
          reveal(swiper, value);
        },
      }}
    />
  );
}

export default function TripSelection({ variant = "summary", ...props }) {
  return variant === "options" ? (
    <TripSelectionOptions {...props} />
  ) : (
    <TripSelectionSummary {...props} />
  );
}
