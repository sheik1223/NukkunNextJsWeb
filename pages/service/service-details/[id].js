import CssBaseline from "@mui/material/CssBaseline";
import dynamic from "next/dynamic";
import { useEffect, useMemo } from "react";
import { useDispatch } from "react-redux";
import { setConfigData } from "redux/slices/configData";
import { getApiContent } from "api-manage/getApiContent";
import CustomContainer from "../../../src/components/container";
import MainLayout from "../../../src/components/layout/MainLayout";
import SEO from "../../../src/components/seo";
import {
  service_details_api,
  service_campaign_details_api,
} from "components/home/module-wise-components/service/service-api-manage/ApiRoutes";
import fetchWithTimeoutRetry from "utils/fetchWithTimeoutRetry";
import ProductDetailsSkeleton from "../../../src/components/common/skeletons/ProductDetailsSkeleton";
import { getOrCreateServerSessionUuid } from "helper-functions/sessionUuid";
import { loadServerConfig } from "utils/serverConfigLoader";
import { appendServerTiming } from "utils/serverTiming";

const ServiceDetails = dynamic(
  () =>
    import(
      "../../../src/components/home/module-wise-components/service/components/service-details/ServiceDetails"
    ),
  { ssr: false, loading: () => <ProductDetailsSkeleton /> },
);

const Index = ({ configData, serviceDetailsData }) => {
  const dispatch = useDispatch();

  const mergedServiceDetailsData = useMemo(() => {
    if (!serviceDetailsData) return serviceDetailsData;
    return {
      ...serviceDetailsData,
      isCampaignService:
        !!(
          serviceDetailsData?.available_time_starts &&
          serviceDetailsData?.available_time_ends
        ) ||
        !!(
          serviceDetailsData?.available_date_starts &&
          serviceDetailsData?.available_date_ends
        ) ||
        false,
    };
  }, [serviceDetailsData]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
  }, [configData]);

  return (
    <>
      <CssBaseline />
      <SEO
        title={serviceDetailsData?.meta_title}
        image={serviceDetailsData?.meta_image}
        businessName={configData?.business_name}
        description={serviceDetailsData?.meta_description}
        configData={configData}
        robotsMeta={serviceDetailsData?.meta_data}
      />
      <MainLayout configData={configData}>
        <CustomContainer>
          <ServiceDetails
            serviceDetailsData={mergedServiceDetailsData}
            configData={configData}
          />
        </CustomContainer>
      </MainLayout>
    </>
  );
};

export default Index;

export const getServerSideProps = async (context) => {
  const { req, res, query } = context;
  const language = req.cookies.languageSetting || "en";
  const uuid = getOrCreateServerSessionUuid(req, res);
  const serviceId = query.id;
  const moduleId = req.cookies?.selectedModuleId || query.module;
  const zoneid = req.cookies?.zoneid;
  const isCampaign = query.campaign === "1";
  const serviceDetailsUrl = isCampaign
    ? `${service_campaign_details_api}/${serviceId}`
    : `${service_details_api}/${serviceId}`;

  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  const origin = process.env.NEXT_CLIENT_HOST_URL;
  const startedAt = performance.now();

  const [configSettled, serviceDetailsSettled] = await Promise.allSettled([
    loadServerConfig({
      language,
      origin,
      moduleId,
      zoneIds: req.cookies?.zoneid,
      uuid,
    }),
    fetchWithTimeoutRetry(`${baseUrl}${serviceDetailsUrl}`, {
      method: "GET",
      headers: {
        moduleId: moduleId,
        ...(zoneid ? { zoneid } : {}),
        "X-localization": language,
        uuid,
      },
    }),
  ]);
  console.timeEnd("Fetch Config + Service Details");

  if (configSettled.status === "rejected") {
    return { redirect: { destination: "/500", permanent: false } };
  }
  const { config: configData, durationMs: configDuration } = configSettled.value;
  appendServerTiming(res, "config", configDuration);
  if (!configData) {
    return { redirect: { destination: "/500", permanent: false } };
  }

  // serviceDetailsData can gracefully degrade to null on a pure network/timeout failure.
  let serviceDetailsData = null;
  if (serviceDetailsSettled.status === "rejected") {
    console.error(
      "service_details network error:",
      serviceDetailsSettled.reason?.message,
    );
  } else {
    const serviceDetailsRes = serviceDetailsSettled.value;
    if (!serviceDetailsRes.ok) {
      return { notFound: true };
    }
    try {
      serviceDetailsData = getApiContent(await serviceDetailsRes.json());
    } catch (error) {
      console.error("service_details parse error:", error.message);
      return { notFound: true };
    }
    if (serviceDetailsData?.errors?.message) {
      return { notFound: true };
    }
  }

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=300",
  );
  appendServerTiming(res, "ssr-data", performance.now() - startedAt);

  return {
    props: {
      configData,
      serviceDetailsData,
    },
  };
};
