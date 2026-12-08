# Wagmi + Arc Wallet Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Grotinz’s Arc wallet plumbing reliable: hot-fix `chain` crashes, bump wagmi/viem, use official `arcTestnet` (native USDC), MetaMask + WalletConnect only, fix false reconnect toasts, and label gas vs ERC-20 payment clearly.

**Architecture:** Config-centered refresh in `apps/app` only. Official viem `arcTestnet` is the chain source of truth; network gates prefer `useAccount().chainId` over `chain?.id`. ERC-20 MarketMockUSDC remains the payment token; native USDC is gas only until the separate native-payment design is implemented.

**Tech Stack:** Next.js 13 (pages), wagmi 2.x, viem 2.x, ethers v5 bridge (`connectors/ethers`), Jest, pnpm.

**Design doc:** `.ai/specs/2026-11-19-wagmi-arc-wallet-refresh-design.md`  
**Follow-up (do not implement here):** `.ai/specs/2026-11-19-native-payment-bond-design.md`

## Global Constraints

- Product network: **ARC testnet `5042002`** (localhost/polygon helpers may remain for local/dev env only).
- Connectors: **MetaMask + WalletConnect only** — remove Coinbase from config and connect UI.
- Prefer `useAccount().chainId` for network gates; do not require `chain` to be defined for “on Arc”.
- Native gas label: **USDC**; payment label: **USDC (Dummy)** (or payment-token symbol) — never conflate.
- No Solidity / subgraph / bot app changes in this plan.
- Do **not** commit unless the user explicitly asks; skip commit steps otherwise.
- Work inside submodule `apps/app`; parent pointer update only when asked.
- Package manager: pnpm; Node 22.18.0.
- Never commit secrets (`.env`, private keys).

---

## File structure (create / modify)

| Path | Responsibility |
|------|----------------|
| `apps/app/hooks/usePersistTxToast.tsx` | Hotfix `chainId` + store/compare `account` correctly |
| `apps/app/utils/walletNetwork.ts` | Pure helpers: pending-tx match, reconnect-toast predicate, gas/payment labels |
| `apps/app/tests/walletNetwork.test.ts` | Jest coverage for those helpers |
| `apps/app/utils/chains.ts` | Official `arcTestnet`; ARC native USDC in `CHAINS` + `addNetwork` |
| `apps/app/connectors/index.ts` | Official chain import; drop `coinbaseWallet` |
| `apps/app/utils/getWalletProviders.tsx` | Drop Coinbase provider entry |
| `apps/app/components/shared/ConnectWallet/ConnectWalletModal/Connect.tsx` | Remove Coinbase-only “Gas Free” UI |
| `apps/app/hooks/useAppNetwork.tsx` | Reconnect toast only when helper says so |
| Network-gate call sites (ConfirmButton, ConnectWallet, ActiveBet, etc.) | Prefer `chainId` |
| `apps/app/package.json` | Bump `wagmi` / `viem` to current 2.x |
| Payment/gas user-facing strings (bet/challenge copy touched in pass) | Distinct USDC labels |

---

### Task 1: Hotfix `usePersistTxToast` (`chainId` + `account`)

**Files:**
- Modify: `apps/app/hooks/usePersistTxToast.tsx`
- Test: exercised via Task 2 helper; manual smoke after this task

**Interfaces:**
- Consumes: `useAccount()` → `{ address, chainId }`; `PendingTransactionI { chainId, hash, message, account }`
- Produces: crash-free pending-tx toast persistence using `chainId` and `account`

- [ ] **Step 1: Confirm the bug**

Open `apps/app/hooks/usePersistTxToast.tsx`. Note: destructures `chainId` but still references `chain?.id`; `persistTxToast` stores `address` but history compares `pendingTx.account`.

- [ ] **Step 2: Apply the minimal fix**

Replace the hook body so all network comparisons use `chainId`, and pending txs use `account: address ?? ""`:

