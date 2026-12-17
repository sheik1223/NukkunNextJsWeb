import "../src/styles/globals.css";
import "../src/styles/nprogress.css";
import "../src/styles/flaticon-subset.css";
import { CacheProvider } from "@emotion/react";
import { Provider as ReduxProvider } from "react-redux";
import createEmotionCache from "../src/utils/create-emotion-cache";
import { store } from "redux/store";
import { ThemeProvider } from "@mui/material/styles";
import { createTheme } from "theme";

import CssBaseline from "@mui/material/CssBaseline";
import { RTL } from "components/rtl";
import { Toaster } from "react-hot-toast";
import { getServerSideProps } from "./index";
import { SettingsConsumer, SettingsProvider } from "contexts/settings-context";
import { PusherProvider } from "contexts/pusher-context";
import { loadLanguage } from "../src/language/i18n";
import { QueryClient, QueryClientProvider } from "react-query";
import { ReactQueryDevtools } from "react-query/devtools";
import nProgress from "nprogress";
import Router from "next/router";
import { persistStore } from "redux-persist";
import { useTranslation } from "react-i18next";
import useScrollToTop from "../src/api-manage/hooks/custom-hooks/useScrollToTop";
import { Fragment, useCallback, useEffect, useState } from "react";
import { LOCATION_CHANGED_EVENT } from "../src/utils/locationChange";
import ModuleChecker from "../src/components/module-select/ModuleChecker";
import ProSubscriptionExpiredModal from "../src/components/pro-plan/ProSubscriptionExpiredModal";
import FlashInfoModal from "../src/components/flash-info/FlashInfoModal";
import App from "next/app";
import { setZoneId } from "../src/utils/zoneIdStorage";
import {
  finishNavigationTiming,
  startNavigationTiming,
} from "../src/utils/navigationTiming";


Router.events.on("routeChangeStart", nProgress.start);
Router.events.on("routeChangeError", nProgress.done);
Router.events.on("routeChangeComplete", nProgress.done);

export const currentVersion = process.env.NEXT_PUBLIC_SITE_VERSION;
const clientSideEmotionCache = createEmotionCache();
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      cacheTime: 1000 * 60 * 5, // 5 minutes
      staleTime: 1000 * 60 * 2, // 2 minutes
      // react-query v3 refetches every active query whenever the tab regains
      // focus. On the home page that is ~20 requests each time the user
      // alt-tabs back, for catalogue data that changes far more slowly than
      // the 2 minute staleTime above.
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
    },
  },
});

