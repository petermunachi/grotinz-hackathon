// MarketDisplay.tsx
import React from 'react';
import { BetStateEnum } from 'utils/betState';
import { BetStatusEnum, PlacedBetStatusEnum } from 'utils/types.type';

import PredictionCard from './PredictionCard';
import PredictionListItem from './PredictionListItem';

export interface MarketProps {
  isList: boolean;
  title: string;
  category: string;
  opponents?: string[]; // image URLs (max 2)
  creationTimestamp?: number; // ms
  participants?: number;
  poolSize?: string;
  paymentToken?: string;
  dateCreated?: string;
  boost?: number | string;
  option?: string;
  stake?: number;
  potentialPayout?: string | number;
  betStatus?: BetStatusEnum;
  placedOutcome?: PlacedBetStatusEnum;
  txHash: string;
  isOwnedMarkets?: boolean;
  intId?: string;
  amountCommitted?: number;
  claimedBalance?: number;
  uiState?: BetStateEnum;
}

const MarketDisplay: React.FC<MarketProps> = (props) => {
  if (props.isList) {
    return <PredictionListItem {...props} />;
  }
  
  return <PredictionCard {...props} />;
};

export default MarketDisplay;