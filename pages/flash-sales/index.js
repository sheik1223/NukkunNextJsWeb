import { CssBaseline } from "@mui/material";
import React, { useEffect } from "react";
import SEO from "../../src/components/seo";
import MainLayout from "../../src/components/layout/MainLayout";
import FlashSales from "../../src/components/flash-sales";
import { useDispatch } from "react-redux";
import { setConfigData } from "../../src/redux/slices/configData";
import { getCommonServerSideProps } from "utils/serverSidePropsHelper";
import { processMetadata } from "utils/fetchPageMetaData";

const FlashSalesPage = ({configData,metaData}) => {
  const dispatch = useDispatch();
  const metadata=processMetadata(metaData, {
    title: `Flash Sales - ${configData?.business_name}`,
    description: metaData?.description || '',
    image: `${metaData?.image || configData?.logo_full_url}`,
    robotsMeta: metaData?.robotsMeta || ''
  })
  useEffect(() => {
    if (configData) {
      dispatch(setConfigData(configData));
    }
  }, [configData]);
  return (
    <>
      <CssBaseline />
      <SEO
        title={metadata?.title}
        image={metadata?.image}
        description={metadata?.description}
        robotsMeta={metadata?.robotsMeta}
        businessName={configData?.business_name}
      />
      <MainLayout configData={configData} >
        <FlashSales />
      </MainLayout>
    </>
  );
};

export default FlashSalesPage;
export const getServerSideProps = async (context) => {
    return await getCommonServerSideProps(context, 'flash_sales')
}