function MyApp(props) {
  const {
    Component,
    emotionCache = clientSideEmotionCache,
    pageProps,
    initialSettings,
    initialLanguage,
  } = props;
  const getLayout = Component.getLayout ?? ((page) => page);
  const { t } = useTranslation();

  // Bumped whenever the delivery location changes (see utils/locationChange).
  // Keying the layout + page on it remounts them, so every component re-reads
  // the new location from localStorage and refetches - no full page reload.
  const [locationVersion, setLocationVersion] = useState(0);
  const handleLocationChanged = useCallback(() => {
    queryClient.cancelQueries();
    queryClient.clear();
    setLocationVersion((v) => v + 1);
  }, []);
  useEffect(() => {
    window.addEventListener(LOCATION_CHANGED_EVENT, handleLocationChanged);
    return () =>
      window.removeEventListener(LOCATION_CHANGED_EVENT, handleLocationChanged);
  }, [handleLocationChanged]);
  useEffect(() => {
    const handleStart = (url) => {
      nProgress.start();
      startNavigationTiming(url);
    };
    const handleError = (_error, url) => {
      nProgress.done();
      finishNavigationTiming(url, "error", Router.pathname);
    };
    const handleComplete = (url) => {
      nProgress.done();
      finishNavigationTiming(url, "complete", Router.pathname);
    };

    Router.events.on("routeChangeStart", handleStart);
    Router.events.on("routeChangeError", handleError);
    Router.events.on("routeChangeComplete", handleComplete);

    return () => {
      Router.events.off("routeChangeStart", handleStart);
      Router.events.off("routeChangeError", handleError);
      Router.events.off("routeChangeComplete", handleComplete);
    };
  }, []);

  // Persist store
  let persistor = persistStore(store);

  // Version check
  useEffect(() => {
    if (!currentVersion) return;

    const storedVersion = localStorage.getItem("appVersion");
    if (storedVersion !== currentVersion) {
      const storedSettings = localStorage.getItem("settings");
      localStorage.clear();
      if (storedSettings) {
        localStorage.setItem("settings", storedSettings);
      }
      localStorage.setItem("appVersion", currentVersion);
    }
  }, []);

  useEffect(() => {
    if (initialLanguage && initialLanguage !== "en") {
      loadLanguage(initialLanguage);
    }
  }, [initialLanguage]);

  // One-time migration: existing sessions already have zoneid in localStorage
  // from before the zoneid cookie mirror existed (needed so getServerSideProps
  // can read it). Back-fill the cookie without requiring any new user action.
  useEffect(() => {
    const existingZoneId = localStorage.getItem("zoneid");
    const hasZoneIdCookie = document.cookie
      .split("; ")
      .some((row) => row.startsWith("zoneid="));
    if (existingZoneId && !hasZoneIdCookie) {
      setZoneId(existingZoneId);
    }
  }, []);

  return (
    <div
      style={{ fontFamily: "'DM Sans', 'Rubik', sans-serif" }}
    >
      {useScrollToTop()}
      <CacheProvider value={emotionCache}>
        <QueryClientProvider client={queryClient}>
          <ReduxProvider store={store}>
            <PusherProvider>
              <SettingsProvider initialSettings={initialSettings}>
                <SettingsConsumer>
                  {(value) => (
                    <ThemeProvider
                      theme={createTheme({
                        direction: value?.settings?.direction,
                        responsiveFontSizes: value?.settings?.responsiveFontSizes,
                        mode: value?.settings?.theme,
                      })}
                    >
                      <RTL direction={value?.settings?.direction}>
                        <CssBaseline />
                        <Toaster position="top-center" containerStyle={{ zIndex: 99999 }} />
                        <Fragment key={locationVersion}>
                          <ModuleChecker />
                          <ProSubscriptionExpiredModal />
                          <FlashInfoModal />
                          {getLayout(<Component {...pageProps} />)}
                        </Fragment>
                      </RTL>
                    </ThemeProvider>
                  )}
                </SettingsConsumer>
              </SettingsProvider>
            </PusherProvider>
          </ReduxProvider>
          {/* <ReactQueryDevtools initialIsOpen={false} position="bottom-right" /> */}
        </QueryClientProvider>
      </CacheProvider>
    </div>
  );
}

export default MyApp;
export { getServerSideProps };

const getThemeFromCookieHeader = (cookieHeader = "") => {
  const match = cookieHeader.match(/(?:^|;\s*)themeMode=(dark|light)(?:;|$)/);
  return match?.[1] || null;
};

const getLanguageFromCookieHeader = (cookieHeader = "") => {
  const match = cookieHeader.match(/(?:^|;\s*)languageSetting=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
};

MyApp.getInitialProps = async (appContext) => {
  const appProps = await App.getInitialProps(appContext);
  const cookieSource =
    appContext?.ctx?.req?.headers?.cookie ||
    (typeof document !== "undefined" ? document.cookie : "");

  const cookieTheme = getThemeFromCookieHeader(cookieSource);

  const cookieLanguage = getLanguageFromCookieHeader(cookieSource);
  const configDefaultLanguage = appProps?.pageProps?.configData?.sys_language?.find(
    (lang) => lang?.default,
  )?.key;
  const initialLanguage = cookieLanguage || configDefaultLanguage || "en";

  return {
    ...appProps,
    initialSettings: {
      direction: "ltr",
      responsiveFontSizes: true,
      theme: cookieTheme === "dark" ? "dark" : "light",
    },
    initialLanguage,
  };
};
