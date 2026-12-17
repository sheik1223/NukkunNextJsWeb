import { createContext, useContext, useMemo, useState } from "react";

const PharmacyStoreSelectionContext = createContext(null);

export function PharmacyStoreSelectionProvider({ children }) {
  const [selectedStore, setSelectedStore] = useState(null);
  const [locked, setLocked] = useState(false);
  const value = useMemo(
    () => ({ selectedStore, setSelectedStore, locked, setLocked }),
    [selectedStore, locked]
  );

  return (
    <PharmacyStoreSelectionContext.Provider value={value}>
      {children}
    </PharmacyStoreSelectionContext.Provider>
  );
}

export const usePharmacyStoreSelection = () =>
  useContext(PharmacyStoreSelectionContext);
