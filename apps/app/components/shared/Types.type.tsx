import {
  Opponent,
  Outcome,
  OutcomeTimeslot,
  PaymentToken,
  PreparedClaim,
  ResultSource,
  User,
  UserOutcome,
  UserOutcomeTimeslot,
  UserVirtualMarket,
  VirtualMarket,
} from "lib/graph";

export type {
  Opponent as OpponentI,
  Outcome as OutcomeI,
  OutcomeTimeslot as OutcomeTimeslotI,
  PaymentToken as PaymentTokenI,
  PreparedClaim as PreparedClaimI,
  ResultSource as ResultSourceI,
  User as UserI,
  UserOutcome as UserOutcomeI,
  UserOutcomeTimeslot as UserOutcomeTimeSlotI,
  VirtualMarket as VirtualMarketI,
  UserVirtualMarket as UserVirtualMarketI,
};

export interface IndexableI {
  [key: string]: any;
}
