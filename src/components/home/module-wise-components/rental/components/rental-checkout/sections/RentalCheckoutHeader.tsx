import {
  Box,
  Breadcrumbs,
  Link as MuiLink,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";

interface Crumb {
  label: string;
  href: string;
}

interface Props {
  provider?: { id?: number | string; slug?: string; name?: string } | null;
  vehicle?: { id?: number | string; slug?: string; name?: string } | null;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

/** "Checkout" title with Home › provider › vehicle › Checkout. */
const RentalCheckoutHeader = ({ provider, vehicle }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const linkSx = {
    fontSize: "12px",
    lineHeight: 1.3,
    color: theme.palette.customColor.textSecondary,
    textDecorationColor: "currentColor",
  };

  const router = useRouter();
  const fromSearch = router.query.from === "from_search";
  const crumbs: Crumb[] = [];
  if (provider?.name) {
    crumbs.push({
      label: provider.name,
      href: `/rental/provider/${provider.slug || provider.id}?`,
    });
  }
  if (vehicle?.name) {
    crumbs.push({
      label: vehicle.name,
      // Back to the vehicle as it was opened: from search keeps the search.
      href: `/rental/vehicle/${vehicle.slug || vehicle.id}${
        fromSearch ? "?from=from_search&" : "?"
      }`,
    });
  }

  return (
    <Stack gap="4px" sx={{ width: "100%" }}>
      <Typography
        component="h1"
        sx={{
          // Phones (Figma 5506-128591) show the title in the app bar instead.
          display: { xs: "none", md: "block" },
          fontSize: "32px",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.64px",
          color: theme.palette.neutral[1050],
        }}
      >
        {t("Checkout")}
      </Typography>
      <Breadcrumbs
        aria-label="breadcrumb"
        separator={
          <Box
            component="i"
            className="fi fi-rr-angle-small-right"
            sx={{
              ...iconSx,
              fontSize: { xs: "12px", md: "16px" },
              color: theme.palette.customColor.textSecondary,
              transform: theme.direction === "rtl" ? "scaleX(-1)" : "none",
            }}
          />
        }
        sx={{ "& .MuiBreadcrumbs-separator": { mx: "4px" } }}
      >
        <Link href="/home?module=rental" passHref legacyBehavior>
          <MuiLink
            underline="always"
            sx={{
              ...linkSx,
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <i
              className="fi fi-rr-home"
              style={{ ...iconSx, fontSize: "12px" }}
            />
            {t("Home")}
          </MuiLink>
        </Link>
        {crumbs.map((crumb) => (
          <Link
            key={crumb.href}
            href={`${crumb.href}module=rental`}
            passHref
            legacyBehavior
          >
            <MuiLink underline="always" sx={linkSx}>
              {crumb.label}
            </MuiLink>
          </Link>
        ))}
        <Typography sx={{ ...linkSx, textDecoration: "none" }}>
          {t("Checkout")}
        </Typography>
      </Breadcrumbs>
    </Stack>
  );
};

export default RentalCheckoutHeader;
