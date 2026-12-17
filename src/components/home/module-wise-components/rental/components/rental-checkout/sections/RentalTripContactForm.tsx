import { Button, Stack, TextField, useTheme } from "@mui/material";
import CustomPhoneInputJs from "components/custom-component/CustomPhoneInput";
import { useState, type FC } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { getLanguage } from "helper-functions/getLanguage";

const CustomPhoneInput = CustomPhoneInputJs as unknown as FC<any>;

export interface TripContact {
  name?: string;
  number?: string;
  email?: string;
}

interface Props {
  initial: TripContact;
  onSave: (contact: TripContact) => void;
  onCancel: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Contact for this trip only (signed-in customers): name and phone default to
 * the profile and are optional; saving never changes the profile.
 */
const RentalTripContactForm = ({ initial, onSave, onCancel }: Props) => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { configData } = useSelector((state: any) => state.configData);
  const [name, setName] = useState(initial.name ?? "");
  const [number, setNumber] = useState(initial.number ?? "");
  const [email, setEmail] = useState(initial.email ?? "");

  const inputSx = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      "& fieldset": { borderColor: theme.palette.customColor.tagBg },
    },
  };

  const handleSave = () => {
    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) {
      toast.error(t("Please insert a valid email."), { id: "trip-contact" });
      return;
    }
    // Optional (falls back to the profile), but when given it must be a full
    // international number: 8–15 digits with the country code (QA HS-RW-063).
    // A bare country code counts as empty.
    const digits = number.replace(/\D/g, "");
    const hasNumber = digits.length > 4;
    if (hasNumber && (digits.length < 8 || digits.length > 15)) {
      toast.error(t("Please enter a valid phone number."), {
        id: "trip-contact",
      });
      return;
    }
    onSave({
      name: name.trim() || undefined,
      number: hasNumber ? `+${digits}` : undefined,
      email: email.trim() || undefined,
    });
  };

  return (
    <Stack gap="16px">
      <TextField
        fullWidth
        size="small"
        label={t("Contact Person Name")}
        value={name}
        onChange={(event) => setName(event.target.value)}
        sx={inputSx}
      />
      <CustomPhoneInput
        value={number}
        onHandleChange={(value: string) => setNumber(value)}
        initCountry={configData?.country}
        // The input renders only with a direction; without one the phone
        // field was missing from this form.
        lanDirection={getLanguage() || "ltr"}
        height="45px"
        borderRadius="8px"
      />
      <TextField
        fullWidth
        size="small"
        type="email"
        label={t("Contact Person Email")}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        sx={inputSx}
      />
      <Stack direction="row" gap="12px" justifyContent="flex-end">
        <Button
          variant="outlined"
          onClick={onCancel}
          sx={{ borderRadius: "8px" }}
        >
          {t("Cancel")}
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{ borderRadius: "8px", boxShadow: "none" }}
        >
          {t("Save")}
        </Button>
      </Stack>
    </Stack>
  );
};

export default RentalTripContactForm;
