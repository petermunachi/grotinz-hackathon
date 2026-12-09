# Verified Hosts UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show a “Verified host” badge on market creator cards and profile headers when the wallet has an active subgraph `EligibilityStatus`, plus a self-only “Get verified” CTA on unverified profiles.

**Architecture:** Apollo `useQuery` against root `eligibilityStatus(id:)` (Approach 2). Shared presentational `VerifiedHostBadge` + thin hook `useHostEligibility`. No contracts/subgraph schema changes. Reuse `useEligibilityPass` for the profile CTA. Keep `isWalletEligibilityRegistered` for create/bet gating.

**Tech Stack:** Next.js pages router (`apps/app`), Apollo Client, wagmi, existing Tailwind utility classes, Jest for a pure helper.

## Global Constraints

- Design: `.ai/specs/2026-11-28-verified-hosts-ui-design.md` (approved)
- Verified = `eligibilityStatus` exists and `revoked === false`
- Subgraph id = **lowercase** ETH address
- Surfaces only: `UserProfileCard` + `ProfileHeader` / `UserProfile`
- Unverified others: show nothing; unverified self on profile: CTA only
- No CCD ownership / no verify-backend changes / no challenge-header banner
- Do not remove `lib/eligibility/fetchEligibilityStatus.ts`
- No commits unless the user explicitly asks
- Work inside submodule `apps/app` (nested git repo)

**Subgraph lag note:** `EligibilityStatus` is written on first gated on-chain tx (`EligibilityRegistered`). Market creators who already created under the registry already have it. After profile CTA, pass issuance alone may not create the entity until a create/bet/challenge; refetch after success, and if still missing keep CTA (do not invent a fake badge).

---

## File map

| File | Responsibility |
|------|----------------|
| `apps/app/graphql/queries.ts` | Export `ELIGIBILITY_STATUS` gql document |
| `apps/app/lib/eligibility/hostEligibility.ts` | Pure `isActiveHostEligibility(status)` helper |
| `apps/app/tests/hostEligibility.test.ts` | Jest unit tests for helper |
| `apps/app/hooks/useHostEligibility.ts` | Apollo query + derived `isVerifiedHost` / `loading` / `refetch` |
| `apps/app/components/eligibility/VerifiedHostBadge.tsx` | Chip UI |
| `apps/app/components/betPage/SPA/UserProfileCard.tsx` | Show badge when verified |
| `apps/app/components/profileUi/Profile/ProfileHeader.tsx` | Badge or (via props) CTA slot |
| `apps/app/components/profileUi/Profile/UserProfile.tsx` | Own-profile CTA + `useEligibilityPass` + `verifyGate` |

---

### Task 1: GraphQL query + pure helper (TDD)

**Files:**
- Modify: `apps/app/graphql/queries.ts`
- Create: `apps/app/lib/eligibility/hostEligibility.ts`
- Create: `apps/app/tests/hostEligibility.test.ts`

**Interfaces:**
- Produces: `ELIGIBILITY_STATUS` gql document
- Produces: `export type HostEligibilityStatus = { id: string; revoked: boolean; registeredAt?: string } | null | undefined`
- Produces: `export function isActiveHostEligibility(status: HostEligibilityStatus): boolean`

- [ ] **Step 1: Write failing Jest tests**

Create `apps/app/tests/hostEligibility.test.ts`:

```ts
import { isActiveHostEligibility } from "../lib/eligibility/hostEligibility";

describe("isActiveHostEligibility", () => {
  it("returns false for null/undefined", () => {
    expect(isActiveHostEligibility(null)).toBe(false);
    expect(isActiveHostEligibility(undefined)).toBe(false);
  });

  it("returns true when status exists and not revoked", () => {
    expect(
      isActiveHostEligibility({
        id: "0xabc",
        revoked: false,
        registeredAt: "1",
      }),
    ).toBe(true);
  });

  it("returns false when revoked", () => {
    expect(
      isActiveHostEligibility({
        id: "0xabc",
        revoked: true,
        registeredAt: "1",
      }),
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run (from repo root or `apps/app`):

```bash
pnpm --filter grotinz-app test -- tests/hostEligibility.test.ts
```

Expected: FAIL (module not found / cannot resolve `hostEligibility`)

- [ ] **Step 3: Add helper + GraphQL document**

Create `apps/app/lib/eligibility/hostEligibility.ts`:

```ts
export type HostEligibilityStatus = {
  id: string;
  revoked: boolean;
  registeredAt?: string;
} | null | undefined;

