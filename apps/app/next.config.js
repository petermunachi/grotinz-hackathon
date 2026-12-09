/**
 * @type {import('next').NextConfig}
 **/
// eslint-disable-next-line @typescript-eslint/no-var-requires
const path = require("path");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const withPlugins = require("next-compose-plugins");

const isProduction = process.env.NODE_ENV === "production";

// eslint-disable-next-line @typescript-eslint/no-var-requires
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.NODE_ENV === "test",
  openAnalyzer: false,
});

// eslint-disable-next-line @typescript-eslint/no-var-requires
const withPWA = require("next-pwa")({
  dest: "public",
  disable: true, // Disable PWA in development and production mode
});

// eslint-disable-next-line @typescript-eslint/no-var-requires
const MomentLocalesPlugin = require("moment-locales-webpack-plugin");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const webpack = require("webpack");

const envVariables = {
  NETWORK_ID: process.env.NETWORK_ID,
  GRAPHQL_QUERIES_URL: process.env.GRAPHQL_QUERIES_URL,
  PLATFORM_CONTRACT_ADDRESS: process.env.PLATFORM_CONTRACT_ADDRESS,
  PLATFORM_REFERRAL_CONTRACT_ADDRESS: process.env.PLATFORM_REFERRAL_CONTRACT_ADDRESS,
  NFT_STORAGE_UPLOAD_URL: process.env.NFT_STORAGE_UPLOAD_URL,
  PINATA_URL: process.env.PINATA_URL,
  PINATA_API_KEY: process.env.PINATA_API_KEY,
  PINATA_SECRET_API_KEY: process.env.PINATA_SECRET_API_KEY,
  NEXT_PUBLIC_SHARE_URL: process.env.NEXT_PUBLIC_SHARE_URL,
  INFURA_URL: process.env.INFURA_URL,
  INFURA_PROJECT_ID: process.env.INFURA_PROJECT_ID,
  INFURA_PROJECT_SECRET: process.env.INFURA_PROJECT_SECRET,
  IPFS_PROVIDER: process.env.IPFS_PROVIDER,
  MAIN_URL: process.env.MAIN_URL,
  NEXT_PUBLIC_API_HOST: process.env.NEXT_PUBLIC_API_HOST,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  IPFS_GATEWAY: process.env.IPFS_GATEWAY,
  MAGIC_LINK_PUBLISHABLE_API_KEY: process.env.MAGIC_LINK_PUBLISHABLE_API_KEY,
  NEXT_NOTIFICATION_API_HOST: process.env.NEXT_NOTIFICATION_API_HOST,
  NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,
  NEXT_PUBLIC_PINATA_STORAGE_TOKEN: process.env.NEXT_PUBLIC_PINATA_STORAGE_TOKEN,
  NEXT_PUBLIC_PINATA_GROUP_ID: process.env.NEXT_PUBLIC_PINATA_GROUP_ID,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_SENTRY_PROJECT_ID: process.env.NEXT_PUBLIC_SENTRY_PROJECT_ID,
  NEXT_PUBLIC_POLYGON_RPC_URL: process.env.NEXT_PUBLIC_POLYGON_RPC_URL,

  NEXT_PUBLIC_NAVI_ENABLED: process.env.NEXT_PUBLIC_NAVI_ENABLED,
  NAVI_TOKEN_PROXY_ADDRESS: process.env.NAVI_TOKEN_PROXY_ADDRESS,
  NAVI_CREATOR_LOCK_VAULT_PROXY_ADDRESS: process.env.NAVI_CREATOR_LOCK_VAULT_PROXY_ADDRESS,
  NAVI_CONSOLATION_VAULT_PROXY_ADDRESS: process.env.NAVI_CONSOLATION_VAULT_PROXY_ADDRESS,
  NAVI_EMISSION_CONTROLLER_PROXY_ADDRESS: process.env.NAVI_EMISSION_CONTROLLER_PROXY_ADDRESS,
  NAVI_BUYBACK_PROXY_ADDRESS: process.env.NAVI_BUYBACK_PROXY_ADDRESS,
  NAVI_FEE_ROUTER_PROXY_ADDRESS: process.env.NAVI_FEE_ROUTER_PROXY_ADDRESS,
  ARC_USDC_ADDRESS: process.env.ARC_USDC_ADDRESS,
  NAVI_BUYBACK_USDC: process.env.NAVI_BUYBACK_USDC,
};

