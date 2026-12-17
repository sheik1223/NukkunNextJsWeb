import { useState } from "react";
import {
  Box,
  Collapse,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

export default function RepeatOrderWarningBanner({ selection }) {
  const theme = useTheme();
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);

  if (!selection) return null;
  const { invalidEntries, pastFilteredCount } = selection;
  const hasInvalidEntries = Boolean(invalidEntries?.length);

  if (!hasInvalidEntries && !pastFilteredCount) return null;

  const title = hasInvalidEntries
    ? t(
        "Store is closed or unavailable on the following date(s) — remove or change them before confirming",
      )
    : t("{{count}} past date(s) were excluded automatically", {
        count: pastFilteredCount,
      });

  return (
    <Box
      sx={{
        mt: 2,
        px: { xs: 1.5, md: 2 },
        py: 1,
        backgroundColor: alpha(theme.palette.error.main, 0.06),
        border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
        borderRadius: "8px",
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={() => setOpen((prev) => !prev)}
        sx={{ cursor: "pointer" }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          sx={{ minWidth: 0 }}
        >
          <WarningAmberRoundedIcon
            sx={{
              fontSize: { xs: 18, md: 20 },
              color: theme.palette.error.main,
              flexShrink: 0,
            }}
          />
          <Typography
            sx={{
              minWidth: 0,
              fontSize: { xs: "12px", md: "13px" },
              fontWeight: 700,
              color: theme.palette.error.main,
            }}
          >
            {title}
          </Typography>
        </Stack>
        {hasInvalidEntries && (
          <IconButton
            size="small"
            sx={{
              p: 0.25,
              flexShrink: 0,
              color: theme.palette.error.main,
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: theme.transitions.create("transform", {
                duration: 200,
              }),
            }}
          >
            <KeyboardArrowDownRoundedIcon
              sx={{ fontSize: { xs: 18, md: 20 } }}
            />
          </IconButton>
        )}
      </Stack>

      {hasInvalidEntries && (
        <Collapse in={open} timeout={250} unmountOnExit>
          <Stack
            spacing={0.25}
            sx={{
              mt: 1,
              pl: { xs: "26px", md: "28px" },
              pr: 0.5,
              maxHeight: { xs: "120px", md: "140px" },
              overflowY: "auto",
            }}
          >
            {invalidEntries.map((entry, index) => (
              <Typography
                key={`${entry.dateTime}-${index}`}
                sx={{
                  fontSize: { xs: "11.5px", md: "12.5px" },
                  color: theme.palette.error.main,
                  wordBreak: "break-word",
                }}
              >
                •{" "}
                {dayjs(entry.dateTime).format(
                  "MMM D, (ddd) YYYY [at] h:mm A",
                )}
              </Typography>
            ))}
          </Stack>
        </Collapse>
      )}
    </Box>
  );
}
