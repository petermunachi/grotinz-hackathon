import { ethers } from "ethers";

import type { EligibilityPassBundle } from "./types";
import { PASS_EXPIRY_BUFFER_SECONDS } from "./types";

type CacheEntry = EligibilityPassBundle;

const passByWallet = new Map<string, CacheEntry>();

function cacheKey(address: string): string {
  return ethers.utils.getAddress(address);
}

export function isPassExpired(pass: { deadline: number }, nowSec?: number): boolean {
  const now = nowSec ?? Math.floor(Date.now() / 1000);
  return pass.deadline <= now + PASS_EXPIRY_BUFFER_SECONDS;
}

export function getCachedPass(address: string): CacheEntry | undefined {
  const entry = passByWallet.get(cacheKey(address));
  if (!entry) {
    return undefined;
  }
  if (isPassExpired(entry.pass)) {
    passByWallet.delete(cacheKey(address));
    return undefined;
  }
  return entry;
}

export function setCachedPass(address: string, bundle: CacheEntry): void {
  passByWallet.set(cacheKey(address), bundle);
}

export function clearCachedPass(address: string): void {
  passByWallet.delete(cacheKey(address));
}

export function clearAllPassCache(): void {
  passByWallet.clear();
}