import { useEffect, useMemo, useState } from "react";
import {
  Box,
  IconButton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { t } from "i18next";
import { toast } from "react-hot-toast";
import { useRouter } from "next/router";
import CustomSideDrawer from "components/side-drawer/CustomSideDrawer";
import TabsTypeTwo from "components/custom-tabs/TabsTypeTwo";
import { useGetSavedFiles } from "api-manage/hooks/react-query/saved-files/useGetSavedFiles";
import { getCurrentModuleType } from "helper-functions/getCurrentModuleType";
import useIsLoggedIn from "hooks/useIsLoggedIn";
import PrescriptionUploadPanel from "./prescription-drawer/PrescriptionUploadPanel";
import PrescriptionMediaLibraryTab from "./prescription-drawer/PrescriptionMediaLibraryTab";
import { useDispatch, useSelector } from "react-redux";
import {
  addSavedImage,
  setUploadedImages,
  setPrescriptionInstructions,
} from "redux/slices/prescriptionSlice";

const INSTRUCTIONS_MAX = 1000;

// Spacing from the Figma "Prescription Order" sidebar (500px): body inset
// 24px, 24px between cards, 16px card padding, footer 32px x 20px. Mobile
// keeps a 16px inset so the bottom sheet does not get cramped.
const BODY_PX = { xs: 2, md: 3 };

const TABS = [{ name: "Upload Files" }, { name: "Media Library" }];

const WHY_UPLOAD_ITEMS = [
  {
    icon: "fi-rr-box-open",
    title: "Easy Ordering",
    description:
      "Our pharmacist identifies the medicines from your prescription.",
  },
  {
    icon: "fi-rr-eye",
    title: "Pharmacist Review",
    description: "Your prescription is reviewed by a qualified pharmacist.",
  },
  {
    icon: "fi-rr-shield-trust",
    title: "Secure & Private",
    description:
      "Your prescription is kept secure and reviewed only by the pharmacy.",
  },
];

const PrescriptionOrderDrawer = ({
  open,
  onClose,
  mode = "any_store",
  storeId,
  storeSlug,
  onUploadComplete,
  showInstructions = true,
}) => {
  const prescriptionFiles = useSelector((state) => state?.prescriptionFiles);
  const dispatch = useDispatch();
  const theme = useTheme();
  const router = useRouter();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isLoggedIn = useIsLoggedIn();
  const [prescriptionImages, setPrescriptionImages] = useState([]);
  const [mediaSelected, setMediaSelected] = useState(() => new Set());
  const [activeTab, setActiveTab] = useState(0);
  const [instructions, setInstructions] = useState("");
  const { data: savedFilesData } = useGetSavedFiles();

  useEffect(() => {
    if (open) {
      setPrescriptionImages(prescriptionFiles?.uploadedImages || []);
      setMediaSelected(
        new Set(
          (prescriptionFiles?.savedImageNames || []).map(
            (entry) => entry.preview
          )
        )
      );
      setInstructions(prescriptionFiles?.instructions || "");
      setActiveTab(0);
    }
  }, [open]);

  const handleInstructionsChange = (event) => {
    const rawValue = event.target.value;
    if (rawValue.length > INSTRUCTIONS_MAX) {
      toast.error(
        t(`Order instruction cannot exceed ${INSTRUCTIONS_MAX} characters`),
        { id: "prescription-instructions-max-length" }
      );
    }
    const value = rawValue.slice(0, INSTRUCTIONS_MAX);
    setInstructions(value);
    dispatch(setPrescriptionInstructions(value));
  };

  const mediaImages = useMemo(
    () =>
      (savedFilesData?.saved_files || []).map((item) => ({
        id: item.image_full_url,
        url: item.image_full_url,
        name: item.file_name,
      })),
    [savedFilesData]
  );

  const totalSelectedCount = prescriptionImages.length + mediaSelected.size;

  const handleClose = () => {
    onClose?.();
  };

  const handleUploadAndContinue = () => {
    if (totalSelectedCount === 0) return;

    const uploadedEntries = prescriptionImages.map((entry) => ({
      file: entry.file,
      preview: entry.preview,
      autoSave: entry.autoSave,
    }));

    const alreadyAddedUrls = new Set(
      prescriptionImages
        .filter((entry) => !entry.file)
        .map((entry) => entry.preview)
    );
    const mediaEntries = mediaImages
      .filter(
        (img) => mediaSelected.has(img.id) && !alreadyAddedUrls.has(img.url)
      )
      .map((img) => ({
        file: null,
        preview: img.url,
        name: img.name,
        autoSave: false,
      }));

    const payload = [...uploadedEntries, ...mediaEntries];
    dispatch(setUploadedImages(uploadedEntries));
    dispatch(addSavedImage(mediaEntries));

    if (onUploadComplete) {
      onUploadComplete(payload);
      handleClose();
      return;
    }

    const moduleType = getCurrentModuleType();
    const query = {
      page: "prescription",
      ...(moduleType && { module: moduleType }),
      ...(mode === "store"
        ? {
            store_id: storeId,
            ...(storeSlug && { slug: storeSlug }),
          }
        : { all_store: "true" }),
    };

    handleClose();
    router.push({ pathname: "/checkout", query }, undefined, { shallow: true });
  };

  return (
    <CustomSideDrawer
      open={open}
      onClose={handleClose}
      anchor={isMobile ? "bottom" : "right"}
      width="100%"
      maxWidth={isMobile ? "100%" : "500px"}
      height={isMobile ? "90dvh" : "100%"}
      borderRadius={isMobile ? "16px 16px 0 0" : undefined}
    >
      <Stack
        sx={{
          height: "100%",
          backgroundColor: (theme) => theme.palette.background.paper,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ px: BODY_PX, pt: 2, pb: 1.5, flexShrink: 0 }}
        >
          <Typography
            sx={{
              fontSize: "20px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.6px",
              color: (theme) => theme.palette.neutral[1050],
            }}
          >
            {t("Prescription Order")}
          </Typography>
          <IconButton size="small" onClick={handleClose}>
            <i
              className="fi fi-rr-cross-circle"
              style={{ display: "flex", lineHeight: 1, fontSize: "20px" }}
            />
          </IconButton>
        </Stack>

        <Stack sx={{ flex: 1, overflowY: "auto", px: BODY_PX, py: 2, gap: 3 }}>
          <Stack
            sx={{
              gap: 2.5,
              p: 2,
              borderRadius: "16px",
              backgroundColor: (theme) => theme.palette.background.default,
            }}
          >
            <Stack sx={{ gap: 0.5 }}>
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.54px",
                  color: (theme) => theme.palette.neutral[1050],
                }}
              >
                {t("Upload Prescription")}
              </Typography>
              <Typography
                sx={{
                  fontSize: "13px",
                  lineHeight: 1.3,
                  color: (theme) => theme.palette.neutral[500],
                }}
              >
                {t(
                  "jpg, png, jpeg, Image size : Max 2 MB (2:1) and Add up to 5 image"
                )}
              </Typography>
            </Stack>

            <Stack sx={{ gap: 1.5 }}>
              {isLoggedIn && (
                <TabsTypeTwo
                  tabs={TABS}
                  currentTab={activeTab}
                  setCurrentTab={(index) => setActiveTab(index)}
                />
              )}

              {!isLoggedIn || activeTab === 0 ? (
                <PrescriptionUploadPanel
                  prescriptionImages={prescriptionImages}
                  setPrescriptionImages={setPrescriptionImages}
                />
              ) : (
                <PrescriptionMediaLibraryTab
                  prescriptionImages={prescriptionImages}
                  selected={mediaSelected}
                  setSelected={setMediaSelected}
                />
              )}
            </Stack>
          </Stack>

          {showInstructions && (
            <Stack
              sx={{
                gap: 2,
                p: 2,
                borderRadius: "16px",
                backgroundColor: (theme) => theme.palette.background.default,
              }}
            >
              <Typography
                sx={{
                  fontSize: "18px",
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: "-0.54px",
                  color: (theme) => theme.palette.neutral[1050],
                }}
              >
                {t("Additional Information")}
              </Typography>
              <Stack sx={{ gap: 0.75 }}>
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: 400,
                    lineHeight: 1.1,
                    letterSpacing: "-0.48px",
                    color: (theme) => theme.palette.customColor.textNeutral,
                  }}
                >
                  {t("Order Instruction")}{" "}
                  <Typography
                    component="span"
                    sx={{
                      fontSize: "16px",
                      fontWeight: 400,
                      letterSpacing: "-0.48px",
                      color: (theme) => theme.palette.neutral[450],
                    }}
                  >
                    {`(${t("Optional")})`}
                  </Typography>
                </Typography>
                <TextField
                  fullWidth
                  value={instructions}
                  onChange={handleInstructionsChange}
                  placeholder={t("Add any special instructions")}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      height: "44px",
                      borderRadius: "8px",
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                      color: (theme) => theme.palette.neutral[1050],
                      "& fieldset": {
                        borderColor: (theme) => theme.palette.divider,
                      },
                    },
                    "& .MuiOutlinedInput-input": {
                      fontSize: "16px",
                      fontWeight: 400,
                      letterSpacing: "-0.48px",
                      "&::placeholder": {
                        color: (theme) => theme.palette.neutral[450],
                        opacity: 1,
                      },
                    },
                  }}
                />
              </Stack>
            </Stack>
          )}

          <Stack sx={{ gap: 2.5, pt: 2 }}>
            <Typography
              sx={{
                fontSize: { xs: "15px", md: "18px" },
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: "-0.54px",
                color: (theme) => theme.palette.neutral[1050],
              }}
            >
              {t("Why Upload Your Prescription?")}
            </Typography>

            {WHY_UPLOAD_ITEMS.map((item) => (
              <Stack
                key={item.title}
                direction="row"
                alignItems="center"
                sx={{ gap: 1.5 }}
              >
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={{
                    width: { xs: "30px", md: "36px" },
                    height: { xs: "30px", md: "36px" },
                    borderRadius: "50%",
                    flexShrink: 0,
                    backgroundColor: (theme) =>
                      theme.palette.background.secondary,
                  }}
                >
                  <i
                    className={`fi ${item.icon}`}
                    style={{ display: "flex", lineHeight: 1, fontSize: "14px" }}
                  />
                </Stack>
                <Stack sx={{ minWidth: 0, gap: 0.25 }}>
                  <Typography
                    sx={{
                      fontSize: { xs: "13px", md: "16px" },
                      fontWeight: 600,
                      lineHeight: 1.3,
                      color: (theme) => theme.palette.neutral[1050],
                    }}
                  >
                    {t(item.title)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "12px", md: "14px" },
                      lineHeight: 1.2,
                      letterSpacing: "-0.42px",
                      color: (theme) => theme.palette.neutral[500],
                    }}
                  >
                    {t(item.description)}
                  </Typography>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>

        <Box
          sx={{
            px: { xs: 2, md: 4 },
            py: 2.5,
            flexShrink: 0,
            boxShadow: "0px -1px 2px 0px rgba(0,0,0,0.05)",
          }}
        >
          <Box
            component="button"
            type="button"
            onClick={handleUploadAndContinue}
            disabled={totalSelectedCount === 0}
            sx={{
              width: "100%",
              height: "44px",
              border: 0,
              borderRadius: "12px",
              fontFamily: "inherit",
              fontSize: "16px",
              fontWeight: 700,
              textTransform: "none",
              color: "#fff",
              cursor: totalSelectedCount === 0 ? "not-allowed" : "pointer",
              backgroundColor: (theme) =>
                totalSelectedCount === 0
                  ? theme.palette.background.secondary
                  : theme.palette.primary.main,
              ...(totalSelectedCount === 0 && {
                color: (theme) => theme.palette.neutral[500],
              }),
            }}
          >
            {t("Upload & Continue")}
          </Box>
        </Box>
      </Stack>
    </CustomSideDrawer>
  );
};

export default PrescriptionOrderDrawer;
