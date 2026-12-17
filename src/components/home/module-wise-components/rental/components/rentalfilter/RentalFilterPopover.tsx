import React, { useEffect, useState } from "react";
import {
  alpha,
  Box,
  Button,
  Checkbox,
  IconButton,
  InputBase,
  Popover,
  Slider,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useGetBrandLists } from "components/home/module-wise-components/rental/rental-api-manage/hooks/react-query/brands/useGetBrandLists";
import { getAmountWithSign } from "helper-functions/CardHelpers";

// Figma 5506-59622 "Filter Panel": a popover under the results header's
// Filter button. Edits are a draft until "Apply"; "Reset" clears everything and applies it.

export type TransmissionType =
  | "automatic"
  | "semi_automatic"
  | "manual"
  | "dual_clutch"
  | "continuously_variable";

// "all" = no rating filter, 2-4 = at least that many stars, 5 = five stars only.
export type RatingFilter = "all" | 2 | 3 | 4 | 5;

// "" = default (as returned by the API), "asc" = low to high, "desc" = high to low.
export type SortFilter = "" | "asc" | "desc";

export interface RentalFilterValues {
  sortBy: SortFilter;
  categoryIds: Array<number | string>;
  brandIds: Array<number | string>;
  // Exact number of seats; null means any.
  seats: number | null;
  rating: RatingFilter;
  // Any of these (the search takes a comma list, API §2).
  transmission: TransmissionType[];
  // [min, max]; null means the full range returned by the search.
  priceRange: [number, number] | null;
  airCondition: boolean;
  noAirCondition: boolean;
}

export const EMPTY_RENTAL_FILTERS: RentalFilterValues = {
  sortBy: "",
  categoryIds: [],
  brandIds: [],
  seats: null,
  rating: "all",
  transmission: [],
  priceRange: null,
  airCondition: false,
  noAirCondition: false,
};

export const SORT_OPTIONS: { value: SortFilter; label: string }[] = [
  { value: "", label: "Default" },
  { value: "asc", label: "Low to High" },
  { value: "desc", label: "High to Low" },
];

interface NamedItem {
  id: number | string;
  name: string;
}

interface Props {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  value: RentalFilterValues;
  onApply: (next: RentalFilterValues) => void;
  // Min / max price of the current result set (from the search response).
  priceBounds: [number | null, number | null];
  /** Unit of the price range ("per hour" …), from the searched trip (QA HS-RW-022). */
  priceUnit?: string;
}

const TRANSMISSIONS: { value: TransmissionType; label: string }[] = [
  { value: "automatic", label: "Automatic" },
  { value: "semi_automatic", label: "Semi-automatic" },
  { value: "manual", label: "Manual" },
  { value: "dual_clutch", label: "Dual Clutch" },
  { value: "continuously_variable", label: "Continuously Variable" },
];

const RATING_OPTIONS: { value: RatingFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: 2, label: "2+" },
  { value: 3, label: "3+" },
  { value: 4, label: "4+" },
  { value: 5, label: "Only 5" },
];

const COLLAPSED_ROWS = 5;
const MIN_SEATS = 1;
const MAX_SEATS = 60;
// Figma frame width.
const PANEL_WIDTH = 382;
const PANEL_EDGE_GAP = 24;
// The caller scrolls this much room under the button before opening the panel.
export const FILTER_PANEL_MIN_HEIGHT = 420;

const iconStyle = (size: number): React.CSSProperties => ({
  fontSize: `${size}px`,
  display: "flex",
  lineHeight: 1,
});

const toggleId = (list: Array<number | string>, id: number | string) =>
  list.some((item) => String(item) === String(id))
    ? list.filter((item) => String(item) !== String(id))
    : [...list, id];

