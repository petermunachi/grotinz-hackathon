import { expect } from "@jest/globals";

import { NATIVE_TOKEN } from "../utils/nativeAsset";
import {
  matchesPendingTxForAccount,
  nativeGasLabel,
  paymentSymbolText,
  paymentTokenLabel,
  shouldShowReconnectToast,
} from "../utils/walletNetwork";

describe("walletNetwork", () => {
  test("matchesPendingTxForAccount requires same chain and account", () => {
    const tx = { chainId: 5042002, account: "0xabc" };
    expect(matchesPendingTxForAccount(tx, 5042002, "0xabc")).toBe(true);
    expect(matchesPendingTxForAccount(tx, 5042002, "0xdef")).toBe(false);
    expect(matchesPendingTxForAccount(tx, undefined, "0xabc")).toBe(false);
  });

  test("shouldShowReconnectToast only when connected, wrong network, and switch error", () => {
    expect(
      shouldShowReconnectToast({ address: "0xabc", isRightNetwork: false, isError: true })
    ).toBe(true);
    expect(
      shouldShowReconnectToast({ address: "0xabc", isRightNetwork: true, isError: true })
    ).toBe(false);
    expect(
      shouldShowReconnectToast({ address: "0xabc", isRightNetwork: false, isError: false })
    ).toBe(false);
    expect(
      shouldShowReconnectToast({ address: undefined, isRightNetwork: false, isError: true })
    ).toBe(false);
  });

  test("labels distinguish native gas USDC from payment dummy USDC", () => {
    expect(nativeGasLabel()).toBe("USDC");
    expect(paymentTokenLabel("USDC")).toBe("USDC (Dummy)");
    expect(paymentTokenLabel()).toBe("USDC (Dummy)");
    expect(paymentTokenLabel("USDT")).toBe("USDT");
    expect(paymentTokenLabel("USDC", NATIVE_TOKEN)).toBe("USDC");
    expect(paymentTokenLabel("USD Coin (Dummy)", NATIVE_TOKEN)).toBe("USDC");
    expect(paymentSymbolText("USDC", NATIVE_TOKEN)).toBe("USDC");
    expect(paymentSymbolText("USDC", "0xabc")).toBe("USDC");
  });
});