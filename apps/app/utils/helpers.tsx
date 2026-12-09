import { getTimeZones, TimeZone } from "@vvo/tzdb";
import assert from "assert";
import axios from "axios";
import { BigNumber as BigDecimal } from "bignumber.js";
import networkConfig from "config/networkConfig";
import { BigNumber as BigInteger, BigNumberish, ethers } from "ethers";
import { decodeContractCustomErrorData } from "lib/contracts";
import { VirtualMarket, VirtualMarketStateEnum as VirtualMarketEntityState } from "lib/graph";
import moment from "moment-timezone";
import { CID } from 'multiformats/cid';

import InfoModal from "components/shared/Modals/InfoModal";

import notify from "./notify";
import {
  ActivityType,
  LogType,
  NotificationResponseTypeI,
  OutcomeWithColorI,
  UserBrowser,
  VirtualMarketPlusOptionalBetCommitmentInfoI,
} from "./types.type";

declare global {
  interface Window {
    safari: any;
  }
}

export const INDEXDB_STORE_NAME = "GrotinzMarketdatabase";
export const INDEXDB_NAME = "Grotinz";
export const NEW_APP_VERSION = 5;

export const LINKS_PER_PAGE = 10;
export const NUMBER_OF_NOTIFICATIONS_PER_LOAD = 20;
export const UNSPECIFIED_ZERO = 0;
export const OPERATOR_ROLE = "OPERATOR_ROLE";

/** HTTP gateway for IPFS CIDs. Prefer IPFS_GATEWAY (e.g. Pinata); public gateways are rate-limited / CORS-blocked. */
export const getIpfsGatewayBase = (): string =>
  (process.env.IPFS_GATEWAY || "https://gateway.pinata.cloud").replace(/\/$/, "");

