import { expect } from "@jest/globals";

import { isNativePaymentToken, NATIVE_TOKEN, nativeMsgValue } from "../utils/nativeAsset";

describe("nativeAsset", () => {
  test("matches the payment sentinel case-insensitively", () => {
    expect(isNativePaymentToken(NATIVE_TOKEN)).toBe(true);
    expect(isNativePaymentToken(NATIVE_TOKEN.toLowerCase())).toBe(true);
    expect(isNativePaymentToken("0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE")).toBe(true);
  });

  test("rejects empty, missing, and ERC-20 addresses", () => {
    expect(isNativePaymentToken(undefined)).toBe(false);
    expect(isNativePaymentToken("")).toBe(false);
    expect(isNativePaymentToken("0x0000000000000000000000000000000000000000")).toBe(false);
    expect(isNativePaymentToken("0x982FEbF5895cb362c42F5A88B782Eca6cf20e3d3")).toBe(false);
  });

  test("nativeMsgValue is the positive amount only for the sentinel", () => {
    expect(nativeMsgValue(NATIVE_TOKEN, 100n)).toBe(100n);
    expect(nativeMsgValue(NATIVE_TOKEN.toLowerCase(), { toString: () => "42" })).toBe(42n);
    expect(nativeMsgValue(NATIVE_TOKEN, 0n)).toBeUndefined();
    expect(nativeMsgValue("0x982FEbF5895cb362c42F5A88B782Eca6cf20e3d3", 100n)).toBeUndefined();
    expect(nativeMsgValue(undefined, 100n)).toBeUndefined();
  });
});