const RentalFilterPopover = ({ open, anchorEl, onClose, value, onApply, priceBounds, priceUnit }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { rentalCategories } = useSelector((state: any) => state?.rentalCategoriesLists ?? {});
  const { configData } = useSelector((state: any) => state?.configData ?? {});
  const { data: brandData } = useGetBrandLists();
  const categories: NamedItem[] = Array.isArray(rentalCategories) ? rentalCategories : [];
  const brands: NamedItem[] = Array.isArray(brandData?.brands) ? brandData.brands : [];

  const [draft, setDraft] = useState<RentalFilterValues>(value);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBrands, setShowAllBrands] = useState(false);

  // Start every visit from what is currently applied.
  useEffect(() => {
    if (!open) return;
    setDraft(value);
    setPriceText([null, null]);
  }, [open, value]);

  const boundsMin = Number(priceBounds[0] ?? 0);
  const boundsMax = Math.max(Number(priceBounds[1] ?? 0), boundsMin);
  const hasBounds = boundsMax > boundsMin;
  const price: [number, number] = draft.priceRange ?? [boundsMin, boundsMax];

  const update = (partial: Partial<RentalFilterValues>) =>
    setDraft((prev) => ({ ...prev, ...partial }));

  // What is being typed in a price field, as text, while it has focus. The
  // number alone can't hold an empty field or a half-typed "5.", and snapping
  // it back to the bound on every keystroke made the fields impossible to edit.
  const [priceText, setPriceText] = useState<[string | null, string | null]>([null, null]);

  const handlePriceInput = (index: 0 | 1, event: React.ChangeEvent<HTMLInputElement>) => {
    // A half-typed number ("5.", "-") reads as empty: leave what the user typed.
    if (event.target.validity?.badInput) return;
    const raw = event.target.value;
    setPriceText((prev) => (index === 0 ? [raw, prev[1]] : [prev[0], raw]));
    if (raw === "" || Number.isNaN(Number(raw))) return;
    const next: [number, number] = [...price] as [number, number];
    next[index] = Number(raw);
    update({ priceRange: next });
  };

  // An emptied field means "no limit": the bound of the result set.
  const typedPrice = (): [number, number] => [
    priceText[0] === "" ? boundsMin : price[0],
    priceText[1] === "" ? boundsMax : price[1],
  ];

  const handlePriceBlur = (event: React.FocusEvent) => {
    // Tabbing from Min to Max: the user is not done yet, Apply will normalise.
    const next = event.relatedTarget as HTMLElement | null;
    if (next?.closest?.("[data-price-field]")) return;
    const [typedLow, typedHigh] = typedPrice();
    // A min above the max is swapped, not clamped.
    const [low, high] = typedLow <= typedHigh ? [typedLow, typedHigh] : [typedHigh, typedLow];
    const clampedLow = Math.min(Math.max(low, boundsMin), boundsMax);
    const clampedHigh = Math.min(Math.max(high, clampedLow), boundsMax);
    update({ priceRange: [clampedLow, clampedHigh] });
    setPriceText([null, null]);
  };

  const handleApply = () => {
    // Applied as typed even without leaving the field: a min above the max is
    // swapped, and both are kept inside the result range.
    const [typedLow, typedHigh] = typedPrice();
    const [rawLow, rawHigh] = [Number(typedLow) || 0, Number(typedHigh) || 0];
    const [low, high] = rawLow <= rawHigh ? [rawLow, rawHigh] : [rawHigh, rawLow];
    const clampedLow = Math.min(Math.max(low, boundsMin), boundsMax);
    const clampedHigh = Math.min(Math.max(high, clampedLow), boundsMax);
    // A range equal to the bounds is "no price filter".
    const isFullRange = clampedLow <= boundsMin && clampedHigh >= boundsMax;
    onApply({ ...draft, priceRange: isFullRange ? null : [clampedLow, clampedHigh] });
    onClose();
  };

  // Clears every filter and applies the cleared set at once (× still keeps the
  // applied set).
  const handleReset = () => {
    // Sort By lives on the results header, not in this panel: Reset keeps it.
    const cleared = { ...EMPTY_RENTAL_FILTERS, sortBy: draft.sortBy };
    setDraft(cleared);
    setPriceText([null, null]);
    onApply(cleared);
    onClose();
  };

  // Ends above the viewport's edge; a taller panel would be pushed up over the button.
  const spaceBelowAnchor =
    open && anchorEl
      ? window.innerHeight - anchorEl.getBoundingClientRect().bottom - PANEL_EDGE_GAP
      : FILTER_PANEL_MIN_HEIGHT;
  const panelMaxHeight = Math.max(FILTER_PANEL_MIN_HEIGHT, Math.min(spaceBelowAnchor, 760));

  const textSecondary = theme.palette.customColor?.textSecondary ?? theme.palette.neutral[500];
  const fieldBorder = theme.palette.customColor?.tagBg ?? theme.palette.divider;
  const divider = theme.palette.background.secondary;

  const sectionTitleSx = {
    px: 1.5,
    py: 0.5,
    fontSize: "18px",
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: "-0.54px",
    color: theme.palette.neutral[1050],
  };

  const rowLabelSx = {
    flex: 1,
    minWidth: 0,
    fontSize: "16px",
    fontWeight: 400,
    // Taller than the 1.1 used elsewhere: overflow hidden would clip g, p and y.
    lineHeight: 1.4,
    letterSpacing: "-0.48px",
    color: theme.palette.neutral[1050],
    textTransform: "capitalize",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  };

  const checkboxSx = {
    p: 0,
    color: theme.palette.neutral[450],
    "&.Mui-checked": { color: theme.palette.primary.main },
    "& .MuiSvgIcon-root": { fontSize: "20px" },
  };

  const seeMoreSx = {
    alignSelf: "center",
    height: "18px",
    minHeight: 0,
    py: 0,
    px: 1.5,
    minWidth: 0,
    gap: 0.5,
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: 500,
    lineHeight: 1.1,
    letterSpacing: "-0.48px",
    textTransform: "capitalize",
    color: theme.palette.text.info,
    "&:hover": { backgroundColor: "transparent", textDecoration: "underline" },
  };

  const footerButtonSx = {
    flex: 1,
    height: "36px",
    px: 2,
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: "-0.42px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": { boxShadow: "none" },
  };

  const priceInputSx = {
    flex: 1,
    minWidth: 0,
    height: "36px",
    border: `1px solid ${fieldBorder}`,
    borderRadius: "8px",
    overflow: "hidden",
    backgroundColor: theme.palette.background.paper,
    display: "flex",
    alignItems: "center",
    "&:focus-within": { borderColor: theme.palette.primary.main },
  };

  // A checkbox row; `onToggle` flips the item, `checked` says whether it is on.
  const renderRow = (key: string, label: string, checked: boolean, onToggle: () => void) => (
    <Stack
      key={key}
      component="label"
      direction="row"
      alignItems="center"
      gap={1}
      sx={{
        minHeight: "36px",
        px: 1.5,
        py: 1,
        borderRadius: "4px",
        cursor: "pointer",
        "&:hover": { backgroundColor: theme.palette.background.default },
      }}
    >
      <Typography component="span" sx={rowLabelSx}>
        {label}
      </Typography>
      <Checkbox checked={checked} onChange={onToggle} sx={checkboxSx} inputProps={{ "aria-label": label }} />
    </Stack>
  );

  const renderList = (
    title: string,
    items: NamedItem[],
    selected: Array<number | string>,
    field: "categoryIds" | "brandIds",
    expanded: boolean,
    setExpanded: (next: boolean) => void
  ) => {
    if (!items.length) return null;
    const visible = expanded ? items : items.slice(0, COLLAPSED_ROWS);
    return (
      <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
        <Typography sx={sectionTitleSx}>{t(title)}</Typography>
        <Stack sx={{ gap: "2px" }}>
          {visible.map((item) =>
            renderRow(
              String(item.id),
              t(item.name),
              selected.some((id) => String(id) === String(item.id)),
              () => update({ [field]: toggleId(selected, item.id) } as Partial<RentalFilterValues>)
            )
          )}
        </Stack>
        {items.length > COLLAPSED_ROWS && (
          <Button onClick={() => setExpanded(!expanded)} sx={seeMoreSx}>
            {t(expanded ? "See Less" : "See More")}
            <i className={expanded ? "fi fi-rr-angle-small-up" : "fi fi-rr-angle-small-down"} style={iconStyle(16)} />
          </Button>
        )}
      </Stack>
    );
  };

  // flexShrink 0: inside the scrolling flex column a fixed-height box would
  // otherwise be squeezed when the content overflows.
  const sectionDivider = <Box sx={{ mx: 0.5, height: "2px", flexShrink: 0, backgroundColor: divider }} />;

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      slotProps={{
        paper: {
          sx: {
            mt: { xs: 0, sm: 1 },
            width: { xs: "100vw", sm: `${PANEL_WIDTH}px` },
            maxWidth: { xs: "100vw", sm: "calc(100% - 32px)" },
            // Phones: a full-screen sheet; header and Reset / Apply stay put
            // while the groups scroll (QA HS-RW-030 / 031).
            height: { xs: "100dvh", sm: "auto" },
            maxHeight: { xs: "100dvh", sm: `${panelMaxHeight}px` },
            // Phones only. Written as `{ xs: …, sm: undefined }` the rule would
            // apply at every width and pin the panel to the screen's corner.
            [theme.breakpoints.down("sm")]: {
              top: "0 !important",
              left: "0 !important",
            },
            display: "flex",
            flexDirection: "column",
            overflowX: "hidden",
            borderRadius: { xs: 0, sm: "16px" },
            backgroundColor: theme.palette.background.paper,
            boxShadow: `0px 4px 16px ${alpha(theme.palette.common.black, theme.palette.mode === "dark" ? 0.6 : 0.12)}`,
          },
        },
      }}
    >
      {/* Heading */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        sx={{
          position: "relative",
          zIndex: 1,
          px: 1,
          py: 1.5,
          flexShrink: 0,
          // Figma "Drop Shadow/100": the heading's bottom edge.
          boxShadow: `0px 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === "dark" ? 0.4 : 0.05)}`,
        }}
      >
        <Typography
          sx={{
            flex: 1,
            px: 1.5,
            fontSize: "24px",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-1.2px",
            color: theme.palette.neutral[1050],
          }}
        >
          {t("Filter")}
        </Typography>
        <IconButton
          aria-label={t("Close")}
          onClick={onClose}
          sx={{ width: 36, height: 36, p: 1, borderRadius: "8px", color: theme.palette.neutral[1050] }}
        >
          <i className="fi fi-rr-cross" style={iconStyle(16)} />
        </IconButton>
      </Stack>

      {/* Sections */}
      <Stack sx={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden", gap: "4px" }}>
        {renderList("Category", categories, draft.categoryIds, "categoryIds", showAllCategories, setShowAllCategories)}
        {categories.length > 0 && sectionDivider}

        <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
          <Typography sx={{ ...sectionTitleSx, color: textSecondary }}>{t("Seats")}</Typography>
          <Stack
            direction="row"
            alignItems="center"
            sx={{
              mx: 1.5,
              // 44px outer box with the 36px buttons inside (Figma "Add Button").
              height: "44px",
              boxSizing: "border-box",
              p: "3px",
              border: `1px solid ${fieldBorder}`,
              borderRadius: "8px",
            }}
          >
            <IconButton
              aria-label={t("Decrease")}
              disabled={!draft.seats}
              onClick={() =>
                update({ seats: draft.seats && draft.seats > MIN_SEATS ? draft.seats - 1 : null })
              }
              sx={{ width: 36, height: 36, borderRadius: "8px", color: theme.palette.neutral[1050] }}
            >
              <i className="fi fi-rr-minus" style={iconStyle(16)} />
            </IconButton>
            <Typography
              sx={{
                flex: 1,
                textAlign: "center",
                fontSize: "18px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.54px",
                color: draft.seats ? theme.palette.neutral[1050] : textSecondary,
              }}
            >
              {draft.seats ? draft.seats : t("Any")}
            </Typography>
            <IconButton
              aria-label={t("Increase")}
              disabled={(draft.seats ?? 0) >= MAX_SEATS}
              onClick={() => update({ seats: Math.min(MAX_SEATS, (draft.seats ?? MIN_SEATS - 1) + 1) })}
              sx={{ width: 36, height: 36, borderRadius: "8px", color: theme.palette.neutral[1050] }}
            >
              <i className="fi fi-rr-plus" style={iconStyle(16)} />
            </IconButton>
          </Stack>
        </Stack>
        {sectionDivider}

        <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
          <Typography sx={sectionTitleSx}>{t("Transmission")}</Typography>
          <Stack sx={{ gap: "2px" }}>
            {TRANSMISSIONS.map((option) =>
              renderRow(
                option.value,
                t(option.label),
                draft.transmission.includes(option.value),
                () =>
                  update({
                    transmission: toggleId(draft.transmission, option.value) as TransmissionType[],
                  })
              )
            )}
          </Stack>
        </Stack>
        {sectionDivider}

        {hasBounds && (
          <>
            <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
              <Typography sx={sectionTitleSx}>
                {t("Price Range")}
                {configData?.currency_symbol || priceUnit
                  ? ` (${[configData?.currency_symbol, priceUnit ? t(priceUnit) : ""]
                      .filter(Boolean)
                      .join(" ")})`
                  : ""}
              </Typography>
              <Stack sx={{ px: 1.5, py: 1, gap: 1.5 }}>
                <Stack direction="row" alignItems="center" gap="10px">
                  {([0, 1] as const).map((index) => (
                    <React.Fragment key={index}>
                    {index === 1 && (
                      <Box aria-hidden sx={{ width: "6px", height: "1px", flexShrink: 0, backgroundColor: theme.palette.neutral[1050] }} />
                    )}
                    <Box sx={priceInputSx} data-price-field>
                      <Typography
                        component="span"
                        sx={{ px: 1.5, fontSize: "16px", lineHeight: 1.3, color: textSecondary, whiteSpace: "nowrap" }}
                      >
                        {t(index === 0 ? "Min" : "Max")}
                      </Typography>
                      <InputBase
                        type="number"
                        value={priceText[index] ?? price[index]}
                        onChange={(event) => handlePriceInput(index, event as React.ChangeEvent<HTMLInputElement>)}
                        onBlur={handlePriceBlur}
                        inputProps={{ min: boundsMin, max: boundsMax, "aria-label": t(index === 0 ? "Min" : "Max") }}
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          height: "100%",
                          px: 2,
                          borderLeft: `1px solid ${fieldBorder}`,
                          fontSize: "16px",
                          letterSpacing: "-0.48px",
                          color: theme.palette.neutral[1050],
                          "& input": { p: 0, textAlign: "left" },
                        }}
                      />
                    </Box>
                    </React.Fragment>
                  ))}
                </Stack>
                <Box>
                  <Slider
                    value={price}
                    min={boundsMin}
                    max={boundsMax}
                    step={0.01}
                    onChange={(_, next) => Array.isArray(next) && update({ priceRange: [next[0], next[1]] })}
                    disableSwap
                    sx={{
                      py: 1,
                      "& .MuiSlider-rail": { height: 4, opacity: 1, backgroundColor: fieldBorder },
                      "& .MuiSlider-track": {
                        height: 4,
                        border: 0,
                        backgroundColor: theme.palette.customColor?.textNeutral ?? theme.palette.neutral[1050],
                      },
                      "& .MuiSlider-thumb": {
                        width: 20,
                        height: 20,
                        backgroundColor: theme.palette.background.paper,
                        border: `2px solid ${theme.palette.customColor?.textNeutral ?? theme.palette.neutral[1050]}`,
                        boxShadow: "none",
                        "&:hover, &.Mui-focusVisible": { boxShadow: "none" },
                      },
                    }}
                  />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography sx={{ fontSize: "14px", lineHeight: 1.3, color: theme.palette.neutral[1050] }}>
                      {getAmountWithSign(boundsMin, false)}
                    </Typography>
                    <Typography sx={{ fontSize: "14px", lineHeight: 1.3, color: theme.palette.neutral[1050] }}>
                      {getAmountWithSign(boundsMax, false)}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </Stack>
            {sectionDivider}
          </>
        )}

        <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
          <Typography sx={sectionTitleSx}>{t("Ratings")}</Typography>
          <Stack
            direction="row"
            role="radiogroup"
            aria-label={t("Ratings")}
            sx={{ mx: 1.5, p: 0.5, border: `1px solid ${fieldBorder}`, borderRadius: "8px" }}
          >
            {RATING_OPTIONS.map((option) => {
              const active = draft.rating === option.value;
              return (
                <Box
                  key={String(option.value)}
                  component="button"
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update({ rating: option.value })}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    height: "36px",
                    px: 2,
                    border: 0,
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: "14px",
                    fontWeight: 600,
                    lineHeight: 1.2,
                    letterSpacing: "-0.42px",
                    whiteSpace: "nowrap",
                    backgroundColor: active ? theme.palette.primary.main : "transparent",
                    color: active ? theme.palette.primary.contrastText : theme.palette.neutral[1050],
                    transition: "background-color 0.2s ease, color 0.2s ease",
                    "&:hover": {
                      backgroundColor: active ? theme.palette.primary.main : theme.palette.background.default,
                    },
                  }}
                >
                  {t(option.label)}
                </Box>
              );
            })}
          </Stack>
        </Stack>
        {sectionDivider}

        {renderList("Brands", brands, draft.brandIds, "brandIds", showAllBrands, setShowAllBrands)}
        {brands.length > 0 && sectionDivider}

        <Stack sx={{ px: 1, py: 2, gap: 1, flexShrink: 0 }}>
          <Typography sx={sectionTitleSx}>{t("Cooling")}</Typography>
          <Stack sx={{ gap: "2px" }}>
            {renderRow("ac", t("Air Conditioned"), draft.airCondition, () => update({ airCondition: !draft.airCondition }))}
            {renderRow("non-ac", t("Non Air Conditioned"), draft.noAirCondition, () =>
              update({ noAirCondition: !draft.noAirCondition })
            )}
          </Stack>
        </Stack>
      </Stack>

      {/* Bottom nav */}
      <Stack
        direction="row"
        gap={1.5}
        sx={{
          position: "relative",
          zIndex: 1,
          px: 2.5,
          pt: 1.5,
          pb: 2,
          flexShrink: 0,
          // Figma "Drop Shadow/100 top": the footer's top edge.
          boxShadow: `0px -1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === "dark" ? 0.4 : 0.05)}`,
        }}
      >
        <Button
          onClick={handleReset}
          sx={{
            ...footerButtonSx,
            color: theme.palette.neutral[1050],
            backgroundColor: theme.palette.background.secondary,
            "&:hover": { backgroundColor: theme.palette.background.default, boxShadow: "none" },
          }}
        >
          {t("Reset")}
        </Button>
        <Button variant="contained" onClick={handleApply} sx={footerButtonSx}>
          {t("Apply")}
        </Button>
      </Stack>
    </Popover>
  );
};

export default RentalFilterPopover;
