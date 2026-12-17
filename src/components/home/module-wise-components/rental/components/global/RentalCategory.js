import { useEffect, useState } from "react";
import { Box, Stack } from "@mui/system";
import { Tooltip, Typography, useTheme } from "@mui/material";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toSearchQuery } from "../utils/rentalSearchUrl";
import useTextEllipsis from "api-manage/hooks/custom-hooks/useTextEllipsis";

// Figma "Browse by Categories" card: 180px column, 100px white image tile
// (6px side gutter) with a 100px contained image, 16px label underneath.
// Phones (Figma 5506-121401): 120px column, 67px tile with 12px corners and
// no gutter, 14px regular label.
export const RENTAL_CATEGORY_CARD_WIDTH = { xs: "120px", md: "180px" };
export const RENTAL_CATEGORY_IMAGE_HEIGHT = { xs: "67px", md: "100px" };
const PLACEHOLDER_IMAGE = "/static/no-image-found.png";

const RentalCategory = ({ data }) => {
  const theme = useTheme();
  const router = useRouter();
  // The home search card keeps the store in step with its choices.
  const rentalSearch = useSelector((state) => state?.rentalSearch?.rentalSearch);

  const rentalCategoryImage = data?.image_full_url;
  const rentalCategoryName = data?.name;
  const rentalCategoryId = data?.id;
  const { textRef, isEllipsed } = useTextEllipsis(rentalCategoryName);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [rentalCategoryImage]);

  // A missing/broken image fills the whole tile with the placeholder instead of
  // sitting as a grey square inside the white tile.
  const showPlaceholder = !rentalCategoryImage || imageFailed;

  const handleCategoryClick = () => {
    router.push({
      pathname: "/rental/vehicle-search",
      query: {
        categoryId: rentalCategoryId,
        ...(router.query.module ? { module: router.query.module } : {}),
        // Results use the search card's driving option and trip type (QA HS-RW-010).
        ...toSearchQuery(rentalSearch),
      },
    });
  };

  const labelStyles = {
    width: "100%",
    textAlign: "center",
    color: theme.palette.neutral[1050],
    fontWeight: { xs: 400, md: 500 },
    fontSize: { xs: "14px", md: "16px" },
    lineHeight: 1.1,
    letterSpacing: { xs: "-0.42px", md: "-0.48px" },
    textTransform: "capitalize",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  };

  return (
    <Stack
      alignItems="center"
      spacing={1.5}
      onClick={handleCategoryClick}
      sx={{
        width: RENTAL_CATEGORY_CARD_WIDTH,
        cursor: "pointer",
        "&:hover .rental-category-tile": {
          boxShadow:
            "0px 1px 4px 0px rgba(0,0,0,0.10), 0px 1px 4px 0px rgba(0,0,0,0.05)",
        },
      }}
    >
      <Box sx={{ width: "100%", px: { xs: 0, md: "6px" } }}>
        <Box
          className="rental-category-tile"
          sx={{
            height: RENTAL_CATEGORY_IMAGE_HEIGHT,
            borderRadius: { xs: "12px", md: "16px" },
            backgroundColor: theme.palette.background.paper,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            transition: "box-shadow 0.2s ease",
            "& img": showPlaceholder
              ? { width: "100%", height: "100%", objectFit: "cover" }
              : {
                  width: RENTAL_CATEGORY_IMAGE_HEIGHT,
                  height: RENTAL_CATEGORY_IMAGE_HEIGHT,
                  maxWidth: "100%",
                  objectFit: "contain",
                },
          }}
        >
          <Box
            component="img"
            src={showPlaceholder ? PLACEHOLDER_IMAGE : rentalCategoryImage}
            alt={rentalCategoryName || ""}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        </Box>
      </Box>
      {isEllipsed ? (
        <Tooltip
          title={rentalCategoryName}
          placement="top"
          arrow
          componentsProps={{
            tooltip: {
              sx: {
                bgcolor: theme.palette.toolTipColor,
                "& .MuiTooltip-arrow": {
                  color: theme.palette.toolTipColor,
                },
              },
            },
          }}
        >
          <Typography ref={textRef} sx={labelStyles}>
            {rentalCategoryName}
          </Typography>
        </Tooltip>
      ) : (
        <Typography ref={textRef} sx={labelStyles}>
          {rentalCategoryName}
        </Typography>
      )}
    </Stack>
  );
};

export default RentalCategory;
