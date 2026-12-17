import { useEffect, useState } from "react";
import { useQuery } from "react-query";
import { placeApiAutocomplete_api } from "../../../ApiRoutes";
import {
  onErrorResponse,
  onSingleErrorResponse,
} from "../../../api-error-response/ErrorResponses";
import MainApi from "../../../MainApi";
import { getApiContent } from "../../../getApiContent";
const getAutocompletePlace = async (searchKey) => {
  if (searchKey && searchKey !== "") {
    const { data } = await MainApi.get(
      `${placeApiAutocomplete_api}?search_text=${searchKey}`
    );
    return getApiContent(data);
  }
};

const DEBOUNCE_MS = 400;

export default function useGetAutocompletePlace(searchKey, enabled) {
  const [debouncedSearchKey, setDebouncedSearchKey] = useState(searchKey);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearchKey(searchKey), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [searchKey]);

  return useQuery(
    ["places", debouncedSearchKey],
    () => getAutocompletePlace(debouncedSearchKey),
    {
      enabled: enabled && debouncedSearchKey === searchKey,
      onError: onSingleErrorResponse,
    }
  );
}