const nextConfig = {
  reactStrictMode: true,
  trailingSlash: false,
  output: "standalone",
  transpilePackages: ["@grotinz/contracts", "@concordium/verification-web-ui"],
  env: envVariables,
  distDir: "build",
  experimental: {
    // Monorepo: trace deps from repo root so pnpm workspace packages resolve in standalone output.
    outputFileTracingRoot: path.join(__dirname, "../.."),
    instrumentationHook: true,
  },
  compiler: {
    // ssr and displayName are configured by default
    styledComponents: true,
    removeConsole: {
      exclude: ["warn"],
    },
  },
  images: {
    domains: [
      "gateway.pinata.cloud",
      "ipfs.infura.io",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
    unoptimized: true,
  },
  webpack: (config) => {
    // Force one WalletConnect core: sign-client@2.26 needs relayer.publishCustom,
    // which is missing on older 2.21 cores pulled by ethereum-provider/onchainkit.
    const resolvePackageRoot = (specifier) => {
      let dir = path.dirname(require.resolve(specifier, { paths: [__dirname] }));
      while (dir !== path.parse(dir).root) {
        if (require("fs").existsSync(path.join(dir, "package.json"))) {
          return dir;
        }
        dir = path.dirname(dir);
      }
      throw new Error(`Could not resolve package root for ${specifier}`);
    };

    const concordiumWebUiRoot = resolvePackageRoot("@concordium/verification-web-ui");

    config.resolve.alias = {
      ...config.resolve.alias,
      "@react-native-async-storage/async-storage": false,
      "@walletconnect/core": resolvePackageRoot("@walletconnect/core"),
      "@walletconnect/sign-client": resolvePackageRoot("@walletconnect/sign-client"),
      "concordium-web-ui-config": path.join(concordiumWebUiRoot, "dist/config.state.js"),
      "concordium-web-ui-wc-constants": path.join(
        __dirname,
        "lib/eligibility/walletconnect.constants.shim.js"
      ),
      "concordium-web-ui-wc-service": path.join(
        __dirname,
        "lib/eligibility/walletconnect.service.shim.js"
      ),
    };

    // Concordium verification-web-ui is Vite-built: `new URL(..., import.meta.url)`
    // breaks Next 13 Asset Modules (generator.filename on asset/inline).
    // Relative imports inside the package won't hit a package-path alias, so replace
    // the module by filename and disable webpack URL asset rewriting.
    // Also shim WC service/factory so Concordium uses an isolated storage prefix and
    // destroyed SignClients cannot steal pairing settle messages.
    config.plugins.push(
      new webpack.NormalModuleReplacementPlugin(
        /[\\/]walletconnect\.constants\.js$/,
        path.join(__dirname, "lib/eligibility/walletconnect.constants.shim.js")
      ),
      new webpack.NormalModuleReplacementPlugin(
        /[\\/]verification-web-ui[\\/]dist[\\/]services[\\/]walletconnect\.service\.js$/,
        path.join(__dirname, "lib/eligibility/walletconnect.service.shim.js")
      ),
      new webpack.NormalModuleReplacementPlugin(
        /[\\/]verification-web-ui[\\/]dist[\\/]services[\\/]service\.factory\.js$/,
        path.join(__dirname, "lib/eligibility/service.factory.shim.js")
      )
    );
    config.module.parser = config.module.parser || {};
    config.module.parser.javascript = {
      ...(config.module.parser.javascript || {}),
      url: false,
    };

    if (isProduction) {
      config.devtool = "hidden-source-map";
      config.plugins.push(new MomentLocalesPlugin());
    }

    return config;
  },
  async rewrites() {
    return [
      {
        source: "/.well-known/farcaster.json",
        destination: "/api/farcaster-manifest",
      },
    ];
  },
};

// @ts-ignore
module.exports = withPlugins([withBundleAnalyzer, withPWA], nextConfig);

// Injected content via Sentry wizard below

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { withSentryConfig } = require("@sentry/nextjs");

module.exports = withSentryConfig(module.exports, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: "grotinz",
  project: process.env.NEXT_PUBLIC_SENTRY_PROJECT_ID,

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Uncomment to route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  // tunnelRoute: "/monitoring",

  // Automatically tree-shake Sentry logger statements to reduce bundle size
  disableLogger: true,

  // Enables automatic instrumentation of Vercel Cron Monitors. (Does not yet work with App Router route handlers.)
  // See the following for more information:
  // https://docs.sentry.io/product/crons/
  // https://vercel.com/docs/cron-jobs
  automaticVercelMonitors: true,
});