```tsx
import React, { useEffect } from "react";
import { FiExternalLink } from "react-icons/fi";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import networkConfig from "config/networkConfig";
import { useEthersProvider } from "connectors/ethers";
import { useAppDispatch, useAppSelector } from "redux/store";
import { lav2 } from "styles/colors";
import { CHAINS } from "utils/chains";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";

import { isCorrectNetwork, isTransactionMined } from "../utils/helpers";

const usePersistTxToast = () => {
  const { address, chainId } = useAccount();
  const provider = useEthersProvider();
  const { pendingTransactions } = useAppSelector((state) => state.webAppReducer, shallowEqual);

  const isRightNetwork = isCorrectNetwork(chainId);
  const dispatch = useAppDispatch();

  const getToastMessage = (message: string, hash: string) => (
    <div>
      {message}{" "}
      <a
        href={`${CHAINS[networkConfig.networkId].blockExplorerUrls}/tx/${hash}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-lav2"
      >
        Link
        <FiExternalLink color={lav2} size={15} />
      </a>
    </div>
  );

  const getPendingTxsHistory = () => {
    const txs = pendingTransactions.map((pendingTx) => {
      if (chainId === pendingTx.chainId && address === pendingTx.account) {
        return getToastMessage(pendingTx.message, pendingTx.hash);
      }
      return <></>;
    });
    return txs;
  };

  useEffect(() => {
    (async () => {
      if (provider && isRightNetwork) {
        const pendingTxs = [];
        for (const pendingTx of pendingTransactions) {
          if (chainId === pendingTx.chainId) {
            const isMinedTx = await isTransactionMined(pendingTx.hash, provider);
            if (!isMinedTx) pendingTxs.push(pendingTx);
          } else pendingTxs.push(pendingTx);
        }
        dispatch(webAppReducerActions.setPendingTransaction(pendingTxs));
      }
    })();
  }, [provider, chainId, isRightNetwork, pendingTransactions, dispatch]);

  const persistTxToast = (message: string, hash: string) => {
    dispatch(
      webAppReducerActions.setPendingTransaction([
        ...pendingTransactions,
        {
          message,
          hash,
          chainId: networkConfig.networkId,
          account: address ?? "",
        },
      ])
    );

    toast.info(getToastMessage(message, hash), {
      position: "top-right",
      autoClose: false,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  return { persistTxToast, getPendingTxsHistory };
};

export default usePersistTxToast;
```

- [ ] **Step 3: Manual smoke**

Run the app (`pnpm --filter grotinz-app dev`), connect on Arc, trigger a pending toast path / reload.  
Expected: **no** `ReferenceError: chain is not defined`.

- [ ] **Step 4: Commit** (only if user asked)

```bash
cd apps/app
git add hooks/usePersistTxToast.tsx
git commit -m "$(cat <<'EOF'
fix: use chainId in persist tx toast to stop ReferenceError

EOF
)"
```

---

### Task 2: Pure wallet-network helpers + Jest (TDD)

**Files:**
- Create: `apps/app/utils/walletNetwork.ts`
- Create: `apps/app/tests/walletNetwork.test.ts`

**Interfaces:**
- Produces:
  - `matchesPendingTxForAccount(tx: { chainId: number; account: string }, chainId: number | undefined, address: string | undefined): boolean`
  - `shouldShowReconnectToast(args: { address: string | undefined; isRightNetwork: boolean; isError: boolean }): boolean`
  - `nativeGasLabel(): string` → `"USDC"`
  - `paymentTokenLabel(symbol?: string): string` → `"USDC (Dummy)"` when symbol is USDC/undefined; otherwise `symbol`

- [ ] **Step 1: Write the failing tests**

```typescript
import { expect } from "@jest/globals";

import {
  matchesPendingTxForAccount,
  nativeGasLabel,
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
  });
});
```

- [ ] **Step 2: Run tests — expect FAIL**

```bash
pnpm --filter grotinz-app exec jest tests/walletNetwork.test.ts
```

Expected: FAIL (module `utils/walletNetwork` not found).

- [ ] **Step 3: Implement helpers**

```typescript
export function matchesPendingTxForAccount(
  tx: { chainId: number; account: string },
  chainId: number | undefined,
  address: string | undefined
): boolean {
  return chainId === tx.chainId && address === tx.account;
}

