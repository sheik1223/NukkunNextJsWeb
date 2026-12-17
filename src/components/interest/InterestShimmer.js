import React from "react";
import { alpha, Box, Grid, Paper, Stack } from "@mui/material";
import Skeleton from "@mui/material/Skeleton";
import { useTheme } from "@mui/material/styles";

const InterestShimmer = () => {
  const theme = useTheme();
  return (
    <Grid container spacing={{ xs: 1.25, sm: 1.5, md: 2 }}>
      {[...Array(12)].map((item, index) => {
        return (
          <Grid item xs={6} sm={3} md={2} lg={2} key={index}>
            <Paper
              sx={{
                p: 0,
                borderRadius: { xs: "10px", md: "12px" },
                border: "1px solid",
                borderColor: "divider",
                overflow: "hidden",
                boxShadow: `0 6px 20px ${alpha(
                  theme.palette.text.primary,
                  0.06
                )}`,
              }}
            >
              <Stack spacing={0} alignItems="center">
                <Box sx={{ width: "100%", aspectRatio: "1.2 / 1" }}>
                  <Skeleton
                    variant="rounded"
                    width="100%"
                    height="100%"
                    sx={{ borderRadius: 0 }}
                  />
                </Box>
                <Box
                  sx={{
                    width: "100%",
                    minHeight: { xs: "40px", sm: "44px" },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Skeleton variant="text" width="58%" height={22} />
                </Box>
              </Stack>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

InterestShimmer.propTypes = {};

export default InterestShimmer;
