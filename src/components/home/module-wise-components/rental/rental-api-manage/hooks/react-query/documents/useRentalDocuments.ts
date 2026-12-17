import MainApi from "api-manage/MainApi";
import { getApiContent } from "api-manage/getApiContent";
import { useMutation, useQuery } from "react-query";
import { rental_user_documents } from "../../../ApiRoutes";

// Customer documents for self-driven trips (RENTAL_API_CHANGES §10b–10c).

export type RentalDocumentType = "driving_license" | "national_id" | "passport";

export interface RentalDocumentFile {
  name: string;
  type: "image" | "pdf" | string;
  url: string;
}

export interface RentalDocument {
  id: number;
  type: RentalDocumentType;
  label?: string;
  number: string;
  expiry_date: string;
  expired: boolean;
  images: RentalDocumentFile[];
  status: "pending" | "approved" | "expired" | string;
  approved_at: string | null;
  updated_at: string;
}

export interface RentalDocumentsResponse {
  documents: RentalDocument[];
  requirements: {
    driving_license: number;
    identity: { status: number; types: RentalDocumentType[] };
  };
  missing: Array<"driving_license" | "identity">;
  ready: boolean;
}

export interface SaveRentalDocumentInput {
  type: RentalDocumentType;
  number: string;
  /** YYYY-MM-DD, after today. */
  expiry_date: string;
  images: File[];
  /** `name`s of the current files to keep; the rest are deleted. */
  keep_images: string[];
}

export const RENTAL_DOCUMENTS_QUERY_KEY = "rental-documents";

const fetchDocuments = async (): Promise<RentalDocumentsResponse> => {
  const { data } = await MainApi.get(rental_user_documents);
  return getApiContent(data);
};

/** Signed-in customers only; pass `enabled` false for guests. */
export const useGetRentalDocuments = (enabled: boolean) =>
  useQuery(RENTAL_DOCUMENTS_QUERY_KEY, fetchDocuments, {
    enabled,
    staleTime: 60 * 1000,
  });

const saveDocument = async (
  input: SaveRentalDocumentInput
): Promise<RentalDocumentsResponse> => {
  const formData = new FormData();
  formData.append("type", input.type);
  formData.append("number", input.number);
  formData.append("expiry_date", input.expiry_date);
  input.images.forEach((file) => formData.append("images[]", file));
  input.keep_images.forEach((name) => formData.append("keep_images[]", name));
  const { data } = await MainApi.post(rental_user_documents, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return getApiContent(data);
};

export const useSaveRentalDocument = () =>
  useMutation("save-rental-document", saveDocument);