export function shouldShowReconnectToast(args: {
  address: string | undefined;
  isRightNetwork: boolean;
  isError: boolean;
}): boolean {
  return Boolean(args.address) && !args.isRightNetwork && args.isError;
}

export function nativeGasLabel(): string {
  return "USDC";
}

export function paymentTokenLabel(symbol?: string): string {
  if (!symbol || symbol.toUpperCase() === "USDC") {
    return "USDC (Dummy)";
  }
  return symbol;
}
```

- [ ] **Step 4: Run tests — expect PASS**

```bash
pnpm --filter grotinz-app exec jest tests/walletNetwork.test.ts
```

Expected: PASS.

- [ ] **Step 5: Optional — wire `matchesPendingTxForAccount` into `usePersistTxToast`**

In `getPendingTxsHistory`, replace the inline comparison with:

```typescript
import { matchesPendingTxForAccount } from "utils/walletNetwork";
// ...
if (matchesPendingTxForAccount(pendingTx, chainId, address)) {
```

- [ ] **Step 6: Commit** (only if user asked)

```bash
cd apps/app
git add utils/walletNetwork.ts tests/walletNetwork.test.ts hooks/usePersistTxToast.tsx
git commit -m "$(cat <<'EOF'
test: add walletNetwork helpers for Arc chainId and labels

EOF
)"
```

---

### Task 3: Official `arcTestnet` + ARC native USDC metadata

**Files:**
- Modify: `apps/app/utils/chains.ts`
- Modify: `apps/app/connectors/index.ts` (import path only if needed this task)

**Interfaces:**
- Produces: `CHAINS[5042002].nativeCurrency` with `{ name: "USDC", symbol: "USDC", decimals: 18 }`
- Produces: re-export or local alias of official `arcTestnet` from `viem/chains` (id `5042002`)
- Consumes: `NEXT_PUBLIC_ARC_RPC_URL` for RPC override where the app already overrides transports

- [ ] **Step 1: Replace custom `defineChain` with official chain**

In `apps/app/utils/chains.ts`:

1. Remove the local `export const arcTestnet = defineChain({...})` block (lines ~95–104 today).
2. Add:

```typescript
import { arcTestnet as viemArcTestnet } from "viem/chains";
import { defineChain } from "viem"; // keep only if still needed elsewhere; remove if unused

const ARC_RPC_URL = process.env.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.io";

/** Official viem Arc Testnet; RPC may be overridden via env in wagmi transports. */
export const arcTestnet = {
  ...viemArcTestnet,
  rpcUrls: {
    ...viemArcTestnet.rpcUrls,
    default: { http: [ARC_RPC_URL] },
  },
};
```

3. Add a shared currency constant near other currency exports:

```typescript
export const USDC_NATIVE = {
  name: "USDC",
  symbol: "USDC",
  decimals: 18,
};
```

4. In `addNetwork` for `id === 5042002`, set:

```typescript
nativeCurrency: {
  name: "USDC",
  symbol: "USDC",
  decimals: 18,
},
```

5. In `CHAINS[5042002]`, set `nativeCurrency: USDC_NATIVE` (not `ETH`). Keep `usdcAddress` as the **ERC-20 payment** address.

- [ ] **Step 2: Sanity-check official metadata**

```bash
pnpm --filter grotinz-app exec node -e "const {arcTestnet}=require('viem/chains'); console.log(arcTestnet.id, arcTestnet.nativeCurrency)"
```

Expected: `5042002 { name: 'USDC', symbol: 'USDC', decimals: 18 }`.

- [ ] **Step 3: Commit** (only if user asked)

```bash
cd apps/app
git add utils/chains.ts
git commit -m "$(cat <<'EOF'
fix: use official arcTestnet with native USDC metadata

