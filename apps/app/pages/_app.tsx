import { ErrorBoundary } from "react-error-boundary";
import { Provider } from "react-redux";
import { ApolloProvider } from "@apollo/client";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import client from "config/apolloConfig";
import wagmiClient from "connectors";
import type { AppProps } from "next/app";
import Head from "next/head";
import { MiniKitContextProvider } from "providers/MiniKitProvider";
import store from "redux/store";
import { persistStore } from "redux-persist";
import { PersistGate } from "redux-persist/integration/react";
import { isProduction } from "utils/helpers";
import { I18nProviderWrapper } from "utils/I18nProviderWrapper";
import { WagmiProvider } from 'wagmi';

import GoogleAnalytics from "components/GoogleAnalytics";
import GlobalLayout from "components/layouts/GlobalLayout";
import ErrorFallback, { handleErrorHandler } from "components/shared/ErrorFallback";

import "swiper/css/pagination";

import "node_modules/flag-icons/css/flag-icons.min.css";
import "nprogress/nprogress.css";
import "styles/globals.css";
import "swiper/css";
import "react-toastify/dist/ReactToastify.css";

const persistor = persistStore(store);
const queryClient = new QueryClient();

const MyApp = ({ Component, pageProps }: AppProps) => {

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"></meta>

        <meta name="fc:miniapp" content='{"version":"next","imageUrl":"/favicon.ico","button":{"title":"Predict Now","action":{"type":"launch_miniapp","url":"/","name":"Grotinz","splashImageUrl":"/imgs/grotinz-logo.png","splashBackgroundColor":"#f4f4f4"}}}' />
        <meta name="fc:frame" content='{"version":"next","imageUrl":"/favicon.ico","button":{"title":"Predict Now","action":{"type":"launch_frame","url":"/","name":"Grotinz","splashImageUrl":"/imgs/grotinz-logo.png","splashBackgroundColor":"#f4f4f4"}}}' />
      </Head>
      {isProduction && <GoogleAnalytics />}
      <MiniKitContextProvider>
      <ErrorBoundary FallbackComponent={ErrorFallback} onError={handleErrorHandler}>
        <ApolloProvider client={client}>
          <WagmiProvider config={wagmiClient}>
            <QueryClientProvider client={queryClient}>
              <Provider store={store}>
                <PersistGate loading={null} persistor={persistor}>
                <I18nProviderWrapper>
                    <GlobalLayout>
                      <Component {...pageProps} />
                    </GlobalLayout>
                </I18nProviderWrapper>
                </PersistGate>
              </Provider>
            </QueryClientProvider>
          </WagmiProvider>
        </ApolloProvider>
      </ErrorBoundary>
      </MiniKitContextProvider>
    </>
  );
};

export default MyApp;
