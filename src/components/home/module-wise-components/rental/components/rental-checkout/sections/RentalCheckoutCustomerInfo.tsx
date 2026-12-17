import {
  Box,
  ButtonBase,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import GuestUserInforFormJs from "components/address/GuestUserInforForm";
import { getToken } from "helper-functions/getToken";
import { resolveContactPerson } from "helper-functions/resolveContactPerson";
import { useEffect, useState, type FC } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import RentalCheckoutCard from "./RentalCheckoutCard";
import RentalTripContactForm, {
  type TripContact,
} from "./RentalTripContactForm";

const GuestUserInforForm = GuestUserInforFormJs as unknown as FC<any>;

interface Props {
  configData?: unknown;
  /** Self-driven (Figma 5506-63907): the customer's documents are required. */
  needsDocuments?: boolean;
  /** `charges.documents.ready`: the saved documents cover the trip. */
  documentsReady?: boolean;
  onAddDocuments?: () => void;
  /** Signed-in customers: this trip's contact, edited here (profile untouched). */
  contactOverride?: TripContact | null;
  onContactOverride?: (contact: TripContact) => void;
}

const iconSx = { display: "flex", lineHeight: 1 } as const;

/**
 * Who the trip is booked for. Signed-in customers book under their profile
 * (the pencil opens profile settings); guests fill the contact form, which
 * collapses into the summary once a name and number are set.
 */
const RentalCheckoutCustomerInfo = ({
  configData,
  needsDocuments = false,
  documentsReady = false,
  onAddDocuments,
  contactOverride,
  onContactOverride,
}: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { profileInfo } = useSelector((state: any) => state.profileInfo);
  const { guestUserInfo } = useSelector((state: any) => state.guestUserInfo);
  const token = getToken();
  const resolved = resolveContactPerson({
    address: null,
    guestUserInfo,
    profileInfo,
    token,
  });
  // Signed-in: the profile, with any per-trip edits on top.
  const contact = token
    ? {
        name: contactOverride?.name ?? resolved.name,
        number: contactOverride?.number ?? resolved.number,
        email: contactOverride?.email ?? resolved.email,
      }
    : resolved;
  const hasContact = Boolean(contact.name && contact.number);
  const [tripEditing, setTripEditing] = useState(false);
  const [editing, setEditing] = useState(false);
  // Keep the form open once shown, so it doesn't collapse mid-typing as soon
  // as a name and number are in.
  useEffect(() => {
    if (!token && !hasContact) setEditing(true);
  }, [token, hasContact]);
  const showForm = !token && (editing || !hasContact);

  const handleEdit = () => {
    if (token) {
      setTripEditing(true);
    } else {
      setEditing((open) => !open);
    }
  };

  // Signed-in customers can always edit this trip's contact (phone is optional).
  const editButton =
    hasContact || token ? (
      <IconButton
        aria-label={t("Edit")}
        onClick={handleEdit}
        sx={{
          width: 36,
          height: 36,
          flexShrink: 0,
          borderRadius: "8px",
          color: theme.palette.text.info,
        }}
      >
        <i
          className="fi fi-rr-pencil"
          style={{ ...iconSx, fontSize: "16px" }}
        />
      </IconButton>
    ) : undefined;

  const summary = (
    <Stack direction="row" alignItems="center" gap="12px" flex={1} minWidth={0}>
      <Box
        sx={{
          width: 28,
          height: 28,
          flexShrink: 0,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.palette.background.secondary,
          color: theme.palette.customColor.textSecondary,
        }}
      >
        <i className="fi fi-rr-user" style={{ ...iconSx, fontSize: "16px" }} />
      </Box>
      <Stack gap="4px" minWidth={0}>
        <Typography
          noWrap
          sx={{
            fontSize: { xs: "14px", md: "16px" },
            fontWeight: { xs: 500, md: 700 },
            lineHeight: 1.1,
            letterSpacing: "-0.42px",
            textTransform: "capitalize",
            color: theme.palette.neutral[1050],
          }}
        >
          {contact.name}
        </Typography>
        <Typography
          noWrap
          sx={{
            fontSize: { xs: "12px", md: "14px" },
            lineHeight: 1.2,
            letterSpacing: "-0.36px",
            color: theme.palette.customColor.textSecondary,
          }}
        >
          {contact.number}
        </Typography>
      </Stack>
    </Stack>
  );

  const tripForm =
    token && tripEditing ? (
      <RentalTripContactForm
        initial={contact}
        onCancel={() => setTripEditing(false)}
        onSave={(next) => {
          onContactOverride?.(next);
          setTripEditing(false);
        }}
      />
    ) : null;

  const form = (
    <Box sx={{ mx: "-16px", my: "-16px" }}>
      <GuestUserInforForm configData={configData} rental />
    </Box>
  );

  const documentsButton = (
    <ButtonBase
      onClick={onAddDocuments}
      sx={{
        flex: 1,
        minHeight: 63,
        px: "24px",
        py: "4px",
        gap: "8px",
        borderRadius: "8px",
        backgroundColor: theme.palette.background.secondary,
        color: theme.palette.neutral[1050],
        fontSize: "16px",
        fontWeight: 700,
        lineHeight: 1.1,
        letterSpacing: "-0.48px",
        textTransform: "capitalize",
        "&:hover": {
          backgroundColor: alpha(theme.palette.neutral[1050], 0.08),
        },
      }}
    >
      <i
        className={`fi ${documentsReady ? "fi-rr-check-circle" : "fi-rr-add"}`}
        style={{
          ...iconSx,
          fontSize: "16px",
          color: documentsReady ? theme.palette.primary.main : undefined,
        }}
      />
      {t(
        documentsReady ? "Update Necessary Document" : "Add Necessary Document"
      )}
    </ButtonBase>
  );

  const documentsUploaded = (
    <ButtonBase
      onClick={onAddDocuments}
      sx={{
        justifyContent: "flex-start",
        gap: "4px",
        p: "12px",
        borderRadius: "8px",
        textAlign: "left",
        fontSize: "14px",
        lineHeight: 1.3,
        backgroundColor: theme.palette.background.default,
      }}
    >
      <i
        className="fi fi-rr-document"
        style={{
          ...iconSx,
          flexShrink: 0,
          fontSize: "18px",
          color: theme.palette.text.info,
        }}
      />
      <Box component="span" sx={{ color: theme.palette.neutral[1050] }}>
        {t("Documents Uploaded.")}
      </Box>
      <Box component="span" sx={{ color: theme.palette.text.info }}>
        {t("Tap to view.")}
      </Box>
    </ButtonBase>
  );

  if (needsDocuments) {
    return (
      <RentalCheckoutCard
        title={t("Customer Information")}
        subtitle={showForm ? t("Add your contact information") : undefined}
      >
        {showForm && form}
        {/* Before upload the customer and the document button share a row
            (Figma 5506-63964); after it (5506-64154) they stack, with a
            "Documents Uploaded" row that reopens the panel. */}
        <Stack
          direction={{ xs: "column", sm: documentsReady ? "column" : "row" }}
          gap="16px"
        >
          {tripForm && <Box sx={{ flex: 1, minWidth: 0 }}>{tripForm}</Box>}
          {!showForm && !tripForm && (
            <Stack
              direction="row"
              alignItems="center"
              gap="2px"
              sx={{
                flex: 1,
                minWidth: 0,
                p: "12px",
                borderRadius: "8px",
                backgroundColor: theme.palette.background.paper,
                boxShadow: `0px 1px 2px ${alpha(
                  theme.palette.common.black,
                  0.1
                )}, 0px 1px 2px ${alpha(theme.palette.common.black, 0.05)}`,
              }}
            >
              {summary}
              {editButton}
            </Stack>
          )}
          {documentsReady ? documentsUploaded : documentsButton}
        </Stack>
      </RentalCheckoutCard>
    );
  }

  return (
    <RentalCheckoutCard
      title={t("Customer Information")}
      subtitle={showForm ? t("Add your contact information") : undefined}
    >
      {showForm
        ? form
        : tripForm ?? (
            <Stack direction="row" alignItems="center" gap="12px">
              {summary}
              {editButton}
            </Stack>
          )}
    </RentalCheckoutCard>
  );
};

export default RentalCheckoutCustomerInfo;