EOF
)"
```

---

### Task 4: Drop Coinbase — connectors + provider list + UI

**Files:**
- Modify: `apps/app/connectors/index.ts`
- Modify: `apps/app/utils/getWalletProviders.tsx`
- Modify: `apps/app/components/shared/ConnectWallet/ConnectWalletModal/Connect.tsx`
- Modify: `apps/app/utils/chains.ts` (`SupportedWalletsT` — remove `"coinbaseWalletSDK"` if unused)
- Modify: `apps/app/components/createBetPage/Main/CreateBetConnectWallet/index.tsx` (keep enum keys if Record requires them, or narrow the Record)

**Interfaces:**
- Produces: wagmi `connectors: [metaMask(...), walletConnect(...)]` only
- Produces: `walletProviders` length 2 (MetaMask + WalletConnect)

- [ ] **Step 1: Update wagmi config**

In `apps/app/connectors/index.ts`:

- Import `arcTestnet` from `utils/chains` (already) — ensure it resolves to Task 3 export.
- Change import to:

```typescript
import { metaMask, walletConnect } from "wagmi/connectors";
```

- Delete the entire `coinbaseWallet({...})` entry from `connectors` array.

- [ ] **Step 2: Update provider list**

In `apps/app/utils/getWalletProviders.tsx`, remove the Coinbase object from `walletProviders` and remove the `CoinbaseWalletLogo` import.

Order remaining:

1. MetaMask  
2. WalletConnect  

- [ ] **Step 3: Simplify Connect button**

In `Connect.tsx`, remove `isCoinbaseWallet` branches and the “Gas Free” badge so the button is a plain MetaMask/WC row (icon + name + click).

- [ ] **Step 4: Smoke**

Connect modal should list only MetaMask and WalletConnect.

- [ ] **Step 5: Commit** (only if user asked)

```bash
cd apps/app
git add connectors/index.ts utils/getWalletProviders.tsx components/shared/ConnectWallet/ConnectWalletModal/Connect.tsx utils/chains.ts components/createBetPage/Main/CreateBetConnectWallet/index.tsx
git commit -m "$(cat <<'EOF'
refactor: remove Coinbase wallet; keep MetaMask and WalletConnect

EOF
)"
```

---

### Task 5: Prefer `chainId` on network gates

**Files (modify each to use `chainId` from `useAccount()`, not `chain?.id`, for “on correct network”):**
- `apps/app/components/betPage/shared/BettingBox/shared/ConfirmButton.tsx`
- `apps/app/components/shared/ConnectWallet/index.tsx`
- `apps/app/components/shared/ConnectWallet/ConnectWalletModal/Connected/index.tsx`
- `apps/app/components/shared/ConnectWallet/ConnectWalletModal/TransferUSDTModal.tsx`
- `apps/app/components/HelpPage/HelpPageConnectWallet.tsx`
- `apps/app/components/layouts/CreateBetPageLayout/Header.tsx`
- `apps/app/components/layouts/GlobalLayout/HelpLinkBox.tsx`
- `apps/app/components/layouts/GlobalLayout/Navbar/Desktop/index.tsx`
- `apps/app/components/layouts/GlobalLayout/Navbar/Mobile/MobileNavbarHeader.tsx`
- `apps/app/components/layouts/GlobalLayout/Navbar/Mobile/MobileNavbarFooter/WalletMobile.tsx`
- `apps/app/components/layouts/GlobalLayout/Navbar/shared/Menu/MenuDropDown.tsx`
- `apps/app/components/betPage/shared/BettingBox/ActiveBet/Body.tsx`
- `apps/app/components/betPage/SPA/ActiveBet.tsx`
- `apps/app/components/createBetPage/Main/make-prediction/ReviewDetails/BetReviewDetails.tsx`

**Interfaces:**
- Consumes: `const { address, chainId, isConnected, ... } = useAccount()`
- Pattern: `isCorrectNetwork(chainId)` or `chainId === networkConfig.networkId`
- Leave `useWagmiParams.tsx` Base paymaster logic on `chain?.id` / Base ids unless it breaks Arc builds (out of Arc product path)

- [ ] **Step 1: Grep remaining `chain?.id` network gates**

```bash
rg "chain\\?\\.id" apps/app --glob '*.{ts,tsx}'
```

- [ ] **Step 2: For each file in the list above**

Replace patterns like:

```typescript
const { address, chain, isConnected } = useAccount();
const isRightNetwork = chain?.id === networkConfig.networkId;
// or: address && chain?.id && isConnected
```

with:

```typescript
const { address, chainId, isConnected } = useAccount();
const isRightNetwork = isCorrectNetwork(chainId);
// connected-on-app-network:
Boolean(address && chainId && isConnected && isCorrectNetwork(chainId))
```

For `BetReviewDetails` / ActiveBet checks:

```typescript
if (chainId !== networkConfig.networkId) {
  throw new Error(`Please connect to ${CHAINS[networkConfig.networkId].chainName}.`);
}
```

Do **not** remove `chain` from `connectors/ethers.ts` — that adapter still needs the chain object when present.

- [ ] **Step 3: Typecheck**

```bash
pnpm --filter grotinz-app exec tsc --noEmit
```

Expected: no new errors from missing `chain` bindings.

- [ ] **Step 4: Commit** (only if user asked)

```bash
cd apps/app
git add components hooks
git commit -m "$(cat <<'EOF'
fix: prefer chainId for Arc network gates

