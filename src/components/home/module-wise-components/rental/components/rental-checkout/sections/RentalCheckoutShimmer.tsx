import { Box, Skeleton, Stack, useTheme } from "@mui/material";
import CustomContainer from "components/container";
import type { ReactNode } from "react";

const Line = ({ width, height = 14 }: { width: number | string; height?: number }) => (
  <Skeleton
    variant="rounded"
    width={width}
    height={height}
    sx={{ borderRadius: "4px", maxWidth: "100%" }}
  />
);

// The white card every checkout section sits in (see `RentalCheckoutCard`).
const CardShell = ({ titleWidth, children }: { titleWidth: number; children: ReactNode }) => {
  const theme = useTheme();
  return (
    <Stack
      gap={{ xs: "16px", md: "20px" }}
      sx={{
        width: "100%",
        p: { xs: "16px", md: "20px" },
        borderRadius: "16px",
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Line width={titleWidth} height={20} />
      {children}
    </Stack>
  );
};

const LabelAndValue = ({ valueWidth = "80%" }: { valueWidth?: number | string }) => (
  <Stack gap="6px" sx={{ flex: 1, minWidth: 0 }}>
    <Line width="55%" height={12} />
    <Line width={valueWidth} />
  </Stack>
);

// An icon with two lines of text: a Trip Summary place, or a payment option.
const IconRow = ({ iconRadius = "50%" }: { iconRadius?: string }) => {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap="12px"
      sx={{
        flex: 1,
        minWidth: 0,
        p: "12px",
        borderRadius: "8px",
        border: `1px solid ${theme.palette.customColor.tagBg}`,
      }}
    >
      <Skeleton
        variant="rounded"
        width={36}
        height={36}
        sx={{ flexShrink: 0, borderRadius: iconRadius }}
      />
      <LabelAndValue />
    </Stack>
  );
};

/**
 * Loading state of the rental checkout: the same sections, in the same places,
 * as the page it stands in for, so nothing jumps when the cart arrives.
 */
const RentalCheckoutShimmer = () => {
  const theme = useTheme();
  const divider = theme.palette.customColor.tagBg;

  return (
    <CustomContainer>
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "stretch", md: "flex-start" }}
        gap={{ xs: "16px", md: "32px" }}
        aria-busy
        sx={{ mt: { xs: "20px", md: "24px" }, mb: { xs: 0, md: "40px" } }}
      >
        <Stack gap={{ xs: "16px", md: "20px" }} sx={{ flex: 1, minWidth: 0 }}>
          {/* Page title and breadcrumb */}
          <Stack gap="8px">
            <Line width={160} height={24} />
            <Line width={240} height={12} />
          </Stack>

          <CardShell titleWidth={130}>
            <Stack
              direction="row"
              gap="12px"
              sx={{ p: "12px", borderRadius: "8px", border: `1px solid ${divider}` }}
            >
              <LabelAndValue />
              <Box sx={{ width: "1px", alignSelf: "stretch", backgroundColor: divider }} />
              <LabelAndValue />
              <Box sx={{ width: "1px", alignSelf: "stretch", backgroundColor: divider }} />
              <LabelAndValue />
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} gap="12px">
              <IconRow />
              <IconRow />
            </Stack>
          </CardShell>

          <CardShell titleWidth={150}>
            <Stack direction={{ xs: "column", sm: "row" }} gap="16px">
              <LabelAndValue />
              <LabelAndValue />
              <LabelAndValue />
            </Stack>
          </CardShell>

          <CardShell titleWidth={170}>
            <Stack direction={{ xs: "column", sm: "row" }} gap="12px">
              <IconRow iconRadius="8px" />
              <IconRow iconRadius="8px" />
            </Stack>
          </CardShell>
        </Stack>

        <Stack
          gap="16px"
          sx={{ width: { xs: "100%", md: "366px" }, flexShrink: 0 }}
        >
          <Stack
            sx={{
              overflow: "hidden",
              borderRadius: "16px",
              backgroundColor: theme.palette.background.paper,
            }}
          >
            <Stack gap="20px" sx={{ p: { xs: "16px", md: "20px" } }}>
              <Line width={80} height={20} />
              <Stack direction="row" alignItems="center" gap="8px">
                <Skeleton
                  variant="rounded"
                  width={70}
                  height={50}
                  sx={{ flexShrink: 0, borderRadius: "8px" }}
                />
                <Stack gap="6px" sx={{ flex: 1, minWidth: 0 }}>
                  <Line width="70%" />
                  <Line width="45%" />
                </Stack>
                <Skeleton
                  variant="rounded"
                  width={30}
                  height={30}
                  sx={{ flexShrink: 0, borderRadius: "8px" }}
                />
              </Stack>
              <Stack gap="16px">
                {[0, 1, 2, 3].map((row) => (
                  <Stack
                    key={row}
                    direction="row"
                    justifyContent="space-between"
                    gap="16px"
                  >
                    <Line width={110} />
                    <Line width={64} />
                  </Stack>
                ))}
              </Stack>
            </Stack>
            {/* Total and Confirm Booking, inside the card on wide screens */}
            <Stack
              gap="12px"
              sx={{
                display: { xs: "none", md: "flex" },
                px: "16px",
                pt: "16px",
                pb: "20px",
                borderTop: `1px solid ${divider}`,
              }}
            >
              <Stack direction="row" justifyContent="space-between" gap="16px">
                <Line width={50} />
                <Line width={90} height={18} />
              </Stack>
              <Skeleton variant="rounded" height={44} sx={{ borderRadius: "8px" }} />
            </Stack>
          </Stack>
          {/* Policy note, under the card on phones */}
          <Skeleton
            variant="rounded"
            height={60}
            sx={{ display: { xs: "block", md: "none" }, borderRadius: "16px" }}
          />
        </Stack>
      </Stack>

      {/* The fixed phone bar: total on the left, button on the right */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap="12px"
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: theme.zIndex.appBar,
          px: "16px",
          pt: "16px",
          pb: "calc(20px + env(safe-area-inset-bottom))",
          borderTop: `1px solid ${divider}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Stack gap="6px" sx={{ minWidth: 0 }}>
          <Line width={40} height={12} />
          <Line width={110} height={18} />
        </Stack>
        <Skeleton
          variant="rounded"
          width={147}
          height={44}
          sx={{ flexShrink: 0, borderRadius: "8px" }}
        />
      </Stack>
    </CustomContainer>
  );
};

export default RentalCheckoutShimmer;
