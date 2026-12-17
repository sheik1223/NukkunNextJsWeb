import { Box, Skeleton, Stack } from "@mui/material";

const TAG_WIDTHS = [62, 35, 46, 57];

const CarCardSkeleton = () => (
  <Box sx={{ width: "100%", display: "flex", flexDirection: "column" }}>
    <Skeleton
      variant="rounded"
      sx={{
        display: "block",
        width: "100%",
        height: "auto",
        aspectRatio: "376 / 189.39",
        borderRadius: "12px",
      }}
    />

    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: { xs: "2px", md: "4px" },
        pt: "8px",
        px: "4px",
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap="6px"
          sx={{ pb: "2px" }}
        >
          <Stack direction="row" alignItems="center" gap="4px" sx={{ flex: 1 }}>
            <Skeleton variant="circular" width={15} height={15} />
            <Skeleton
              variant="rounded"
              sx={{ width: "45%", height: { xs: 14, md: 16 } }}
            />
          </Stack>
          <Skeleton
            variant="rounded"
            sx={{ width: 33, height: { xs: 14, md: 16 } }}
          />
        </Stack>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: "4px", md: "6px" },
            pb: "4px",
          }}
        >
          <Skeleton
            variant="rounded"
            sx={{ width: "62%", height: { xs: 15, md: 18 } }}
          />
          <Stack direction="row" alignItems="center" gap="12px">
            {TAG_WIDTHS.map((width) => (
              <Skeleton
                key={width}
                variant="rounded"
                sx={{ width, height: { xs: 14, md: 17 } }}
              />
            ))}
          </Stack>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column" }}>
        <Skeleton
          variant="rounded"
          sx={{ width: 70, height: { xs: 14, md: 17 } }}
        />
        <Stack direction="row" alignItems="center" gap="4px" sx={{ py: "2px" }}>
          <Skeleton variant="rounded" sx={{ width: 80, height: 20 }} />
          <Skeleton variant="rounded" sx={{ width: 50, height: 14 }} />
        </Stack>
      </Box>
    </Box>
  </Box>
);

export default CarCardSkeleton;