export function isActiveHostEligibility(
  status: HostEligibilityStatus,
): boolean {
  return Boolean(status && status.revoked === false);
}
```

Append to `apps/app/graphql/queries.ts` (near other eligibility-related exports if any; otherwise at end of imports section’s companion exports):

```ts
export const ELIGIBILITY_STATUS = gql`
  query EligibilityStatus($id: ID!) {
    eligibilityStatus(id: $id) {
      id
      revoked
      registeredAt
    }
  }
`;
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
pnpm --filter grotinz-app test -- tests/hostEligibility.test.ts
```

Expected: PASS (3 tests)

- [ ] **Step 5: Commit only if user asked**

```bash
# inside apps/app submodule, only if user requested a commit
git add graphql/queries.ts lib/eligibility/hostEligibility.ts tests/hostEligibility.test.ts
git commit -m "$(cat <<'EOF'
Add eligibility status query and host eligibility helper

EOF
)"
```

---

### Task 2: `useHostEligibility` hook + `VerifiedHostBadge`

**Files:**
- Create: `apps/app/hooks/useHostEligibility.ts`
- Create: `apps/app/components/eligibility/VerifiedHostBadge.tsx`

**Interfaces:**
- Consumes: `ELIGIBILITY_STATUS`, `isActiveHostEligibility`
- Produces: `useHostEligibility(address?: string | null) => { isVerifiedHost: boolean; loading: boolean; refetch: () => Promise<unknown> }`
- Produces: `VerifiedHostBadge` React component (no props required beyond optional `className?: string`)

- [ ] **Step 1: Implement hook**

Create `apps/app/hooks/useHostEligibility.ts`:

```ts
import { useQuery } from "@apollo/client";
import { useMemo } from "react";

import { ELIGIBILITY_STATUS } from "graphql/queries";
import { isActiveHostEligibility } from "lib/eligibility/hostEligibility";

type EligibilityStatusQueryData = {
  eligibilityStatus?: {
    id: string;
    revoked: boolean;
    registeredAt: string;
  } | null;
};

export function useHostEligibility(address?: string | null) {
  const id = address ? address.toLowerCase() : "";

  const { data, loading, error, refetch } = useQuery<EligibilityStatusQueryData>(
    ELIGIBILITY_STATUS,
    {
      variables: { id },
      skip: !id,
      fetchPolicy: "cache-and-network",
      errorPolicy: "ignore",
    },
  );

  const isVerifiedHost = useMemo(() => {
    if (error) return false;
    return isActiveHostEligibility(data?.eligibilityStatus);
  }, [data?.eligibilityStatus, error]);

  return {
    isVerifiedHost,
    loading: Boolean(id) && loading && data === undefined,
    refetch,
  };
}
```

- [ ] **Step 2: Implement badge**

Create `apps/app/components/eligibility/VerifiedHostBadge.tsx`:

```tsx
import React from "react";

type VerifiedHostBadgeProps = {
  className?: string;
};

