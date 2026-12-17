import {
  Box,
  Drawer,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import NewProductCard from "components/cards/newCard/NewProductCard";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";

const SHEET_Z_INDEX = 1400;
const PRODUCT_MODAL_Z_INDEX = SHEET_Z_INDEX + 10;

const AlternativeMedicineSheet = ({ open, onClose, medicines }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Drawer
      anchor={isMobile ? "bottom" : "right"}
      open={open}
      onClose={onClose}
      elevation={0}
      sx={{ zIndex: SHEET_Z_INDEX }}
      PaperProps={{
        sx: isMobile
          ? {
              width: "100%",
              maxHeight: "90dvh",
              borderRadius: "16px 16px 0 0",
              backgroundColor: "background.paper",
            }
          : {
              width: "492px",
              maxWidth: "100vw",
              backgroundColor: "background.paper",
            },
      }}
    >
      <Stack sx={{ height: "100%", minHeight: 0 }}>
        <Stack
          direction="row"
          alignItems="center"
          gap="12px"
          sx={{
            flexShrink: 0,
            pt: "8px",
            pb: "12px",
            paddingInlineStart: "12px",
          }}
        >
          <Box sx={{ flex: 1, minWidth: 0, pt: "8px", px: "16px" }}>
            <Typography
              component="h2"
              sx={{
                fontSize: "20px",
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
                color: "neutral.1050",
              }}
            >
              {t("Alternative Medicine List")}
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label={t("Close")}
            sx={{
              flexShrink: 0,
              width: "44px",
              height: "44px",
              p: "12px",
              borderRadius: "16px",
            }}
          >
            <Box
              component="i"
              className="fi fi-rr-cross-circle"
              sx={{
                display: "flex",
                fontSize: "20px",
                lineHeight: 1,
                color: "customColor.textSecondary",
              }}
            />
          </IconButton>
        </Stack>

        <Stack
          gap="24px"
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            px: { xs: "16px", md: "24px" },
            py: "16px",
          }}
        >
          {medicines.map((medicine, index) => (
            <Fragment key={medicine.id}>
              {index > 0 && (
                <Box
                  aria-hidden
                  sx={{
                    flexShrink: 0,
                    width: "100%",
                    height: "1px",
                    backgroundColor: "customColor.tagBg",
                  }}
                />
              )}
              <NewProductCard
                variant="horizontal"
                isPharmacy
                isAlternativeMedicine
                openModalOnClick
                onViewDetails={onClose}
                modalZIndex={PRODUCT_MODAL_Z_INDEX}
                item={medicine}
                max_width="100%"
                horizontalStyle={{
                  height: "auto",
                  flexShrink: 0,
                  "&:hover": { boxShadow: "none" },
                }}
              />
            </Fragment>
          ))}
        </Stack>
      </Stack>
    </Drawer>
  );
};

export default AlternativeMedicineSheet;
