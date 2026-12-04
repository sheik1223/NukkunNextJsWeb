import React, { useEffect, useRef, useState } from "react";
import { Box, Dialog, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MainApi from "../../api-manage/MainApi";
import { getApiContent } from "../../api-manage/getApiContent";

const DISMISS_KEY = "flash_info_dismissed_version";

/**
 * The full screen offer popup. The backend returns one banner at most, and the
 * artwork version is what decides whether a customer sees it again - closing or
 * tapping it stores that version locally, so only a fresh upload brings it back.
 */
const FlashInfoModal = () => {
  const [banner, setBanner] = useState(null);
  const [open, setOpen] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await MainApi.get("/api/v1/flash-info");
        const payload = getApiContent(response?.data);
        const nextBanner = payload?.banner;

        if (
          cancelled ||
          !nextBanner?.id ||
          !nextBanner?.image ||
          !nextBanner?.version
        ) {
          return;
        }

        if (localStorage.getItem(DISMISS_KEY) === nextBanner.version) {
          return;
        }

        // Let the home page paint before covering it with the popup.
        timerRef.current = setTimeout(() => {
          if (!cancelled) {
            setBanner(nextBanner);
            setOpen(true);
          }
        }, 700);
      } catch (_) {
        // A popup is optional decoration; a failed request must not block home.
      }
    };

    load();

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const rememberVersion = (version) => {
    try {
      localStorage.setItem(DISMISS_KEY, version);
    } catch (_) {
      // Private browsing can refuse storage; the popup simply shows next time.
    }
  };

  const track = (id, action) => {
    MainApi.post(`/api/v1/flash-info/${id}/${action}`).catch(() => {});
  };

  const handleClose = () => {
    if (banner?.version) rememberVersion(banner.version);
    if (banner?.id) track(banner.id, "skip");
    setOpen(false);
  };

  const handleImageClick = () => {
    const url = (banner?.url || "").trim();
    if (!url) return;

    if (banner?.version) rememberVersion(banner.version);
    if (banner?.id) track(banner.id, "click");
    setOpen(false);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth={false}
      BackdropProps={{
        sx: { backgroundColor: "rgba(0, 0, 0, 0.82)" },
      }}
      PaperProps={{
        sx: {
          width: "90vw",
          height: "90vh",
          maxWidth: "none",
          maxHeight: "none",
          m: 0,
          borderRadius: "16px",
          overflow: "hidden",
          backgroundColor: "#000",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: "#000",
        }}
      >
        <Box
          component="img"
          src={banner?.image || ""}
          alt={banner?.title || "Flash info"}
          onClick={handleImageClick}
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
            cursor: banner?.url ? "pointer" : "default",
          }}
        />
        <IconButton
          aria-label="Close"
          onClick={handleClose}
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            color: "#fff",
            backgroundColor: "rgba(0, 0, 0, 0.35)",
            "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.55)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
    </Dialog>
  );
};

export default FlashInfoModal;
