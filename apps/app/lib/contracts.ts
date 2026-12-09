export * from './generated/typechain-types';
export * from './helpers/sol-enums';
export type {
  VirtualMarketMetadataV1Struct,
  VirtualMarketMetadataV1Struct as RoomEventInfo,
  VirtualMarketCreationParamsStruct
};

import { BytesLike, ethers } from 'ethers';
import { Result } from 'ethers/lib/utils';
import { MarketOperationsManager__factory, MarketMetadataDecoder__factory } from './generated/typechain-types';
import type { EncodedVirtualMarketMetadataStruct, VirtualMarketCreationParamsStruct } from './generated/typechain-types/contracts/MarketOperationsManager';
import type { MarketCore } from './generated/typechain-types/contracts/MarketOperationsManager';
import type { VirtualMarketMetadataV1Struct } from './generated/typechain-types/contracts/helper/MarketMetadataDecoder';

export type BaseInitParamsStruct = MarketCore.BaseInitParamsStruct;

export const encodeVirtualMarketMetadata = (metadata: VirtualMarketMetadataV1Struct): EncodedVirtualMarketMetadataStruct => {
  const encodedWithSelector = MarketMetadataDecoder__factory.createInterface().encodeFunctionData('encodeVirtualMarketMetadataV1', [metadata]);
  const encoded = ethers.utils.hexDataSlice(encodedWithSelector, 4);
  return {
    version: ethers.utils.hexZeroPad('0x01', 32),
    data: encoded
  };
};

type DecodedContractCustomErrorData = {
  name: string;
  formattedArgs: string;
}

export const decodeContractCustomErrorData = (encodedErrorData: BytesLike): DecodedContractCustomErrorData | null => {
  const marketCreatorInterface = MarketOperationsManager__factory.createInterface();
  for (const errorFragment of Object.values(marketCreatorInterface.errors)) {
    let result: Result;
    try {
      result = marketCreatorInterface.decodeErrorResult(errorFragment, encodedErrorData);
    } catch (e: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
      if ('reason' in e && /^data signature does not match error/.test(e.reason)) {
        continue;
      } else {
        return null;
      }
    }
    const formattedArgs = Object.entries(result)
      .filter(([name]) => !/^\d+$/.test(name)) // filter out numeric keys
      .map(([name, value]) => `${name}=${value}`)
      .join(',');
    return {
      name: errorFragment.name,
      formattedArgs,
    };
  }
  return null;
};
