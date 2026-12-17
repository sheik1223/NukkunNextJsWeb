import { v4 as uuidv4 } from "uuid";

export const CHECKOUT_KEY_STORAGE = "rental_checkout_key";

const bufferToHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

const getRandomSeed = () => {
  try {
    if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
      const bytes = window.crypto.getRandomValues(new Uint8Array(32));
      return bufferToHex(bytes.buffer);
    }
  } catch {}
  return `${uuidv4()}-${uuidv4()}`;
};

const generateCheckoutKey = async () => {
  try {
    if (typeof window === "undefined" || !window.crypto?.subtle) return undefined;
    const seed = getRandomSeed();
    const encoder = new TextEncoder();
    const digest = await window.crypto.subtle.digest(
      "SHA-256",
      encoder.encode(seed),
    );
    return bufferToHex(digest);
  } catch {
    return undefined;
  }
};

let pendingGeneration = null;

export const getCachedCheckoutKey = () => {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage.getItem(CHECKOUT_KEY_STORAGE) || undefined;
  } catch {
    return undefined;
  }
};

export const ensureCheckoutKey = () => {
  if (typeof window === "undefined") return undefined;
  const existing = getCachedCheckoutKey();
  if (existing) return existing;
  if (pendingGeneration) return undefined;
  pendingGeneration = generateCheckoutKey()
    .then((key) => {
      if (key) {
        try {
          window.localStorage.setItem(CHECKOUT_KEY_STORAGE, key);
        } catch {}
      }
      return key;
    })
    .finally(() => {
      pendingGeneration = null;
    });
  return undefined;
};

export const getCheckoutKey = () => {
  const cached = getCachedCheckoutKey();
  if (!cached) ensureCheckoutKey();
  return cached;
};

export const resetCheckoutKey = () => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CHECKOUT_KEY_STORAGE);
  } catch {}
  ensureCheckoutKey();
};
