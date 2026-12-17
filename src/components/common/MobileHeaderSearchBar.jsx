import { Box, IconButton, InputBase, Stack, Typography, useTheme } from "@mui/material";
import { useRouter } from "next/router";
import { useLayoutEffect, useRef, useState } from "react";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";

const MobileHeaderSearchBar = ({
  title,
  onBack,
  showSearch = true,
  searchValue = "",
  onSearchChange,
  onSearchCommit,
  searchPlaceholder,
  onFilterOpen,
  filterCount = 0,
}) => {
  const theme = useTheme();
  const router = useRouter();
  const barRef = useRef(null);
  const [barHeight, setBarHeight] = useState(0);

  useLayoutEffect(() => {
    const node = barRef.current;
    if (!node) return;

    const applyHeight = (height) => {
      setBarHeight(height);
      document.documentElement.style.setProperty(
        "--mobile-sticky-header-height",
        `${height}px`,
      );
    };

    applyHeight(node.getBoundingClientRect().height);

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      applyHeight(node.getBoundingClientRect().height);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [showSearch]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    const moduleParam =
      typeof router.query.module === "string"
        ? router.query.module
        : getCurrentModuleType();
    router.push(`/home?module=${moduleParam}`);
  };

  const handleClear = () => {
    onSearchChange?.("");
    onSearchCommit?.("");
  };

  return (
    <>
      <Box
        sx={{
          display: { xs: "block", md: "none" },
          height: barHeight || undefined,
        }}
      />
      <Box
        ref={barRef}
        sx={{
          display: { xs: "block", md: "none" },
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: theme.zIndex.appBar,
          width: "100%",
          backgroundColor: "background.paper",
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
      <Stack
        direction="row"
        alignItems="center"
        gap="8px"
        sx={{ px: "16px", py: "12px" }}
      >
        <Box
          onClick={handleBack}
          sx={{
            width: 36,
            height: 36,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "8px",
            cursor: "pointer",
            flexShrink: 0,
            "&:active": {
              backgroundColor: theme.palette.background.secondary,
            },
          }}
        >
          <i
            className="fi fi-rr-arrow-small-left"
            style={{
              fontSize: "20px",
              lineHeight: 1,
              display: "flex",
              color: theme.palette.neutral[1050],
            }}
          />
        </Box>
        <Typography
          sx={{
            fontSize: "18px",
            fontWeight: 700,
            color: "neutral.1050",
            letterSpacing: "-0.54px",
            lineHeight: 1.1,
          }}
        >
          {title}
        </Typography>
      </Stack>

      {showSearch && (
        <Stack
          direction="row"
          alignItems="center"
          gap="8px"
          sx={{ px: "16px", pb: "10px" }}
        >
          <Box
            sx={{
              flex: 1,
              height: 40,
              px: "14px",
              borderRadius: "9999px",
              backgroundColor: "background.secondary",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <i
              className="fi fi-rr-search"
              style={{
                fontSize: "15px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[450],
              }}
            />
            <InputBase
              fullWidth
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onSearchCommit?.(searchValue);
              }}
              onBlur={() => onSearchCommit?.(searchValue)}
              placeholder={searchPlaceholder}
              sx={{ fontSize: "15px" }}
            />
            {searchValue ? (
              <IconButton size="small" onClick={handleClear} sx={{ p: 0 }}>
                <i
                  className="fi fi-rr-cross-small"
                  style={{
                    fontSize: "15px",
                    lineHeight: 1,
                    display: "flex",
                    color: theme.palette.neutral[450],
                  }}
                />
              </IconButton>
            ) : null}
          </Box>
          <Box
            onClick={onFilterOpen}
            sx={{
              position: "relative",
              width: 40,
              height: 40,
              borderRadius: "8px",
              backgroundColor: "background.secondary",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <i
              className="fi fi-ss-sliders-v"
              style={{
                fontSize: "16px",
                lineHeight: 1,
                display: "flex",
                color: theme.palette.neutral[1050],
              }}
            />
            {filterCount > 0 && (
              <Box
                sx={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  backgroundColor: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  sx={{
                    fontSize: "10px",
                    fontWeight: 700,
                    color: "#fff",
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {filterCount}
                </Typography>
              </Box>
            )}
          </Box>
        </Stack>
      )}
      </Box>
    </>
  );
};

export default MobileHeaderSearchBar;
