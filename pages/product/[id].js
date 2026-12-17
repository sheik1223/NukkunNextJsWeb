import React, { useEffect, useState } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import dynamic from "next/dynamic";
import MainLayout from "../../src/components/layout/MainLayout";
import { useDispatch, useSelector } from "react-redux";
import SEO from "../../src/components/seo";
import CustomContainer from "../../src/components/container";
import { setConfigData } from "redux/slices/configData";
import { getApiContent } from "api-manage/getApiContent";
import fetchWithTimeoutRetry from "../../src/utils/fetchWithTimeoutRetry";
import ProductDetailsSkeleton from "../../src/components/common/skeletons/ProductDetailsSkeleton";
import { getOrCreateServerSessionUuid } from "helper-functions/sessionUuid";
import { useRouter } from "next/router";
import { useGetItemDetails } from "api-manage/hooks/react-query/product-details/useGetItemDetails";
import { loadServerConfig } from "utils/serverConfigLoader";
import { appendServerTiming } from "utils/serverTiming";
import { saveModuleParam } from "utils/moduleParamManager";
import { setSelectedModule } from "redux/slices/utils";
const ProductDetails = dynamic(
  () => import("../../src/components/product-details/ProductDetails"),
  { ssr: false, loading: () => <ProductDetailsSkeleton /> },
);

const Index = ({
  configData,
  productDetailsData: ssrProductDetailsData,
  isCampaign,
  needsClientFetch,
}) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { cartList, campaignItem } = useSelector((state) => state.cart);
  const [productDetails, setProductDetails] = useState([]);

  // The server cannot send the customer's zone (it only lives in localStorage), and
  // zone-bound modules such as pharmacy reject the SSR request — load on the client instead.
  const { data: clientProductDetailsData, isError: clientFetchFailed } =
    useGetItemDetails(
    { id: router.query.id, campaign: isCampaign ? 1 : undefined },
    undefined,
    !needsClientFetch,
  );
  const productDetailsData = ssrProductDetailsData ?? clientProductDetailsData;

  if (typeof window !== "undefined") {
    const incomingModule = productDetailsData?.module;
    if (incomingModule?.id) {
      const storedModule = JSON.parse(localStorage.getItem("module") || "null");
      if (String(storedModule?.id) !== String(incomingModule.id)) {
        localStorage.setItem("module", JSON.stringify(incomingModule));
        saveModuleParam(incomingModule.id, incomingModule.slug);
      }
    }
  }

  useEffect(() => {
    if (productDetailsData?.module?.id) {
      dispatch(setSelectedModule(productDetailsData.module));
    }
  }, [productDetailsData?.module?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
  }, [configData]);

  useEffect(() => {
    if (productDetailsData) {
      const isPharmacyItem =
        productDetailsData?.module_type === "pharmacy" ||
        productDetailsData?.module?.module_type === "pharmacy";
      const storeIdToMatch = productDetailsData?.store_id;
      const isExist = isPharmacyItem
        ? null
        : cartList?.find(
            (item) =>
              item?.id === productDetailsData?.id &&
              (storeIdToMatch == null ||
                String(item?.store_id) === String(storeIdToMatch)),
          );
      if (isExist) {
        setProductDetails([
          {
            ...productDetailsData,
            ...isExist,
            store_details:
              isExist?.store_details ?? productDetailsData?.store_details,
            choice_options:
              isExist?.choice_options?.length > 0
                ? isExist.choice_options
                : productDetailsData?.choice_options,
          },
        ]);
      } else {
        setProductDetails([productDetailsData]);
      }
    } else if (isCampaign) {
      setProductDetails([{ ...campaignItem, isCampaignItem: true }]);
    } else {
      // productDetailsData is null due to a fetch failure (not the campaign flow) — show nothing rather than a bogus item.
      setProductDetails([]);
    }
  }, [productDetailsData?.id, cartList, isCampaign]);

  return (
    <>
      <CssBaseline />
      <SEO
        title={
          productDetailsData?.meta_title ||
          productDetailsData?.title ||
          productDetailsData?.name
        }
        image={productDetailsData?.meta_image}
        businessName={configData?.business_name}
        description={productDetailsData?.meta_description}
        configData={configData}
        robotsMeta={productDetailsData?.meta_data}
      />
      <MainLayout configData={configData}>
        <CustomContainer>
          {productDetails.length === 0 &&
            needsClientFetch &&
            !clientFetchFailed && <ProductDetailsSkeleton />}
          {productDetails.length > 0 && (
            <ProductDetails
              productDetailsData={productDetails[0]}
              configData={configData}
            />
          )}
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
  const productId = query.id;
  const moduleId = query.module || query.module_id;
  const isCampaign = query?.campaign === "1";

  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  const origin = process.env.NEXT_CLIENT_HOST_URL;
  const startedAt = performance.now();

  const [configSettled, productDetailsSettled] = await Promise.allSettled([
    loadServerConfig({
      language,
      origin,
      moduleId: req.cookies?.selectedModuleId,
      zoneIds: req.cookies?.zoneid,
      uuid,
    }),
    fetchWithTimeoutRetry(
      `${baseUrl}/api/v1/items/details/${productId}${
        isCampaign ? "?campaign=1" : ""
      }`,
      {
        method: "GET",
        headers: {
          moduleId: moduleId,
          "X-localization": language,
          uuid,
        },
      },
    ),
  ]);

  if (configSettled.status === "rejected") {
    return { redirect: { destination: "/500", permanent: false } };
  }
  const { config: configData, durationMs: configDuration } = configSettled.value;
  appendServerTiming(res, "config", configDuration);
  if (!configData) {
    return { redirect: { destination: "/500", permanent: false } };
  }

  // productDetailsData can gracefully degrade to null on a pure network/timeout failure.
  let productDetailsData = null;
  let needsClientFetch = false;
  if (productDetailsSettled.status === "rejected") {
    console.error(
      "product_details network error:",
      productDetailsSettled.reason?.message,
    );
  } else {
    const productDetailsRes = productDetailsSettled.value;
    // 422 is the backend's zone requirement (zone_module_not_found); the client retries with the zone header.
    if (productDetailsRes.status === 422) {
      needsClientFetch = true;
    } else if (!productDetailsRes.ok) {
      return { notFound: true };
    }
    try {
      if (!needsClientFetch) {
        productDetailsData = getApiContent(await productDetailsRes.json());
      }
    } catch (error) {
      console.error("product_details parse error:", error.message);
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
      productDetailsData,
      isCampaign,
      needsClientFetch,
    },
  };
};
