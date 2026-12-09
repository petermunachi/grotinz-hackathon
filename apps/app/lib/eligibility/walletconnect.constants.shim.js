/**
 * Next 13 / webpack 5 shim for @concordium/verification-web-ui walletconnect.constants.
 *
 * Upstream uses Vite-style `new URL(dataUrl, import.meta.url)`, which Next's
 * Asset Modules Plugin rejects (`generator.filename` on asset/inline).
 * Icons are already data: URLs — return them as plain strings.
 */
const CONCORDIUM_ICON_DATA_URL =
  "data:image/svg+xml,%3csvg%20width='32'%20height='32'%20viewBox='0%200%2032%2032'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M0%2010.6667C0%206.93298%200%205.06614%200.726623%203.64006C1.36578%202.38565%202.38565%201.36578%203.64006%200.726623C5.06614%200%206.93298%200%2010.6667%200H21.3333C25.067%200%2026.9339%200%2028.3599%200.726623C29.6144%201.36578%2030.6342%202.38565%2031.2734%203.64006C32%205.06614%2032%206.93298%2032%2010.6667V21.3333C32%2025.067%2032%2026.9339%2031.2734%2028.3599C30.6342%2029.6144%2029.6144%2030.6342%2028.3599%2031.2734C26.9339%2032%2025.067%2032%2021.3333%2032H10.6667C6.93298%2032%205.06614%2032%203.64006%2031.2734C2.38565%2030.6342%201.36578%2029.6144%200.726623%2028.3599C0%2026.9339%200%2025.067%200%2021.3333V10.6667Z'%20fill='%23F2F2F2'/%3e%3cpath%20d='M9.32595%2015.9998C9.32595%2019.6495%2012.3103%2022.6056%2015.998%2022.6056C16.985%2022.6056%2017.9215%2022.3848%2018.7647%2022.0051V25.1046C17.8904%2025.3641%2016.9616%2025.5075%2015.998%2025.5075C10.6977%2025.5075%206.3999%2021.2535%206.3999%2015.9998C6.3999%2010.7462%2010.6977%206.49219%2016.0018%206.49219C16.9655%206.49219%2017.8904%206.63554%2018.7686%206.89512V9.9946C17.9253%209.61104%2016.9889%209.39408%2016.0018%209.39408C12.3181%209.39408%209.32984%2012.3502%209.32984%2015.9998H9.32595ZM15.998%2020.0253C13.7519%2020.0253%2011.9295%2018.2237%2011.9295%2015.996C11.9295%2013.7682%2013.7519%2011.9666%2015.998%2011.9666C18.244%2011.9666%2020.0664%2013.7721%2020.0664%2015.996C20.0664%2018.2198%2018.244%2020.0253%2015.998%2020.0253ZM24.6984%2020.0253H21.2788C22.1454%2018.9095%2022.67%2017.5186%2022.67%2015.9998C22.67%2014.4811%2022.1454%2013.0863%2021.2749%2011.9705H24.6945C25.2735%2013.1948%2025.5999%2014.5586%2025.5999%2015.9998C25.5999%2017.4411%2025.2735%2018.8049%2024.6945%2020.0253'%20fill='%231B2735'/%3e%3c/svg%3e";

const WalletConnectConstants = {
  DEFAULT_RELAY_URL: "wss://relay.walletconnect.com",
  CONCORDIUM_ID_UNIVERSAL_LINK: "https://concordiumid.app/wc",
  DISCONNECT_REASON: {
    code: 6000,
    message: "User disconnected",
  },
  getDefaultMetadata: () => ({
    name: "Concordium Verification WebUI",
    description: "Concordium wallet integration for merchants",
    url: typeof window !== "undefined" ? window.location.origin : "",
    icons: [CONCORDIUM_ICON_DATA_URL],
  }),
  METHODS: {
    SIGN_AND_SEND_TRANSACTION: "sign_and_send_transaction",
    SIGN_MESSAGE: "sign_message",
    REQUEST_VERIFIABLE_PRESENTATION_V1: "request_verifiable_presentation_v1",
    REQUEST_VERIFIABLE_PRESENTATION: "request_verifiable_presentation",
  },
  ALL_METHODS: [
    "sign_and_send_transaction",
    "sign_message",
    "request_verifiable_presentation_v1",
    "request_verifiable_presentation",
  ],
  EVENTS: [
    "session_ping",
    "chain_changed",
    "accounts_changed",
    "account_disconnected",
    "session_event",
  ],
  CHAIN_IDS: {
    mainnet: ["ccd:9dd9ca4d19e9393877d2c44b70f89acb"],
    testnet: ["ccd:4221332d34e1694168c2a0c0b3fd0f27"],
  },
};

Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletConnectConstants = WalletConnectConstants;
exports.default = WalletConnectConstants;