/** Convert ipfs://CID, bare CID, or gateway URL → gateway HTTP URL. */
export const ipfsHttpUrl = (hashOrUrl: string): string => {
  if (!hashOrUrl) return hashOrUrl;
  if (hashOrUrl.startsWith("http://") || hashOrUrl.startsWith("https://")) {
    const m = hashOrUrl.match(/\/ipfs\/([^/?#]+)/);
    if (m) return `${getIpfsGatewayBase()}/ipfs/${m[1]}`;
    return hashOrUrl;
  }
  const cid = hashOrUrl.startsWith("ipfs://") ? hashOrUrl.slice(7) : hashOrUrl;
  return `${getIpfsGatewayBase()}/ipfs/${cid}`;
};

export const extractIpfsHash = (hash: string, skip = true) => {

  const urlPattern = hash.match(/ipfs:\/\/|ipfs\/([a-zA-Z0-9]+)/); // E.g https://example.com/ipfs/QmUfDcdKugQeN44aaRsCnZxYQUVmzt9bo5HnuSMTz3psUA
  const hashFound = urlPattern ? urlPattern[1] : null;

  const ipfsPattern = hash.split("ipfs://"); // E.g ipfs://QmdYgCAeLprkaJTsDNjJbXDxdJbKRd6PanUa3oK9eiDGYu

  let ipfsHash = '';

  if (ipfsPattern.length === 2) ipfsHash = ipfsPattern[1];
  else if (hashFound) ipfsHash = hashFound;
  else ipfsHash = hash;

  if (skip) {
    return { base32Url: ipfsHttpUrl(ipfsHash), ipfsHash };
  }

  const v0 = CID.parse(ipfsHash);
  const base32 = v0.toV1().toString();
  // Prefer configured gateway over public dweb.link (often 429).
  const base32Url = ipfsHttpUrl(base32);

  return { base32Url, ipfsHash };
};

export const youtubeEmbed = (url: string): string | null => {
  const videoBrowserUrl = url.split("https://www.youtube.com/watch?v=");
  if (videoBrowserUrl.length === 2) {
    const embed = videoBrowserUrl[1].split("&index")[0].replace("&", "?");
    return `https://www.youtube.com/embed/${embed}`;
  }

  const videoUrl = url.split("https://youtu.be/");

  if (videoUrl.length === 2) {
    return `https://www.youtube.com/embed/${videoUrl[1]}`;
  }

  return null;
};

export const isNotificationRead = (notification: NotificationResponseTypeI, account: string) => {
  const isGeneralNotification =
    notification.activityType === ActivityType.IS_NEW_VIRTUALFLOOR ||
    notification.activityType === ActivityType.IS_POOL_SIZE;

  const isReadByAccount = notification.readUsers.split(",").indexOf(String(account)) !== -1;

  if (isGeneralNotification && isReadByAccount) return true;
  else if (notification.isRead && !isGeneralNotification) return true;
  else return false;
};

export const validateURL = (urlStr: string) => {
  const url = formatUrl(urlStr);

  const regex = /^(https?:\/\/)?(www\.)?[^\s/$.?#]+\.[^\s]*$/;
  return regex.test(url);
};

export const formatWithCommas = (number: number | string) => {
  const num = Number(number);

  if (isNaN(num)) {
    return '0';
  }

  return num.toLocaleString();
};

export const formatUrl = (url: string) => {
  let sourceUrl = String(url);
  if (String(url).split("https://")[0] === url && String(url).split("http://")[0] === url) {
    sourceUrl = `https://${url}`;
  }

  return sourceUrl;
};

type RoomEventValidationError = {
  instancePath?: string;
  keyword?: string;
  params?: Record<string, unknown>;
  message?: string;
};

export const formatRoomEventValidationErrors = (
  errors: RoomEventValidationError[] | null | undefined,
): string => {
  if (!errors?.length) {
    return "Please check your market details and try again.";
  }

  const formatPathError = (error: RoomEventValidationError): string => {
    const path = error.instancePath?.replace(/^\//, "") ?? "";
    const segments = path.split("/").filter(Boolean);

    if (path.startsWith("resultSources/") && path.endsWith("/url")) {
      const index = Number(segments[1]);
      const sourceNum = Number.isFinite(index) ? index + 1 : 1;
      if (error.keyword === "format") {
        return `Source #${sourceNum} URL must be a full link starting with https:// (e.g. https://coinmarketcap.com).`;
      }
      return `Source #${sourceNum} URL is invalid.`;
    }

    if (path.startsWith("resultSources/") && path.endsWith("/title")) {
      const index = Number(segments[1]);
      const sourceNum = Number.isFinite(index) ? index + 1 : 1;
      return `Source #${sourceNum} title is required.`;
    }

    if (path.startsWith("opponents/") && path.endsWith("/title")) {
      const index = Number(segments[1]);
      const opponentNum = Number.isFinite(index) ? index + 1 : 1;
      return `Opponent #${opponentNum} title is required.`;
    }

    const label = path.replace(/\//g, " → ") || "field";
    return `${label}: ${error.message ?? "invalid value"}`;
  };

  return formatPathError(errors[0]);
};


const blockedCountries = [
  { code: "IR", name: "Iran" },
  { code: "SY", name: "Syria" },
  { code: "CU", name: "Cuba" },
  { code: "KP", name: "North Korea" },
  { code: "UA-43", name: "Crimea Region (Ukraine)" },
  { code: "UA-14", name: "Donetsk Region (Ukraine)" },
  { code: "UA-12", name: "Luhansk Region (Ukraine)" },
  { code: "US", name: "United States" },
  { code: "FR", name: "France" },
  { code: "CA-ON", name: "Ontario (Canada)" },
  { code: "PL", name: "Poland" },
  { code: "TH", name: "Thailand" },
  { code: "TW", name: "Taiwan" },
  { code: "BE", name: "Belgium" },
];

export const blockedCountriesFormatted = blockedCountries.map(({ name }, i) =>
  i < blockedCountries.length - 2 ? `${name}, ` : i === blockedCountries.length - 2 ? `${name}, or ` : `${name}.`
);

export const isCountryBlocked = async () => {
  try {
    // Get the user's IP address
    const ipResponse = await axios.get("https://api.ipify.org/?format=json");
    const ipAddress = ipResponse.data.ip;

    // Get the user's country
    const locationResponse = await axios.get(`https://api.iplocation.net/?cmd=ip-country&ip=${ipAddress}`);
    const countryCode = locationResponse.data.country_code2;

    // Check if the country is blocked
    const blockedCountry = blockedCountries.find((country) => country.code === countryCode);
    return blockedCountry !== undefined;
  } catch (error) {
    notify(error);
    return false; // Assume country is not blocked if there's an error
  }
};

export const getQueryVariables = (isNewPage: number, page: number) => {
  const numPage = page - 1;
  const skip = isNewPage ? 0 : numPage * LINKS_PER_PAGE;
  const first = LINKS_PER_PAGE;
  return { first, skip };
};

export const getPoolSizeNotificationText = (value: number, link: string) => {
  if (value >= 250 && value < 1000) return { text: "Hot", id: `${link}250` };
  else if (value >= 1000 && value < 2500) return { text: "Mega", id: `${link}2500-0` };
  else if (value >= 2500 && value < 5000) return { text: "Mega", id: `${link}2500-1` };
  else if (value >= 5000) return { text: "Monster", id: `${link}5000` };
  else return null;
};

export const isTransactionMined = async (txnHash: string, provider: any) => {
  try {
    if (provider) {
      const pendingTx = await provider.getTransaction(txnHash);
      if (pendingTx && pendingTx.blockNumber) {
        return true;
      }
      return false;
    }
    return false;
  } catch (error: any) {
    notify(`Fetching pending transaction from localstorage failed with: ${error.toString()}`, LogType.ERROR);
  }
};

export const BASE10 = 10;
export const SIX_DECIMAL = 6;
export const ZERO = BigInteger.from(0);
export const ZERO_ADDRESS = ethers.constants.AddressZero;

export const toBase64 = (file: File) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

export const isProduction = process.env.NODE_ENV === "production";

export const getUniqueBet = (bets: VirtualMarketPlusOptionalBetCommitmentInfoI[]) => {
  const uniqueBets = bets.filter((a, i) => bets.findIndex((s) => a.virtualMarket.intId === s.virtualMarket.intId) === i);
  return uniqueBets;
};

export const getUniqueNotification = (notifications: NotificationResponseTypeI[]) => {
  const uniqueNotifications = notifications.filter((a, i) => notifications.findIndex((s) => a.id === s.id) === i);
  return uniqueNotifications;
};

export const getUserBrowser = () => {
  const userAgentString = navigator.userAgent;
  const matchChrome = userAgentString.indexOf("CriOS") > -1;
  const safariAgent = userAgentString.indexOf("Safari") > -1;
  const chromeAgent = userAgentString.indexOf("Chrome") > -1;

  if (safariAgent && matchChrome) return UserBrowser.IOS_CHROME;
  else if (safariAgent && !chromeAgent && !matchChrome) return UserBrowser.SAFARI;
  else return UserBrowser.OTHERS;
};

export const BET_PAGE_QUERY_STRING = "?action=new";

export const maybeExtractVfIntIdFromRouterAsPath = (routerAsPath: string): string | null => {
  try {
    const urlObj = new URL(`http://dummy${routerAsPath}`);
    
    // First try to extract from pathname: /m/{vfIntId} (clean path)
    const pathMatch = urlObj.pathname.match(/^\/m\/(?<vfIntId>\d+)$/);
    if (pathMatch && pathMatch.groups) {
      return pathMatch.groups.vfIntId;
    }
    
    // Fallback: try to extract from hash: #!/{vfIntId} (legacy hashbang support)
    const hash = urlObj.hash;
    const hashMatch = hash.match(/^#!\/(?<vfIntId>\d+)$/);
    if (hashMatch && hashMatch.groups) {
      return hashMatch.groups.vfIntId;
    }
    
    return null;
  } catch (e) {
    return null;
  }
};

export const sumNumbers = (values: number[]): number => {
  return values.reduce((a: number, b: number) => a + b, 0);
};

export const decimalNumber = (num: number | string, toFixed = true): string => {
  const strToNumber = Number(num);
  if (Number.isInteger(strToNumber)) return String(strToNumber);
  else {
    if (toFixed) return strToNumber.toFixed(2);
    else return String(strToNumber);
  }
};

export const localTime = (format: string, time: number | string) => {
  return moment.unix(Number(time)).format(format);
};

export const isValidURL = (str: string) => {
  const res = str.match(
    /((?:(?:http?|ftp)[s]*:\/\/)?[a-z0-9-%\/\&=?]+\.[a-z]{2,4}\/?([^\s<>\#%"\,\{\}\\|\\\^\[\]`]+)?)/gi
  );
  return res !== null;
};

export const maxInt = ethers.constants.MaxUint256;

export const validateAmountPrecision = (inputAmount: string, precision: number) => {
  let amount = inputAmount;
  if (inputAmount.indexOf(".") > 0) {
    const amountArr = inputAmount.split(".");
    const currentPrecision = amountArr[1].length == 1 ? 1 : precision;
    amount = `${amountArr[0]}.${amountArr[1].substring(0, currentPrecision)}`;
  }
  return amount;
};

export const convertNumToHexdecimal = (num: string | number) => {
  return num.toString(16);
};

export const indexToAlpha = (num: number) => {
  // ASCII value of first character
  const A = "A".charCodeAt(0);
  const numberToCharacter = (number: number) => {
    return String.fromCharCode(A + number);
  };
  return numberToCharacter(num);
};

export const isLocal = process.env.NETWORK_ID === "1337";

let timeAdjustment = 0;

if (isLocal) {
  const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
  const refreshTimeAdjustment = async () => {
    try {
      // Note: This is the only way of "squeezing" this Ganache-internal value out of Ganache
      // See https://github.com/trufflesuite/ganache/blob/v7.0.0-alpha.0/src/chains/ethereum/ethereum/src/blockchain.ts#L713
      timeAdjustment = await provider.send("evm_increaseTime", [0]);
    } catch {
      timeAdjustment = 0;
    }
    setTimeout(refreshTimeAdjustment, 1000);
  };
  refreshTimeAdjustment();
}

export const currentUnixTime = () => {
  return Math.floor(new Date().getTime() / 1000) + timeAdjustment;
};

export const calculateBeta = (tOpen: number, tClose: number, betaOpen: string): number => {
  const t = Math.max(tOpen, Math.min(Math.floor(Date.now() / 1000), tClose));
  return 1 + ((tClose - t) * (Number(betaOpen) - 1)) / (tClose - tOpen);
};

export const canCommit = (state: VirtualMarketEntityState, tClose: string): boolean => {
  return state !== VirtualMarketEntityState.Active_ResultNone && currentUnixTime() > Number(tClose);
};

// Convert an id from a decimal to an 0x- prefixed hexadecimal without leading zeros, as expected by the Graph
// e.g. 1067328996096714362023906902016 => 0xd78b9da503dd3940000000000
const toHexForGraphProtocol = (numeric: BigNumberish): string => {
  return BigInteger.from(numeric)
    .toHexString()
    .replace(/^0x0/, "0x") // Unlike ethers.js, Graph's toHex() drops leading 0, so we drop it too.
    .toLowerCase(); // Graph's toHex() outputs lower-case. ethers.js does too, but we make it explicit.
};

export const hexToNumber = (zeroXHexTokenId: string) => {
  return BigInteger.from(zeroXHexTokenId).toBigInt();
};

export const isInStandaloneMode = () => {
  // @ts-ignore
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone ||
    document.referrer.includes("android-app://")
  );
};

export const showError = (
  error: any
): {
  shortMessage: string | JSX.Element;
  longMessage: string;
  jsxMessage?: JSX.Element;
} => {
  if (
    error.code &&
    error.code === -32603 &&
    error.data &&
    error.data.code &&
    error.data.code === 3 &&
    error.data.message &&
    typeof error.data.message === "string" &&
    error.data.data &&
    typeof error.data.data === "string" &&
    /^0x/.test(error.data.data)
  ) {
    const message = error.data.message as string;
    const data = error.data.data as string;
    const decoded = decodeContractCustomErrorData(data);
    if (decoded) {
      return {
        shortMessage: `${message}: ${decoded.name}`,
        longMessage: `${message}: ${decoded.name}(${decoded.formattedArgs})`,
      };
    } else {
      return {
        shortMessage: `${message}: ${data}`,
        longMessage: `${message}: ${data}`,
      };
    }
  } else if (
    (error.message &&
      typeof error.message === "string" &&
      (error.message.includes("transaction underpriced") ||
        error.message.includes("[ethjs-query] while formatting outputs from RPC"))) ||
    (error.data &&
      error.data.message &&
      typeof error.data.message == "string" &&
      (error.data.message.includes("transaction underpriced") ||
        error.data.message.includes("[ethjs-query] while formatting outputs from RPC")))
  ) {
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage:
        "INCREASE GAS FEES. Steps: 1) Click EDIT on top of the MetaMask prompt. 2) Click on Show recommendations. 3) Choose HIGH. 4) Submit again.",
      longMessage: errorMsg,
    };
  } else if (
    (error.message && typeof error.message === "string" && error.message.includes("Already processing")) ||
    (error.data &&
      error.data.message &&
      typeof error.data.message == "string" &&
      error.data.message.includes("Already processing"))
  ) {
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage: "Please check your wallet, you have a pending connection.",
      longMessage: errorMsg,
    };
  } else if (
    (error.message && typeof error.message === "string" && error.message.includes("eth_requestAccounts")) ||
    (error.data &&
      error.data.message &&
      typeof error.data.message == "string" &&
      error.data.message.includes("eth_requestAccounts"))
  ) {
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage: "You have a pending connection, please check your wallet.",
      longMessage: errorMsg,
    };
  } else if (
    (error.message && typeof error.message === "string" && error.message.includes("rejected transaction")) ||
    (error.data &&
      error.data.message &&
      typeof error.data.message == "string" &&
      error.data.message.includes("rejected transaction"))
  ) {
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage: "User cancelled transaction.",
      longMessage: errorMsg,
    };
  } else if (
    (error.message && typeof error.message === "string" && error.message.includes("UNPREDICTABLE_GAS_LIMIT")) ||
    (error.data &&
      error.data.message &&
      typeof error.data.message == "string" &&
      error.data.message.includes("UNPREDICTABLE_GAS_LIMIT"))
  ) {
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage:
        "You wallet is unable to predict the gaslimit for this transaction. Please increase your gas fee to make this transaction. Follow this steps to increase your transaction fee on MetaMask:  1) Click EDIT on top of the Meta mask prompt. 2) Click on Show recommendations. 3) Choose HIGH. 4) Submit again.",
      longMessage: errorMsg,
    };
  } else {
    // Original code
    let errorMsg = error.message;
    if (error.data) {
      errorMsg = error.data.message;
    }
    return {
      shortMessage: errorMsg,
      longMessage: errorMsg,
    };
  }
};

export const convertNumToBigInt = (base: number, decimals: number, amount: string | number): BigInteger => {
  const bigDecimalAmount = new BigDecimal(base).pow(decimals).multipliedBy(amount);

  // We use toFixed instead of toString because we do not want exponential notation, e.g. 1e+21
  // bigDecimal amount should never have fractional part, because the input-component is already limiting the
  // decimal places according to the payment-token (e.g. max 6 decimals for USDT)
  // However, just in case, we pass toFixed(decimals=0) to ensure that intString is always without decimals.
  const intString = bigDecimalAmount.toFixed(0, BigDecimal.ROUND_DOWN);

  return BigInteger.from(intString);
};
export const SUBSCRIPTION_FILENAME = "subscriptionFile.json";

export const getNumberOfBetsPerPage = () => {
  let numberOfBetsPerPage = 1000;
  if (window.innerHeight > 1000) numberOfBetsPerPage = 20;

  return numberOfBetsPerPage;
};

export const SIXTY = 60;

export const polygonMainnet = 137;

export const polygonTestnet = 80001;

export const truncateText = (text: string, startChars: number, endChars?: number) => {
  const { length } = text;

  if (!startChars || length <= startChars || (endChars && length <= endChars)) return text;
  else if (startChars && !endChars) return `${text.substring(0, startChars)}...`;
  else if (startChars && endChars) {
    return `${text.substring(0, startChars)}...${text.substring(endChars)}`;
  }
};

export const shortenAddress = (text: string) => truncateText(text, 6, 38);

export const isTestModeActivated = () => {
  const urlSearchParams = new URLSearchParams(window.location.search);
  const { test } = Object.fromEntries(urlSearchParams.entries());
  return !!test && typeof test === "string" && (test === "true" || test === "yes" || test === "1");
};

// e.g. sum([1, 2, 3, 4]) => 10
const sum = (values: number[]): number => values.reduce((a, b) => a + b);

export const getCurrentUnixTimestampSeconds = () => moment().unix();

export const SECONDS_PER_DAY = moment.duration({ days: 1 }).asSeconds();
// e.g. zipArrays2(['a', 'b', 'c'], [1, 2, 3]) => [['a', 1], ['b', 2], ['c', 3]]
const zipArrays2 = <A, B>(aaa: ReadonlyArray<A>, bbb: ReadonlyArray<B>): ReadonlyArray<[A, B]> => {
  if (aaa.length === 0 || bbb.length === 0) return [];
  else {
    const [[a, ...aa], [b, ...bb]] = [aaa, bbb];
    return [[a, b], ...zipArrays2(aa, bb)];
  }
};

export const escapeHtmlSpecialChars = (unescaped: string): string =>
  unescaped.replace(/["'&<>]/g, (ch) => `&#${ch.codePointAt(0)};`);

export const html = (
  escapedTemplateStrings: TemplateStringsArray,
  ...unescapedValues: Pick<string, "toString">[]
): string => {
  assert(escapedTemplateStrings.length === unescapedValues.length + 1);
  const escapedValues = unescapedValues.map((unescapedValue) => escapeHtmlSpecialChars(unescapedValue.toString()));
  return zipArrays2(escapedTemplateStrings, [...escapedValues, ""])
    .map(([escapedTemplate, escapedValue]) => escapedTemplate + escapedValue)
    .join("");
};

export const escapeMarkdownSpecialChars = (unescaped: string): string => unescaped.replace(/(?=[\[\]()*_#<>])/g, "\\");

export const markdown = (
  escapedTemplateStrings: TemplateStringsArray,
  ...unescapedValues: Pick<string, "toString">[]
): string => {
  assert(escapedTemplateStrings.length === unescapedValues.length + 1);
  const escapedValues = unescapedValues.map((unescapedValue) => escapeMarkdownSpecialChars(unescapedValue.toString()));
  return zipArrays2(escapedTemplateStrings, [...escapedValues, ""])
    .map(([escapedTemplate, escapedValue]) => escapedTemplate + escapedValue)
    .join("");
};

export const capitalizeFirstLetter = (string: string) => {
  return `${string.charAt(0).toUpperCase() + string.slice(1)}`;
};

export const numMinDigits = (num: number, digitNum = 2) => {
  const convertedNum = num.toLocaleString("en-US", {
    minimumIntegerDigits: digitNum,
    useGrouping: false,
  });

  return convertedNum;
};

export const onEnterKey = (event: React.KeyboardEvent, cbFn: (e?: React.KeyboardEvent) => void) => {
  if (event.key === "Enter") cbFn(event);
};

export const isCorrectNetwork = (chainId?: number) => chainId === networkConfig.networkId;

export const allTimeZones = getTimeZones();

const addSeperator = (x: number | string) => {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const formatNumber = (x: number | string) => {
  const num = x.toString();
  const numIndex = num.indexOf(".");

  if (numIndex !== -1) {
    const numBeforeDecimals = addSeperator(num.substring(0, numIndex));
    const numAfterDecimals = num.substring(numIndex);

    return numBeforeDecimals + numAfterDecimals;
  }

  return addSeperator(x);
};

const detectedTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const localTimeZone: TimeZone = allTimeZones.filter((tz) => {
  if (!tz) return;
  return detectedTimeZone === tz.name || tz.group.includes(detectedTimeZone);
})[0];

export const defaultTimeZone: TimeZone = allTimeZones.filter((tz) => tz.group.includes("Europe/London"))[0];

export const toFixedIfNecessary = (value: string | number, hasInfoModal = true) => {
  if (!value) return;
  let numberOfDecimals = 0;
  if (String(value).split(".")[1]) numberOfDecimals = String(value).split(".")[1].length;

  if (numberOfDecimals > 2) {
    if (hasInfoModal) {
      return (
        <InfoModal text={String(value)} modalClassName="!w-fit">
          <>{parseFloat(String(value)).toFixed(2)}</>
        </InfoModal>
      );
    } else {
      return parseFloat(String(value)).toFixed(2);
    }
  } else return value;
};

export const base64ToUint8Array = (base64: any) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(b64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const getBetOptionPercentage = (betOption: OutcomeWithColorI, virtualMarket: VirtualMarket, isRound?: boolean) => {
  if (betOption && virtualMarket && new BigDecimal(betOption.totalSupply).gt(0)) {
    const startingPot = new BigDecimal(betOption.virtualMarket.bonusAmount);
    let sharedStartingPot = new BigDecimal(0);

    if (startingPot.gt(0)) {
      sharedStartingPot = startingPot.dividedBy(virtualMarket.outcomes.length);
    }
    const outcomeTotalSupply = new BigDecimal(betOption.totalSupply).plus(sharedStartingPot);
    const vfTotalSupply = new BigDecimal(betOption.virtualMarket.totalSupply);
    const bigDecimalPercentage = outcomeTotalSupply.div(vfTotalSupply).multipliedBy(new BigDecimal(100));
    if (isRound) return `${Math.round(Number(bigDecimalPercentage))}%`;
    return `${bigDecimalPercentage.toFixed(2)}%`;
  } else return "0%";
};

const helpers = {
  LINKS_PER_PAGE,
  UNSPECIFIED_ZERO,
  OPERATOR_ROLE,
  getQueryVariables,
  BASE10,
  SIX_DECIMAL,
  ZERO,
  ZERO_ADDRESS,
  getUniqueBet,
  BET_PAGE_QUERY_STRING,
  maybeExtractVfIntIdFromRouterAsPath,
  sumNumbers,
  decimalNumber,
  localTime,
  isValidURL,
  maxInt,
  validateAmountPrecision,
  convertNumToHexdecimal,
  indexToAlpha,
  currentUnixTime,
  calculateBeta,
  canCommit,
  toHexForGraphProtocol,
  hexToNumber,
  showError,
  isInStandaloneMode,
  convertNumToBigInt,
  getNumberOfBetsPerPage,
  polygonMainnet,
  polygonTestnet,
  truncateText,
  shortenAddress,
  isTestModeActivated,
  sum,
  getCurrentUnixTimestampSeconds,
  SECONDS_PER_DAY,
  zipArrays2,
  escapeHtmlSpecialChars,
  html,
  escapeMarkdownSpecialChars,
  markdown,
  capitalizeFirstLetter,
  numMinDigits,
  onEnterKey,
  isProduction,
  allTimeZones,
  localTimeZone,
  defaultTimeZone,
  getBetOptionPercentage,
  INDEXDB_NAME,
  INDEXDB_STORE_NAME,
  NEW_APP_VERSION,
};

export default helpers;
