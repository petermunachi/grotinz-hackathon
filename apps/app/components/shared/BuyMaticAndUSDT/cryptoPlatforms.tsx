import { useLingui } from "@lingui/react/macro";

export interface CryptoPlatformI {
  title: string;
  url?: string;
  description: string[];
  modalTitle: string;
  imgSrc: string;
  imgAlt: string;
  isMagic?: boolean;
  mtpelerin?: boolean;
}

export function CryptoPlatforms(): CryptoPlatformI[] {
  const {t} = useLingui();
  
  return [
  {
    title: t`Mt Pelerin`,
    modalTitle: t`Buying USDT on Mt Pelerin`,
    description: [
      t`Choose from credit card or bank transfers to pay in fiat of choice.`,
      t`Click on USDT > select USDT on Polygon Network`,
      t`“Continue” to complete transaction.`,
    ],
    imgSrc: "/imgs/helpPage/mtPelerin-select-asset.webp",
    imgAlt: "mtPelerin-select-asset.webp",
    mtpelerin: true,
  },
  // {
  //   title: "Ramp",
  //   modalTitle: "Buying USDT on Ramp",
  //   url: "https://ramp.network/buy/?defaultAsset=MATIC_USDT",
  //   description: [
  //     "Choose your fiat payment currency of your choice.",
  //     "Click on USDT > select USDT on Polygon Network",
  //     "Enter your wallet address and click on “Confirm and Proceed” button.",
  //     "“Confirm” to complete transaction.",
  //   ],
  //   imgSrc: "/imgs/helpPage/ramp-select-asset.webp",
  //   imgAlt: "ramp-select-asset.webp",
  // },
  {
    title: t`Transak`,
    modalTitle: t`Buying USDT on Transak`,
    /* TODO: Changing the url to a matic usdt */
    url: "https://global.transak.com/?defaultCryptoCurrency=USDT",
    description: [
      t`Choose from Apple Pay, credit card or bank transfers to pay in fiat of choice.`,
      t`Click on USDT > All networks > Polygon to select Network.`,
      t`“Buy Now” to complete transaction`,
    ],
    imgSrc: "/imgs/helpPage/transak-select-asset.webp",
    imgAlt: "transak-select-asset.webp",
  },
  {
    title: t`Moonpay`,
    modalTitle: t`Buying USDT on Moonpay`,
    /* TODO: Changing the url to a matic usdt */
    url: "https://www.moonpay.com/buy/usdt",
    description: [
      t`Choose your fiat payment currency of your choice.`,
      t`Click on USDT > select USDT on Polygon Network`,
      t`“Continue” to complete transaction.`,
    ],
    imgSrc: "/imgs/helpPage/moonpay-select-asset.webp",
    imgAlt: "moonpay-select-asset.webp",
  },
  // {
  //   title: "Magic",
  //   modalTitle: "Buying USDT on Magic Fiat On-ramp",
  //   url: "",
  //   description: [
  //     "Connect your wallet using magic.",
  //     "Click on the Buy Icon > Click on Matic Icon",
  //     "Select Instant Bank Transfer > select USDT on Polygon Network",
  //     "“Continue” to complete transaction.",
  //   ],
  //   imgAlt: "magic-select-asset.webp",
  //   imgSrc: "/imgs/helpPage/magic-select-asset.webp",
  //   isMagic: true
  // },
];};
