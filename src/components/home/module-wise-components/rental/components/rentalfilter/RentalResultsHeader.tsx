import React from "react";
import {
  Badge,
  Box,
  Button,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import { useTranslation } from "react-i18next";
import { SORT_OPTIONS, type SortFilter } from "./RentalFilterPopover";

// Figma 5506-59492 "Results Header": count on the left, search + filter on the right.

interface RentalResultsHeaderProps {
  total?: number;
  loading?: boolean;
  // Receives the click so the caller can anchor the filter popover to the button.
  onFilterClick: (event: React.MouseEvent<HTMLElement>) => void;
  activeFilterCount?: number;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Active price sort, shown on the Sort By control (QA HS-RW-021). */
  sortBy?: SortFilter;
  onSortChange?: (value: SortFilter) => void;
}

const RentalResultsHeader = ({
  total,
  loading = false,
  onFilterClick,
  activeFilterCount = 0,
  searchValue = "",
  onSearchChange,
  sortBy = "",
  onSortChange,
}: RentalResultsHeaderProps) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const count = Number(total) || 0;
  const hasActiveFilter = activeFilterCount > 0;
  const [sortAnchor, setSortAnchor] = React.useState<HTMLElement | null>(null);
  const sortLabel = SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "Default";

  return (
    <Stack
      direction="row"
      alignItems="center"
      flexWrap="wrap"
      sx={{
        gap: 2,
        pt: { xs: 1.5, md: "27px" },
        pb: { xs: 1.5, md: 2 },
        mb: { xs: 2, md: "20px" },
        borderBottom: `1px solid ${theme.palette.customColor?.tagBg ?? theme.palette.divider}`,
      }}
    >
      <Box sx={{ flex: { xs: "1 1 100%", sm: 1 }, minWidth: 0 }}>
        {loading ? (
          <Skeleton variant="text" width={200} sx={{ fontSize: { xs: "16px", md: "24px" } }} />
        ) : (
          <Typography
            sx={{
              fontSize: { xs: "16px", md: "18px" },
              fontWeight: 700,
              lineHeight: 1.2,
              color: theme.palette.neutral[1050],
            }}
          >
            <bdi>{`${count} ${t(count === 1 ? "Vehicle Found" : "Vehicles Found")}`}</bdi>
          </Typography>
        )}
      </Box>
      <Stack direction="row" alignItems="center" sx={{ gap: { xs: 1, md: 2 }, flex: { xs: "1 1 auto", sm: "0 0 auto" }, minWidth: 0 }}>
        {onSearchChange ? (
          <Box
            sx={{
              display: "flex",
              flex: { xs: 1, sm: "0 0 auto" },
              minWidth: 0,
              width: { xs: "auto", sm: 200 },
              height: 40,
              borderRadius: "8px",
              backgroundColor: theme.palette.background.paper,
              border: `1px solid ${theme.palette.divider}`,
              alignItems: "center",
              gap: 1,
              px: 1.5,
              flexShrink: 0,
              transition: "border-color 120ms ease, box-shadow 120ms ease",
              "&:focus-within": {
                borderColor: theme.palette.primary.main,
              },
            }}
          >
            <i
              className="fi fi-rs-search"
              style={{ fontSize: "16px", display: "flex", lineHeight: 1, color: theme.palette.text.primary }}
            />
            <InputBase
              placeholder={t("Search from here")}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              sx={{
                flex: 1,
                fontSize: 14,
                lineHeight: 1.3,
                color: theme.palette.text.primary,
                "& input::placeholder": {
                  color: theme.palette.neutral?.[400] ?? "#A3A3A3",
                  opacity: 1,
                },
              }}
            />
          </Box>
        ) : null}

        {onSortChange ? (
          <>
            <Button
              onClick={(event) => setSortAnchor(event.currentTarget)}
              aria-haspopup="menu"
              aria-expanded={Boolean(sortAnchor)}
              aria-label={`${t("Sort By")}: ${t(sortLabel)}`}
              sx={{
                flexShrink: 0,
                height: { xs: "38px", md: "41px" },
                minWidth: { xs: "38px", md: 0 },
                px: { xs: 1, md: 1.5 },
                gap: 1,
                borderRadius: "8px",
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${sortBy ? theme.palette.primary.main : theme.palette.divider}`,
                color: sortBy ? theme.palette.primary.main : theme.palette.neutral[1050],
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: 1.2,
                letterSpacing: "-0.42px",
                textTransform: "none",
                whiteSpace: "nowrap",
                "&:hover": {
                  backgroundColor: theme.palette.background.paper,
                  borderColor: theme.palette.primary.main,
                },
              }}
            >
              <SwapVertIcon sx={{ fontSize: "18px" }} />
              {/* Phones keep the row to search + two icon buttons. */}
              <Box component="span" sx={{ display: { xs: "none", md: "inline" } }}>
                {t("Sort By")}: {t(sortLabel)}
              </Box>
            </Button>
            <Menu
              anchorEl={sortAnchor}
              open={Boolean(sortAnchor)}
              onClose={() => setSortAnchor(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
              PaperProps={{ sx: { mt: 1, minWidth: "180px", borderRadius: "8px" } }}
            >
              {SORT_OPTIONS.map((option) => (
                <MenuItem
                  key={option.value || "default"}
                  selected={option.value === sortBy}
                  onClick={() => {
                    onSortChange(option.value);
                    setSortAnchor(null);
                  }}
                  sx={{ fontSize: "14px", minHeight: "36px" }}
                >
                  {t(option.label)}
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : null}

        <Tooltip title={t("Filter")} arrow>
          <Badge
            badgeContent={activeFilterCount}
            invisible={!hasActiveFilter}
            color="primary"
            sx={{
              "& .MuiBadge-badge": {
                fontSize: "10px",
                height: "16px",
                minWidth: "16px",
              },
            }}
          >
            <IconButton
              onClick={onFilterClick}
              aria-label={t("Filter")}
              sx={{
                width: { xs: "38px", md: "41px" },
                height: { xs: "38px", md: "41px" },
                borderRadius: "8px",
                backgroundColor: theme.palette.background.paper,
                border: `1px solid ${hasActiveFilter ? theme.palette.primary.main : theme.palette.divider}`,
                color: hasActiveFilter ? theme.palette.primary.main : theme.palette.neutral[1050],
                transition: "all 120ms ease",
                "&:hover": {
                  backgroundColor: theme.palette.background.paper,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                },
              }}
            >
              <i className="fi fi-rr-sliders-v" style={{ fontSize: "16px", display: "flex", lineHeight: 1 }} />
            </IconButton>
          </Badge>
        </Tooltip>
      </Stack>
    </Stack>
  );
};

export default RentalResultsHeader;
