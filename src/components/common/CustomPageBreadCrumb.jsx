import { useMediaQuery, useTheme } from "@mui/material";
import React from "react";
import RouteLink from "./RouteLink";

// ─── Helpers ───────────────────────────────────────────────────────────────

const parseHref = (href = "") => {
  const [pathname, search] = href.split("?");
  const query = Object.fromEntries(new URLSearchParams(search || ""));
  return { pathname, query };
};

// ─── Component ─────────────────────────────────────────────────────────────

const CustomPageBreadCrumb = ({
  items = [],
  color,
  fontSize: fontSizeProp,
  mobileFontSize,
  fontWeight = 500,
  linkLast = false,
  underline = true,
  gap = "4px",
  lineHeight = 1.1,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const fontSize =
    (isMobile && mobileFontSize) ||
    fontSizeProp ||
    (isMobile ? "12px" : "14px");
  const iconSize = fontSize;

  if (!items.length) return null;

  const resolvedColor = color || theme.palette.customColor.textDefaultSecondary;
  const resolvedIconColor = color || theme.palette.customColor.deliveryText;
  const resolvedSeparatorColor = color || theme.palette.neutral[1050];

  const baseStyle = {
    display: "flex",
    alignItems: "center",
    gap: isMobile ? "10px" : "4px",
    fontSize,
    fontWeight,
    lineHeight,
    letterSpacing: "-0.03em",
    textTransform: "capitalize",
    color: resolvedColor,
    whiteSpace: "nowrap",
  };

  const linkStyle = {
    ...baseStyle,
    cursor: "pointer",
    userSelect: "none",
    textDecoration: "none",
  };

  const iconStyle = {
    display: "flex",
    alignItems: "center",
    lineHeight: 1,
    flexShrink: 0,
    color: resolvedIconColor,
    ...(isMobile
      ? {}
      : {
          width: iconSize,
          height: iconSize,
          justifyContent: "center",
        }),
  };

  return (
    <nav
      aria-label="breadcrumb"
      style={{
        display: "flex",
        alignItems: "center",
        gap,
        flexWrap: "nowrap",
        minWidth: 0,
      }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isStaticLast = isLast && !(linkLast && item.onRedirect);

        const iconEl = item.icon ? (
          <span className="bcl-icon" style={iconStyle}>
            {item.icon}
          </span>
        ) : null;

        const sep =
          index > 0 ? (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
                color: resolvedSeparatorColor,
              }}
            >
              <i
                className="fi fi-rs-angle-small-right"
                style={{
                  fontSize: iconSize,
                  display: "flex",
                  lineHeight: 1,
                  transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
                }}
              />
            </span>
          ) : null;

        if (isStaticLast) {
          return (
            <React.Fragment key={item.key}>
              {sep}
              <span
                style={{
                  ...baseStyle,
                  maxWidth: "200px",
                  overflow: "hidden",
                }}
              >
                {iconEl}
                <span
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    display: "block",
                  }}
                >
                  {item.label}
                </span>
              </span>
            </React.Fragment>
          );
        }

        // onRedirect items become real links (Cmd/Ctrl/middle-click opens a
        // new tab); plain onClick-only items (no href to point at) stay as
        // a non-link clickable span.
        const handleClick = !item.onRedirect && typeof item.onClick === "function"
          ? item.onClick
          : undefined;

        const handleKeyDown = handleClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined;

        const itemEl = (
          <span
            role={item.onRedirect ? "link" : "button"}
            tabIndex={0}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            style={linkStyle}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = theme.palette.primary.main;
              const icon = e.currentTarget.querySelector(".bcl-icon");
              if (icon) icon.style.color = theme.palette.primary.main;
              const underline =
                e.currentTarget.querySelector(".bcl-underline");
              if (underline)
                underline.style.backgroundColor = theme.palette.primary.main;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = baseStyle.color;
              const icon = e.currentTarget.querySelector(".bcl-icon");
              if (icon) icon.style.color = resolvedIconColor;
              const underline =
                e.currentTarget.querySelector(".bcl-underline");
              if (underline)
                underline.style.backgroundColor = baseStyle.color;
            }}
          >
            {iconEl}
            <span style={{ position: "relative" }}>
              {item.label}
              {underline && (
                <span
                  className="bcl-underline"
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: isMobile ? "-2px" : 0,
                    height: "1px",
                    backgroundColor: resolvedColor,
                  }}
                />
              )}
            </span>
          </span>
        );

        return (
          <React.Fragment key={item.key}>
            {sep}
            {item.onRedirect ? (
              <RouteLink href={parseHref(item.onRedirect)}>{itemEl}</RouteLink>
            ) : (
              itemEl
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default CustomPageBreadCrumb;
