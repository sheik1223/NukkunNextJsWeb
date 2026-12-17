import MainApi from "api-manage/MainApi";
import { useQuery } from "react-query";
import { useRouter } from "next/router";
import { getModuleId } from "helper-functions/getModuleId";
import { onSingleErrorResponse } from "api-manage/api-error-response/ErrorResponses";
import { provider_details_banner } from "../../../ApiRoutes";
import { getApiContent } from "api-manage/getApiContent";

const fetchProviderDetails = async (id, moduleId) => {
  if (!id || !moduleId) return null;
  const { data } = await MainApi.get(`${provider_details_banner}/${id}`, {
    headers: { moduleId, module_id: moduleId },
  });
  return getApiContent(data);
};

// Use the fetcher function in useQuery
// `enabled` lets a caller hold the request until the details are needed.
export const useGetProviderDetails = (
  id,
  initialData,
  enabled = true,
  moduleIdOverride
) => {
  const router = useRouter();
  const urlModuleId = router.query?.module || router.query?.module_id;
  // A page outside the rental module (the Orders tab) names the module itself.
  const moduleId = moduleIdOverride || urlModuleId || getModuleId();
  return useQuery(
    ["provider-details", id, moduleId],
    () => fetchProviderDetails(id, moduleId),
    {
      onError: onSingleErrorResponse,
      enabled: enabled && !!id && !!moduleId, // Only run the query if id and moduleId are available
      ...(initialData ? { initialData } : {}),
    }
  );
};
