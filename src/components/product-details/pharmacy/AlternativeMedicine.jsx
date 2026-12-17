import { useState } from "react";
import { useTranslation } from "react-i18next";
import AlternativeMedicineSheet from "./AlternativeMedicineSheet";
import PharmacyArrowLink from "./PharmacyArrowLink";

// "Alternative Medicine →" link shown under the price; opens the list sheet.
const AlternativeMedicine = ({ medicines }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const list = medicines ?? [];

  if (!list.length) return null;

  return (
    <>
      <PharmacyArrowLink
        label={t("Alternative Medicine")}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        sx={{ "&&": { mb: "-8px" } }}
      />

      <AlternativeMedicineSheet
        open={open}
        onClose={() => setOpen(false)}
        medicines={list}
      />
    </>
  );
};

export default AlternativeMedicine;
