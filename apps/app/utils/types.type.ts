import { ReactElement } from "react";

import { OutcomeI, VirtualMarketI } from "components/shared/Types.type";

export interface SubscriptionI {
  account: string;
  subscription: PushSubscription;
}

export enum ActivityType {
  IS_RESOLVABLE = "IS_RESOLVABLE",
  IS_CHALLENGED = "IS_CHALLENGED",
  IS_CHALLENGEABLE = "IS_CHALLENGEABLE",
  IS_WON = "IS_WON",
  IS_LOST = "IS_LOST",
  IS_CANCELLED = "IS_CANCELLED",
  IS_POOL_SIZE = "IS_POOL_SIZE",
  IS_NEW_VIRTUALFLOOR = "IS_NEW_VIRTUALFLOOR",
}

export interface AppNotificationI {
  notifications: NotificationResponseTypeI[];
  pageNumber: number;
  limit: number;
  hasMore: boolean;
  isModalClose: boolean;
}

export interface NotificationResponseTypeI {
  id: number;
  vmId: string;
  title: string;
  isRead: boolean;
  description: string;
  readUsers: string;
  notifiedUsers: string;
  activityType: ActivityType;
  createdAt: Date;
  account?: string;
}

export enum PlacedBetStatusEnum {
  WON,
  LOST,
  DRAW,
}

export enum TransferSymbolEnum {
  USDT = "USDT",
  WMATIC = "WMatic",
}

export interface BetCommitmentInfo {
  timeOfCommitment: number;
  amountCommitted: number;
  claimedBalance: number;
  optionSelected: string;
  commitmentOutcome: PlacedBetStatusEnum;
  committedBeforeTOpen: boolean;
  beta?: string;
}

export interface VirtualMarketPlusOptionalBetCommitmentInfoI {
  virtualMarket: VirtualMarketI;
  commitment: BetCommitmentInfo | null;
}


export interface AllSubcategoriesI {
  [key: string]: boolean;
}

export interface BetStatusI {
  [BetStatusEnum.LIVE]: boolean;
  [BetStatusEnum.AWAITING_RESULT]: boolean;
  [BetStatusEnum.CHALLENGE_PERIOD]: boolean;
  [BetStatusEnum.CANCELLED]: boolean;
  [BetStatusEnum.UNRESOLVED]: boolean;
  [BetStatusEnum.RESOLVED]: boolean;
}

export interface LooseObjectI {
  [key: string]: string | string[] | number | any;
}

export interface OrderI {
  by: string;
  direction: DirectionsEnum;
}

export enum DirectionsEnum {
  ASCEND = "asc",
  DESCEND = "desc",
}

export interface StatusMessage {
  show: boolean;
  type: string;
  message: string | ReactElement;
}

// ToDo: Better to compose outcome and color together into a structure,
// than to extend Outcome with color property... because if Graph adds a property named "color",
// this will collide.
export interface OutcomeWithColorI extends OutcomeI {
  color: string;
  polymarketTokenId?: string;
  polymarketPrice?: number;
}

export enum ImageContainers {
  NFT_STORAGE = "nft_storage",
  PINATA = "pinata",
  INFURA = "infura",
}

export interface IconI {
  className?: string;
  fill?: string;
}

export enum BetStatusEnum {
  CANCELLED = "cancelled",
  UNRESOLVED = "unresolved",
  AWAITING_RESULT = "awaitingResult",
  RESOLVED = "resolved",
  LIVE = "live",
  CHALLENGE_PERIOD = "challengePeriod",
}

export enum ShownFilteredBetStatusesEnum  {
  LIVE="live",
  CHALLENGE_PERIOD="challengePeriod",
  AWAITING_RESULT="awaitingResult",
  COMPLETED= "completed"
};

export enum UserBrowser {
  SAFARI = "safari",
  IOS_CHROME = "iosChrome",
  OTHERS = "others",
}

export enum LogType {
  LOG = "log",
  WARN = "warn",
  ERROR = "error",
}

export enum PWAInstallOutcomeEnum {
  ACCEPTED = "accepted",
  DISMISSED = "dismissed",
}

export enum WalletModalStagesEnum {
  CONNECT ,
  CONNECTING,
  FAILED,
  CONNECTED,
  TRANSACTIONS,
  TRANSFER,
}

export enum BetSectionsEnum {
  BET = "BET",
  SUMMARY = "SUMMARY",
  SOCIAL = "SOCIAL",
  SOURCES = "SOURCES",
}

export enum TimeObjEnum {
  DAYS = "days",
  HOURS = "hours",
  MINUTES = "minutes",
  SECONDS = "seconds",
}

export enum NumbersOfOpponentsEnum {
  SINGLE = "Single variable",
  TWO = "Two opponents",
  MULTIPLE = "Multiple opponents",
}

export enum BetDatesTypeEnum {
  T_OPEN = "tOpen",
  T_CLOSE = "tClose",
  T_RESOLVE = "tResolve",
}