EOF
)"
```

---

### Task 6: Fix false reconnect toast in `useAppNetwork`

**Files:**
- Modify: `apps/app/hooks/useAppNetwork.tsx`
- Consumes: `shouldShowReconnectToast` from `utils/walletNetwork.ts`

- [ ] **Step 1: Gate the reconnect toast**

Replace the effect that always toasts on `isError`:

```typescript
import { shouldShowReconnectToast } from "utils/walletNetwork";

useEffect(() => {
  if (
    shouldShowReconnectToast({
      address,
      isRightNetwork,
      isError,
    })
  ) {
    toast.info(`Please reconnect your wallet to ${CHAINS[networkConfig.networkId].chainName}`);
  }
}, [isRightNetwork, address, isError]);
```

Keep auto-`switchChain` when `address && !isRightNetwork && !isPending && !hasBeenPrompted`.

Ensure `isRightNetwork` uses `isCorrectNetwork(chainId)` (already true).

- [ ] **Step 2: Manual smoke**

1. MetaMask already on Arc → connect → **no** “Please reconnect…” toast.  
2. MetaMask on wrong chain → switch prompt appears.  
3. Reject switch → reconnect/info path only if still wrong-network + error.

- [ ] **Step 3: Commit** (only if user asked)

```bash
cd apps/app
git add hooks/useAppNetwork.tsx
git commit -m "$(cat <<'EOF'
fix: show Arc reconnect toast only on real switch failure

EOF
)"
```

---

### Task 7: Gas vs payment labels

**Files:**
- Modify user-facing strings that say bare `"USDC"` for **payment** / insufficient balance on bet/challenge flows, at minimum:
  - `apps/app/components/betPage/shared/BettingBox/ChallengeResult/Body.tsx` (`Insufficient USDC balance`, `Allow to use your USDC`)
  - Any navbar/native balance display that shows `CHAINS[id].nativeCurrency.symbol` (should become USDC via Task 3 automatically)
- Use helpers:

```typescript
import { nativeGasLabel, paymentTokenLabel } from "utils/walletNetwork";
```

**Interfaces:**
- Payment copy → `paymentTokenLabel("USDC")` → `"USDC (Dummy)"`
- Gas/native copy → `nativeGasLabel()` → `"USDC"`

- [ ] **Step 1: Update payment copy in ChallengeResult**

```typescript
setTitle(`Allow to use your ${paymentTokenLabel("USDC")}`);
// ...
return toast.error(`Insufficient ${paymentTokenLabel("USDC")} balance`);
```

- [ ] **Step 2: Grep remaining ambiguous payment copy**

```bash
rg "Insufficient USDC|Allow to use your USDC|USDC balance" apps/app/components --glob '*.{ts,tsx}'
```

Update payment contexts with `paymentTokenLabel`; leave native fee/gas contexts on `nativeGasLabel` / `CHAINS[...].nativeCurrency.symbol`.

- [ ] **Step 3: Re-run unit tests**

```bash
pnpm --filter grotinz-app exec jest tests/walletNetwork.test.ts
```

Expected: PASS.

- [ ] **Step 4: Commit** (only if user asked)

```bash
cd apps/app
git add components utils/walletNetwork.ts
git commit -m "$(cat <<'EOF'
fix: label ERC-20 payment USDC separately from native gas USDC

