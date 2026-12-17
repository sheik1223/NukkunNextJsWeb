export interface VendorProfile {
  id: number | string | null;
  name: string;
  phone: string;
  email: string;
  address: string;
  imageUrl: string;
}

export interface VendorStore {
  id: number | string;
  /** Used for the store URL; falls back to id. */
  slug: string;
  name: string;
  logoUrl: string;
  /** Shown as a single comma-joined line under the name. */
  categories: string[];
  rating: number;
  ratingCount: number;
  /** Pre-formatted, e.g. "20-30 min" — the API sends it this way. */
  deliveryTime: string;
  /** Kilometres, or null when unknown — the row omits it rather than showing 0. */
  distanceKm: number | null;
  /** Badge label, e.g. "Food". */
  moduleName: string;
  /** Drives the badge colour; see MODULE_BADGE_TONE in the drawer. */
  moduleType: string;
  moduleId: number | string | null;
  /** Marks the store currently being viewed with a tick. */
  isCurrent: boolean;
  verifiedSeller: boolean;
}

export interface VendorStoresView {
  vendor: VendorProfile | null;
  stores: VendorStore[];
  total: number;
}

const toNumber = (value: unknown): number | null => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const toCategories = (raw: any): string[] => {
  if (Array.isArray(raw)) {
    return raw
      .map((c) => (typeof c === "string" ? c : c?.name))
      .filter(Boolean) as string[];
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw.split(",").map((c) => c.trim()).filter(Boolean);
  }
  return [];
};

const readRows = (payload: any): any[] => {
  const body = payload?.content ?? payload;
  return Array.isArray(body?.stores) ? body.stores : [];
};

const readVendor = (payload: any): VendorProfile | null => {
  const body = payload?.content ?? payload;
  const raw = body?.vendor ?? null;
  if (!raw) return null;
  return {
    id: raw?.id ?? null,
    name:
      raw?.name ??
      [raw?.f_name, raw?.l_name].filter(Boolean).join(" ").trim() ??
      "",
    phone: raw?.phone ?? "",
    email: raw?.email ?? "",
    address: raw?.address ?? "",
    imageUrl: raw?.image_full_url ?? raw?.avatar_full_url ?? "",
  };
};

export const mapVendorStores = (
  payload: any,
  currentStoreId?: number | string | null,
): VendorStoresView => {
  const rows = readRows(payload);

  const stores: VendorStore[] = rows.map((row: any) => {
    const distance = toNumber(row?.distance_km);

    return {
      id: row?.id,
      slug: row?.slug ?? String(row?.id ?? ""),
      name: row?.name ?? "",
      logoUrl: row?.logo_full_url ?? "",
      categories: toCategories(row?.category_names),
      rating: toNumber(row?.avg_rating) ?? 0,
      ratingCount: toNumber(row?.reviews_count) ?? 0,
      deliveryTime: row?.delivery_time ?? "",
      distanceKm: distance !== null && distance > 0 ? distance : null,
      moduleName: row?.module_name ?? row?.module?.module_name ?? "",
      moduleType: row?.module_type ?? "",
      moduleId: row?.module_id ?? null,
      isCurrent:
        currentStoreId != null && String(row?.id) === String(currentStoreId),
      verifiedSeller: Boolean(row?.verified_seller),
    };
  });

  const body = payload?.content ?? payload;
  return {
    vendor: readVendor(payload),
    stores,
    total: toNumber(body?.total_stores) ?? stores.length,
  };
};
