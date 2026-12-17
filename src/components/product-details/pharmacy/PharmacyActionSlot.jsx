import { createContext, useContext, useMemo, useState } from "react";

const PharmacyActionSlotContext = createContext(null);

export function PharmacyActionSlotProvider({ enabled, children }) {
  const [node, setNode] = useState(null);
  const value = useMemo(
    () => (enabled ? { node, setNode } : null),
    [enabled, node]
  );

  return (
    <PharmacyActionSlotContext.Provider value={value}>
      {children}
    </PharmacyActionSlotContext.Provider>
  );
}

export const usePharmacyActionSlot = () =>
  useContext(PharmacyActionSlotContext);
