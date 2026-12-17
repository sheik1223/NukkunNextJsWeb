export const OTP_RESEND_SECONDS = 60;
const OTP_SESSION_KEY_PREFIX = "vendorRegOtp:";
const OTP_EXPIRY_SECONDS = 120;

interface OtpSessionRecord {
  requestedAt: number;
  sentAt: number;
  phone: string;
}

const sessionKey = (email: string) =>
  `${OTP_SESSION_KEY_PREFIX}${email.trim().toLowerCase()}`;

const withStorage = <T>(fallback: T, run: (storage: Storage) => T): T => {
  if (typeof window === "undefined") return fallback;
  try {
    return run(window.sessionStorage);
  } catch {
    return fallback;
  }
};

const removeSessions = (storage: Storage) => {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(OTP_SESSION_KEY_PREFIX)) keys.push(key);
  }
  keys.forEach((key) => storage.removeItem(key));
};

const parseRecord = (raw: string): OtpSessionRecord | null => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getVendorOtpSentAt = (email: string, phone: string): number | null =>
  withStorage<number | null>(null, (storage) => {
    const key = sessionKey(email);
    const raw = storage.getItem(key);
    if (raw === null) return null;
    const record = parseRecord(raw);
    const age =
      typeof record?.requestedAt === "number" && typeof record?.sentAt === "number"
        ? Date.now() - record.requestedAt
        : NaN;
    if (record?.phone === phone && age >= 0 && age < OTP_EXPIRY_SECONDS * 1000) {
      return record.sentAt;
    }
    storage.removeItem(key);
    return null;
  });

export const saveVendorOtpSession = (
  email: string,
  phone: string,
  requestedAt: number,
): number => {
  const sentAt = Date.now();
  withStorage<void>(undefined, (storage) => {
    removeSessions(storage);
    const record: OtpSessionRecord = { requestedAt, sentAt, phone };
    storage.setItem(sessionKey(email), JSON.stringify(record));
  });
  return sentAt;
};

export const restartVendorOtpCooldown = (email: string, sentAt: number) =>
  withStorage<void>(undefined, (storage) => {
    const key = sessionKey(email);
    const raw = storage.getItem(key);
    const record = raw === null ? null : parseRecord(raw);
    if (record) storage.setItem(key, JSON.stringify({ ...record, sentAt }));
  });

export const cooldownStartedAt = (refusalMessage?: string): number => {
  const wait = Number(refusalMessage?.match(/\d+/)?.[0]);
  const elapsedSeconds = Number.isFinite(wait)
    ? OTP_RESEND_SECONDS - Math.min(wait, OTP_RESEND_SECONDS)
    : 0;
  return Date.now() - elapsedSeconds * 1000;
};

export const clearVendorOtpSession = () =>
  withStorage<void>(undefined, removeSessions);
