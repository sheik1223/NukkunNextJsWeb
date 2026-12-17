import { Box, IconButton, Stack, SvgIcon, Typography } from "@mui/material";
import CustomModal from "components/modal";
import { useTranslation } from "react-i18next";

const InfoSquircleIcon = (props) => (
  <SvgIcon viewBox="0 0 48 48" {...props}>
    <path
      fillRule="evenodd"
      d="M24 2C39 2 46 9 46 24C46 39 39 46 24 46C9 46 2 39 2 24C2 9 9 2 24 2ZM21.3 15.2a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0ZM21.25 26.15a2.75 2.75 0 0 1 5.5 0V31.75a2.75 2.75 0 0 1 -5.5 0Z"
    />
  </SvgIcon>
);

const INFO_STEPS = [
  {
    title: "Unavailable items",
    description:
      "An item is considered unavailable if it is out of stock or cannot be supplied by the pharmacy for another reason.",
  },
  {
    title: "Alternative items",
    description:
      "If a prescription medicine is unavailable but the same medicine is available from another brand, it can be offered as an Alternative Item.",
  },
  {
    title: "If you select an alternative",
    description:
      "The selected alternative item will be ordered together with all available items.",
  },
  {
    title: "If you do not select an alternative",
    description:
      "Your order will be placed with only the available items. Unavailable item will remove.",
  },
];

const UnavailableInfoModal = ({ open, onClose }) => {
  const { t } = useTranslation();

  return (
    <CustomModal openModal={open} handleClose={onClose} maxWidth="500px">
      <Stack
        alignItems="center"
        gap="12px"
        sx={{ position: "relative", px: { xs: "16px", md: "28px" }, py: "48px" }}
      >
        <IconButton
          onClick={onClose}
          aria-label={t("Close")}
          sx={{
            position: "absolute",
            top: 0,
            insetInlineEnd: 0,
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
        <InfoSquircleIcon sx={{ fontSize: "50px", color: "text.info" }} />
        <Stack gap="20px" sx={{ width: "100%" }}>
          <Typography
            component="h2"
            sx={{
              fontSize: "18px",
              fontWeight: 700,
              lineHeight: "20px",
              letterSpacing: "-0.54px",
              color: "neutral.1050",
            }}
          >
            {t("What are unavailable and alternative items?")}
          </Typography>
          <Stack gap="20px">
            {INFO_STEPS.map((step, index) => (
              <Stack
                key={step.title}
                direction="row"
                alignItems="center"
                gap="12px"
              >
                <Box
                  sx={{
                    width: "36px",
                    height: "36px",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    backgroundColor: "background.default",
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: "14px",
                      lineHeight: "17px",
                      letterSpacing: "-0.42px",
                      color: "customColor.textNeutral",
                    }}
                  >
                    {index + 1}
                  </Typography>
                </Box>
                <Stack gap="2px" sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: "16px",
                      fontWeight: 600,
                      lineHeight: "21px",
                      color: "neutral.1050",
                    }}
                  >
                    {t(step.title)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      lineHeight: "17px",
                      letterSpacing: "-0.42px",
                      color: "customColor.textSecondary",
                    }}
                  >
                    {t(step.description)}
                  </Typography>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </CustomModal>
  );
};

export default UnavailableInfoModal;
