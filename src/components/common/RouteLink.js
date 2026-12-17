import React from "react";
import Link from "next/link";
import { Box } from "@mui/material";

const RouteLink = ({
  href,
  shallow,
  allowNewTab = true,
  external = false,
  onClick,
  children,
  sx,
  ...rest
}) => {
  if (!allowNewTab || !href) {
    return (
      <Box onClick={onClick} sx={{ cursor: "pointer", ...sx }} {...rest}>
        {children}
      </Box>
    );
  }

  return (
    <Link
      href={href}
      shallow={shallow}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      style={{ textDecoration: "none", color: "inherit", display: "contents" }}
    >
      <Box component="span" sx={{ cursor: "pointer", display: "contents", ...sx }} {...rest}>
        {children}
      </Box>
    </Link>
  );
};

export default RouteLink;
