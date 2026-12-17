import { Box, Stack, Typography, useTheme } from "@mui/material";
import CustomImageContainer from "components/CustomImageContainer";

export const ItemListRow = ({
  image,
  name,
  price,
  strikePrice,
  details,
  quantity,
}) => {
  const theme = useTheme();
  const detailLines = (Array.isArray(details) ? details : [details]).filter(
    Boolean,
  );

  return (
    <Stack direction="row" gap="12px" alignItems="flex-start" width="100%">
      <Box
        sx={{
          boxSizing: "border-box",
          width: "60px",
          height: "60px",
          border: `1px solid ${theme.palette.customColor.tagBg}`,
          borderRadius: "8px",
          backgroundColor: theme.palette.background.paper,
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <CustomImageContainer
          src={image}
          width="100%"
          height="100%"
          objectFit="cover"
          borderRadius="0px"
          loading="lazy"
        />
      </Box>

      <Stack flex={1} gap="4px" sx={{ minWidth: 0 }}>
        <Typography
          component="div"
          noWrap
          sx={{
            fontSize: "14px",
            fontWeight: 400,
            lineHeight: "120%",
            letterSpacing: "-0.03em",
            color: theme.palette.neutral[1050],
          }}
        >
          {name}
        </Typography>
        <Stack
          direction="row"
          flexWrap="wrap"
          alignItems="center"
          alignContent="center"
          columnGap="4px"
          rowGap="2px"
        >
          <Typography
            sx={{
              fontSize: "16px",
              fontWeight: 700,
              lineHeight: "110%",
              letterSpacing: "-0.03em",
              textTransform: "capitalize",
              color: theme.palette.neutral[1050],
            }}
          >
            {price}
          </Typography>
          {strikePrice && (
            <Typography
              sx={{
                fontSize: "14px",
                fontWeight: 400,
                lineHeight: "120%",
                letterSpacing: "-0.03em",
                textDecoration: "line-through",
                color: theme.palette.customColor.textDefaultSecondary,
              }}
            >
              {strikePrice}
            </Typography>
          )}
        </Stack>
        {detailLines.map((line, index) => (
          <Typography
            key={index}
            sx={{
              fontSize: "12px",
              lineHeight: "130%",
              color: theme.palette.text.secondary,
            }}
          >
            {line}
          </Typography>
        ))}
      </Stack>

      <Box
        sx={{
          width: "32px",
          height: "30px",
          borderRadius: "8px",
          backgroundColor: theme.palette.background.secondary,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Typography
          sx={{
            fontSize: "16px",
            fontWeight: 700,
            lineHeight: "110%",
            letterSpacing: "-0.03em",
            color: theme.palette.neutral[1050],
          }}
        >
          {quantity}
        </Typography>
      </Box>
    </Stack>
  );
};

const ItemListCard = ({ title, children, sx }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        boxSizing: "border-box",
        border: `1px solid ${theme.palette.customColor.tagBg}`,
        borderRadius: "8px",
        backgroundColor: theme.palette.background.paper,
        padding: "15px",
        mb: { xs: "16px", md: "20px" },
        ...sx,
      }}
    >
      <Typography
        sx={{
          fontSize: "18px",
          fontWeight: 700,
          lineHeight: "110%",
          letterSpacing: "-0.03em",
          color: theme.palette.neutral[1050],
          mb: "20px",
        }}
      >
        {title}
      </Typography>
      <Stack
        divider={
          <Box
            sx={{
              height: "1px",
              backgroundColor: theme.palette.background.secondary,
            }}
          />
        }
        gap="20px"
      >
        {children}
      </Stack>
    </Box>
  );
};

export default ItemListCard;
