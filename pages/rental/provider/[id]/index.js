import CssBaseline from "@mui/material/CssBaseline";

import SEO from "../../../../src/components/seo";
import MainLayout from "../../../../src/components/layout/MainLayout";

import { useDispatch } from "react-redux";

import { useGetConfigData } from "api-manage/hooks/useGetConfigData";
import { setConfigData } from "redux/slices/configData";
import { getApiContent } from "api-manage/getApiContent";
import { useEffect } from "react";
import RentalProviderDetailsPage from "../../../../src/components/home/module-wise-components/rental/components/rental-provider-details/RentalProviderDetailsPage";
import { NoSsr } from "@mui/material";
import { getOrCreateServerSessionUuid } from "helper-functions/sessionUuid";
import fetchWithTimeoutRetry from "utils/fetchWithTimeoutRetry";
import { loadServerConfig } from "utils/serverConfigLoader";
import { appendServerTiming } from "utils/serverTiming";

const Index = ({ providerMetaData, providerDetails, configData }) => {
  const dispatch = useDispatch();

  const { data: dataConfig } = useGetConfigData({ enabled: !configData });

  useEffect(() => {
    const source = configData || dataConfig;
    if (source) {
      dispatch(setConfigData(source));
    }
  }, [configData, dataConfig, dispatch]);
  return (
    <>
      <CssBaseline />
      <SEO
        // Empty provider meta falls back to its name / about / logo (QA HS-RW-107).
        title={
          providerMetaData?.meta_title ||
          providerMetaData?.name ||
          (configData ? `Provider` : "")
        }
        image={
          providerMetaData?.meta_image ||
          providerMetaData?.logo ||
          configData?.logo_full_url
        }
        businessName={configData?.business_name}
        configData={configData}
        description={
          providerMetaData?.meta_description || providerMetaData?.about || ""
        }
        robotsMeta={providerMetaData?.meta_data}
      />
      <MainLayout configData={configData}>
        <NoSsr>
          <RentalProviderDetailsPage
            configData={configData}
            initialProviderDetails={providerDetails}
          />
        </NoSsr>
      </MainLayout>
    </>
  );
};

export default Index;
export const getServerSideProps = async (context) => {
  const { id, module, module_id: legacyModuleId } = context.query;
  const { req, res } = context;
  const language = req.cookies.languageSetting || "en";
  const uuid = getOrCreateServerSessionUuid(req, res);
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  const origin = process.env.NEXT_CLIENT_HOST_URL;
  const moduleId = module || legacyModuleId || "rental";
  const startedAt = performance.now();

  let providerMetaData = null;
  let providerDetails = null;
  const headers = {
    "X-software-id": 33571750,
    "X-server": "server",
    origin,
    "X-localization": language,
    uuid,
    moduleId: String(moduleId),
    module_id: String(moduleId),
  };

  const [configResult, providerResult] = await Promise.allSettled([
    loadServerConfig({
      language,
      origin,
      moduleId: req.cookies?.selectedModuleId || moduleId,
      zoneIds: req.cookies?.zoneid,
      uuid,
    }),
    id
      ? fetchWithTimeoutRetry(
          `${baseUrl}/api/v1/rental/provider/get-provider-details/${id}`,
          { method: "GET", headers, timeoutMs: 3500, retries: 0 },
        )
      : Promise.resolve(null),
  ]);

  if (configResult.status === "rejected" || !configResult.value.config) {
    return { redirect: { destination: "/500", permanent: false } };
  }
  const config = configResult.value.config;
  appendServerTiming(res, "config", configResult.value.durationMs);

  if (providerResult.status === "fulfilled" && providerResult.value) {
    if (providerResult.value.status === 404) return { notFound: true };
    if (providerResult.value.ok) {
      const data = getApiContent(await providerResult.value.json());
      providerDetails = data || null;
      providerMetaData = {
        meta_title: data?.meta_title || null,
        meta_image: data?.meta_image_full_url || null,
        meta_description: data?.meta_description || null,
        meta_data: data?.meta_data || null,
        name: data?.name || null,
        logo: data?.logo_full_url || null,
        about:
          String(data?.description || data?.address || "").slice(0, 160) || null,
      };
    }
  }

  appendServerTiming(res, "ssr-data", performance.now() - startedAt);

  return {
    props: {
      providerMetaData,
      providerDetails,
      configData: config,
    },
  };
};