EOF
)"
```

---

### Task 8: Bump wagmi / viem

**Files:**
- Modify: `apps/app/package.json`
- Lockfile: monorepo root `pnpm-lock.yaml` (run install from repo root)

- [ ] **Step 1: Resolve current 2.x versions**

From monorepo root:

```bash
pnpm --filter grotinz-app add wagmi@latest viem@latest
```

Confirm `package.json` has concrete modern 2.x ranges (not leaving broken peer deps). Keep `@tanstack/react-query` compatible with wagmi peer range.

- [ ] **Step 2: Rebuild / typecheck**

```bash
pnpm --filter grotinz-app exec tsc --noEmit
pnpm --filter grotinz-app lint
```

Fix only breakages caused by the bump (connector API renames, etc.). Do not expand scope into RainbowKit.

- [ ] **Step 3: Manual smoke**

MetaMask + WalletConnect connect on Arc; switch network; one approve/bet path with dummy USDC.

- [ ] **Step 4: Commit** (only if user asked)

```bash
cd apps/app
git add package.json
# from monorepo root if lockfile lives there:
cd ../..
git add pnpm-lock.yaml apps/app
# Prefer committing inside apps/app submodule for package.json; lockfile may be parent — follow repo layout.
git -C apps/app commit -m "$(cat <<'EOF'
chore: bump wagmi and viem for Arc wallet refresh

EOF
)"
```

---

### Task 9: Final verification

- [ ] **Step 1: Automated**

```bash
pnpm --filter grotinz-app exec jest tests/walletNetwork.test.ts
pnpm --filter grotinz-app exec tsc --noEmit
pnpm --filter grotinz-app lint
```

- [ ] **Step 2: Manual checklist** (from design)

- [ ] No `ReferenceError: chain is not defined`
- [ ] Connected on Arc → no spurious reconnect toast
- [ ] Official Arc native currency metadata is USDC
- [ ] Connect UI: MetaMask + WalletConnect only
- [ ] Payment strings say USDC (Dummy); gas/native shows USDC
- [ ] Approve/bet still works with ERC-20 dummy USDC
- [ ] `5042002` still matches verify-backend / eligibility env

- [ ] **Step 3: Confirm native payment/bond remains unstarted**

No changes under `packages/stpm-contracts` for native `msg.value`. Follow-up doc stays design-only.

---

## Spec coverage self-review

| Design requirement | Task |
|--------------------|------|
| Hotfix `usePersistTxToast` | Task 1 |
| Prefer `chainId` network gates | Tasks 1, 5, 6 |
| Official `arcTestnet` + native USDC metadata | Task 3 |
| Drop Coinbase; MM + WC only | Task 4 |
| Wrong-network / reconnect UX | Task 6 |
| Gas vs payment labels | Tasks 2, 7 |
| Bump wagmi/viem | Task 8 |
| Verification / success criteria | Task 9 |
| Native payment/bond code | Explicitly excluded (follow-up doc only) |

## Placeholder scan

No TBD/TODO normative steps; helpers and file paths are concrete.

## Type consistency

- `PendingTransactionI.account` used consistently after Task 1.
- `shouldShowReconnectToast` / `paymentTokenLabel` / `nativeGasLabel` names match Tasks 2, 6, 7.
- Official chain id remains `5042002` everywhere.