const VerifiedHostBadge: React.FC<VerifiedHostBadgeProps> = ({
  className = "",
}) => {
  return (
    <span
      title="Verified via Concordium identity"
      className={`inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-800 ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3 w-3"
        aria-hidden
      >
        <path
          fillRule="evenodd"
          d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
          clipRule="evenodd"
        />
      </svg>
      Verified host
    </span>
  );
};

export default VerifiedHostBadge;
```

- [ ] **Step 3: Smoke-check TypeScript compile of new files**

```bash
pnpm --filter grotinz-app exec tsc --noEmit --pretty false 2>&1 | head -n 40
```

Expected: no errors referencing `useHostEligibility` / `VerifiedHostBadge` (ignore pre-existing unrelated errors if any; fix ones you introduced)

- [ ] **Step 4: Commit only if user asked**

```bash
git add hooks/useHostEligibility.ts components/eligibility/VerifiedHostBadge.tsx
git commit -m "$(cat <<'EOF'
Add useHostEligibility hook and VerifiedHostBadge

EOF
)"
```

---

### Task 3: Market page — `UserProfileCard`

**Files:**
- Modify: `apps/app/components/betPage/SPA/UserProfileCard.tsx`

**Interfaces:**
- Consumes: `useHostEligibility(address)`, `VerifiedHostBadge`
- Produces: chip next to display name when `isVerifiedHost`; nothing while loading or unverified

- [ ] **Step 1: Wire hook + badge into `UserProfileCard`**

In `UserProfileCard.tsx`:

1. Import:

```ts
import VerifiedHostBadge from "components/eligibility/VerifiedHostBadge";
import { useHostEligibility } from "hooks/useHostEligibility";
```

2. Inside the component (after `address` is known):

```ts
const { isVerifiedHost } = useHostEligibility(address);
```

3. Replace the display-name block so the badge sits next to the name:

```tsx
<div className="flex-1 min-w-0">
  <div className="flex flex-wrap items-center gap-2">
    <h3 className="text-base font-bold text-gray-900">{displayName}</h3>
    {isVerifiedHost ? <VerifiedHostBadge /> : null}
  </div>
</div>
```

Do **not** show an unverified label. Do **not** show CTA on market card.

- [ ] **Step 2: Manual check on running dev app**

With `pnpm --filter grotinz-app dev` already running:

1. Open a market whose creator has registered eligibility → expect “Verified host” chip on the creator card.
2. Open a market whose creator has never registered → expect no chip.

- [ ] **Step 3: Commit only if user asked**

```bash
git add components/betPage/SPA/UserProfileCard.tsx
git commit -m "$(cat <<'EOF'
Show Verified host badge on market creator card

EOF
)"
```

---

### Task 4: Profile page — badge + own-profile CTA

**Files:**
- Modify: `apps/app/components/profileUi/Profile/ProfileHeader.tsx`
- Modify: `apps/app/components/profileUi/Profile/UserProfile.tsx`

**Interfaces:**
- Consumes: `useHostEligibility`, `VerifiedHostBadge`, `useEligibilityPass`, `useAccount` (wagmi)
- Produces: badge when verified; when `isOwnProfile && !isVerifiedHost`, “Get verified” button that calls `ensurePass`; render `verifyGate` from `UserProfile`; on success call `refetch`

- [ ] **Step 1: Extend `ProfileHeader` props**

Update `ProfileHeader.tsx` to accept optional verification UI props (keep presentational; parent owns gate):

```tsx
interface ProfileHeaderProps {
  address?: string;
  isMobile?: boolean;
  isVerifiedHost?: boolean;
  showGetVerifiedCta?: boolean;
  onGetVerified?: () => void;
  getVerifiedBusy?: boolean;
}
```

Under the `<h1>…address…</h1>` block, add:

```tsx
{(isVerifiedHost || showGetVerifiedCta) && (
  <div className={`${isMobile ? "mt-2" : "mt-3"} flex flex-wrap items-center gap-2`}>
    {isVerifiedHost ? <VerifiedHostBadge /> : null}
    {!isVerifiedHost && showGetVerifiedCta ? (
      <button
        type="button"
        onClick={onGetVerified}
        disabled={getVerifiedBusy}
        className="px-3 py-1.5 rounded-full border border-gray-300 bg-white text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
      >
        {getVerifiedBusy ? "Verifying…" : "Get verified"}
      </button>
    ) : null}
  </div>
)}
```

Import `VerifiedHostBadge` at top of file.

- [ ] **Step 2: Wire `UserProfile`**

Near top of `UserProfile` component body (where `address` prop/state exists):

```tsx
import { useAccount } from "wagmi";
import { useCallback, useState } from "react"; // merge with existing react imports
import { useEligibilityPass } from "hooks/useEligibilityPass";
import { useHostEligibility } from "hooks/useHostEligibility";

// inside component:
const { address: connectedAddress } = useAccount();
const { isVerifiedHost, refetch: refetchHostEligibility } =
  useHostEligibility(address);
const { ensurePass, verifyGate } = useEligibilityPass();
const [getVerifiedBusy, setGetVerifiedBusy] = useState(false);

const isOwnProfile = Boolean(
  address &&
    connectedAddress &&
    address.toLowerCase() === connectedAddress.toLowerCase(),
);

const handleGetVerified = useCallback(async () => {
  setGetVerifiedBusy(true);
  try {
    await ensurePass();
    await refetchHostEligibility();
    // Subgraph may lag after first on-chain register; soft retries for demo
    for (let i = 0; i < 3; i += 1) {
      await new Promise((r) => setTimeout(r, 2000));
      const result = await refetchHostEligibility();
      const status = result.data?.eligibilityStatus;
      if (status && status.revoked === false) break;
    }
  } catch {
    // User cancelled or verify failed — leave CTA visible
  } finally {
    setGetVerifiedBusy(false);
  }
}, [ensurePass, refetchHostEligibility]);
```

Update the header render:

```tsx
<ProfileHeader
  address={address}
  isMobile={isMobile}
  isVerifiedHost={isVerifiedHost}
  showGetVerifiedCta={isOwnProfile && !isVerifiedHost}
  onGetVerified={handleGetVerified}
  getVerifiedBusy={getVerifiedBusy}
/>
{verifyGate}
```

Place `{verifyGate}` as a sibling under the same parent `div` as `ProfileHeader` (not inside the header).

**Important:** `ensurePass` resolves when Concordium+SIWE succeed (pass issued). Badge appears only after subgraph has `EligibilityStatus` (usually after a gated tx). Soft retries are best-effort; if still missing, CTA remains — do not fake verified.

- [ ] **Step 3: Manual checks**

1. Own verified profile → chip, no CTA  
2. Own unverified profile → “Get verified” opens gate  
3. Other unverified profile → neither chip nor CTA  
4. Market page still shows chip for verified creators

- [ ] **Step 4: Commit only if user asked**

```bash
git add components/profileUi/Profile/ProfileHeader.tsx components/profileUi/Profile/UserProfile.tsx
git commit -m "$(cat <<'EOF'
Add verified host badge and get-verified CTA on profile

EOF
)"
```

---

### Task 5: Lint + codegen + design checklist

**Files:**
- Possibly regenerated: `apps/app/lib/generated/graphql.ts` (if codegen runs)

- [ ] **Step 1: Run GraphQL codegen**

```bash
pnpm --filter grotinz-app exec graphql-codegen --config ./graphql/codegen.yml
```

Expected: success (or no-op if operations already typed loosely). If codegen fails on missing schema introspection, skip and keep manual types on the hook — app already uses many hand-typed `useQuery` results.

- [ ] **Step 2: Lint**

```bash
pnpm --filter grotinz-app lint
```

Expected: no new errors in touched files. Fix any you introduced.

- [ ] **Step 3: Re-run unit tests**

```bash
pnpm --filter grotinz-app test -- tests/hostEligibility.test.ts
```

Expected: PASS

- [ ] **Step 4: Spec coverage checklist (mark done in PR/notes)**

- [x] Approach A meaning (EligibilityStatus active)  
- [x] Approach 2 Apollo query (not fetch helper on these surfaces)  
- [x] Market `UserProfileCard` chip  
- [x] Profile chip  
- [x] Own-profile CTA → existing gate  
- [x] Unverified others: nothing  
- [x] Keep `isWalletEligibilityRegistered`  
- [x] No CCD ownership / no contracts change  

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|------------------|------|
| `VerifiedHostBadge` | Task 2 |
| Apollo `eligibilityStatus` query | Task 1–2 |
| Market card chip | Task 3 |
| Profile chip + own CTA | Task 4 |
| `useEligibilityPass` + verifyGate in parent | Task 4 |
| Refetch after verify | Task 4 |
| Out of scope respected | Global constraints |
| Jest helper test | Task 1 |
| Lint / manual verify | Task 3–5 |

No placeholders remaining. Types: `isVerifiedHost: boolean`, `refetch` from Apollo, `HostEligibilityStatus` / `isActiveHostEligibility` consistent across tasks.
