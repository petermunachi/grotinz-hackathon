# STPM → Grotinz In-Tree Rename Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scrub all in-tree `stpm` / `@stpm` / `STPM` identifiers to Grotinz equivalents (package, folder, imports, relayer, docs, specs).

**Architecture:** Mechanical rename with no compatibility shim. Move `apps/stpm-contracts` → `apps/grotinz-contracts`, rename the workspace package to `@grotinz/contracts`, then rewrite every consumer path/import/env/doc string. Refresh the pnpm lockfile last and gate on `rg` + typecheck.

**Tech Stack:** pnpm workspaces, Turborepo, Next.js 13 (`grotinz-app`), TypeScript path aliases, OpenZeppelin Relayer local stack.

## Global Constraints

- In-tree only — do **not** rename the checkout folder `stpm-monorepo` or git remotes.
- No `@stpm/contracts` shim / re-export left behind.
- Map `packages/stpm-contracts` (legacy doc paths) → `apps/grotinz-contracts`.
- Map `STPM_*` env keys → `GROTINZ_*`; `stpm-polygon` → `grotinz-polygon`; `stpm-webhook` → `grotinz-webhook`; `oz-relayer-stpm` → `oz-relayer-grotinz`.
- Do **not** change Arc addresses, Goldsky subgraph slugs, or on-chain bytecode.
- Leave unrelated dirty worktree changes alone unless they contain `stpm`.
- Final `rg` gate may ignore `docs/superpowers/**` (this rename’s design/plan only).
- Do **not** `git commit` unless the user explicitly asks (repo AGENTS.md / user commit rule). Mark commit steps skipped when not requested.
- Node 22.18.0; run package manager commands from repo root with pnpm.

**Spec:** `docs/superpowers/specs/2026-12-09-stpm-to-grotinz-rename-design.md`

## File structure (locked)

| Path | Responsibility after rename |
|------|-----------------------------|
| `apps/grotinz-contracts/` | Vendored ABIs/types package `@grotinz/contracts` |
| `apps/app/package.json`, `tsconfig.json`, `next.config.js` | Depend on / resolve `@grotinz/contracts` |
| `apps/app/**/*.ts(x)` listed below | Import from `@grotinz/contracts/*` |
| `scripts/seed-*.mjs` | ABI path under `apps/grotinz-contracts` |
| `infra/openzeppelin-relayer/**` | Grotinz-named relayer ids + `GROTINZ_*` env |
| `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE.md`, `.github/copilot-instructions.md`, `.ai/specs/**` | Docs/spec path + package names |

---

### Task 1: Rename contracts package folder and package name

**Files:**
- Move: `apps/stpm-contracts/` → `apps/grotinz-contracts/`
- Modify: `apps/grotinz-contracts/package.json`
- Modify: `apps/grotinz-contracts/README.md`

**Interfaces:**
- Consumes: existing vendored tree under `apps/stpm-contracts`
- Produces: workspace package name `@grotinz/contracts` at `apps/grotinz-contracts`

- [ ] **Step 1: Baseline failing gate (expect hits)**

Run from repo root:

```bash
rg -i 'stpm|@stpm' --glob '!node_modules/**' --glob '!.git/**' --glob '!docs/superpowers/**' -l
```

Expected: lists `apps/stpm-contracts` and many consumers (proves work remains).

- [ ] **Step 2: Move the folder with git**

```bash
git mv apps/stpm-contracts apps/grotinz-contracts
```

Expected: `apps/grotinz-contracts/package.json` exists; `apps/stpm-contracts` gone.

- [ ] **Step 3: Rename the package**

In `apps/grotinz-contracts/package.json`, set:

```json
"name": "@grotinz/contracts"
```

(keep all other fields unchanged).

In `apps/grotinz-contracts/README.md`, change the H1 from:

```markdown
# `@stpm/contracts` (bindings only)
```

to:

```markdown
# `@grotinz/contracts` (bindings only)
```

Also replace any remaining `@stpm/contracts` / `stpm-contracts` strings in that README with `@grotinz/contracts` / `grotinz-contracts`.

- [ ] **Step 4: Verify package name**

```bash
node -p "require('./apps/grotinz-contracts/package.json').name"
```

Expected: `@grotinz/contracts`

- [ ] **Step 5: Commit**

Skip unless the user explicitly asked to commit.

---

### Task 2: Wire the app to `@grotinz/contracts`

**Files:**
- Modify: `apps/app/package.json` (dependency key)
- Modify: `apps/app/tsconfig.json` (paths)
- Modify: `apps/app/next.config.js` (`transpilePackages`)
- Modify: `apps/app/Dockerfile` (comment)
- Modify: `apps/app/AGENTS.md`
- Modify imports in:
  - `apps/app/web3Api/platformContract.ts`
  - `apps/app/web3Api/naviContract.ts`
  - `apps/app/utils/naviConsolation.ts`
  - `apps/app/hooks/useMarketFeeConfig.ts`
  - `apps/app/hooks/useCreatorLockStatus.ts`
  - `apps/app/components/createBetPage/ducks/index.tsx`
  - `apps/app/components/createBetPage/Main/make-prediction/ReviewDetails/BetReviewDetails.tsx`

**Interfaces:**
- Consumes: `@grotinz/contracts` package from Task 1
- Produces: app resolves `@grotinz/contracts/contracts|graph|metadata`

- [ ] **Step 1: Update dependency key**

In `apps/app/package.json`, replace:

```json
"@stpm/contracts": "workspace:*"
```

with:

```json
"@grotinz/contracts": "workspace:*"
```

- [ ] **Step 2: Update tsconfig paths**

In `apps/app/tsconfig.json`, replace the three path entries so they read:

```json
"@grotinz/contracts/contracts": [
  "node_modules/@grotinz/contracts/lib/contracts.ts"
],
"@grotinz/contracts/graph": [
  "node_modules/@grotinz/contracts/lib/graph.ts"
],
"@grotinz/contracts/metadata": [
  "node_modules/@grotinz/contracts/lib/metadata.ts"
]
```

- [ ] **Step 3: Update Next transpile list**

In `apps/app/next.config.js`, change:

```js
transpilePackages: ["@stpm/contracts", "@concordium/verification-web-ui"],
```

to:

```js
transpilePackages: ["@grotinz/contracts", "@concordium/verification-web-ui"],
```

- [ ] **Step 4: Rewrite app imports**

From repo root, run a targeted replace on the import sites (do not touch `messages.ts` / `.po` yet):

```bash
perl -pi -e 's/@stpm\/contracts/@grotinz\/contracts/g' \
  apps/app/web3Api/platformContract.ts \
  apps/app/web3Api/naviContract.ts \
  apps/app/utils/naviConsolation.ts \
  apps/app/hooks/useMarketFeeConfig.ts \
  apps/app/hooks/useCreatorLockStatus.ts \
  apps/app/components/createBetPage/ducks/index.tsx \
  apps/app/components/createBetPage/Main/make-prediction/ReviewDetails/BetReviewDetails.tsx
```

- [ ] **Step 5: Dockerfile + app AGENTS**

In `apps/app/Dockerfile` line 3, change `stpm-app` → `grotinz-app`.

In `apps/app/AGENTS.md`, replace `@stpm/contracts` → `@grotinz/contracts` and `apps/stpm-contracts` → `apps/grotinz-contracts`.

- [ ] **Step 6: Verify no `@stpm` left under apps/app (except locales)**

```bash
rg '@stpm|stpm-contracts|stpm-app' apps/app --glob '!**/locales/**' --glob '!**/node_modules/**'
```

Expected: no matches.

- [ ] **Step 7: Commit**

Skip unless the user explicitly asked to commit.

---

### Task 3: Scripts, resolver path hints, infra/start.sh

**Files:**
- Modify: `scripts/seed-lobby-markets.mjs`
- Modify: `scripts/seed-live-markets-with-images.mjs`
- Modify: `apps/resolver-agent/registry/registerAgent.ts`
- Modify: `infra/start.sh`

**Interfaces:**
- Consumes: `apps/grotinz-contracts/generated/abi/...`
- Produces: scripts/agents reference Grotinz paths only

- [ ] **Step 1: Seed scripts**

In both seed scripts, replace:

- comment/`@stpm/contracts` → `@grotinz/contracts`
- path `apps/stpm-contracts/...` → `apps/grotinz-contracts/...`

Concrete ABI path after edit:

```js
path.join(root, "apps/grotinz-contracts/generated/abi/MarketOperationsManager.json")
```

- [ ] **Step 2: Resolver registerAgent**

In `apps/resolver-agent/registry/registerAgent.ts`:

- Comment line mentioning `packages/stpm-contracts/platform/.env.arc` → `apps/grotinz-contracts/platform/.env.arc` (or note bindings-only tree has no platform `.env.arc`; prefer documenting `apps/resolver-agent/.env` as primary and remove the dead `packages/stpm-contracts/...` candidate if the path does not exist after rename).

Update the `candidates` array entry from:

```ts
resolve(__dirname, "../../../packages/stpm-contracts/platform/.env.arc"),
```

to (bindings-only publish tree — keep a sensible optional fallback under the renamed app if present, else drop it):

```ts
resolve(__dirname, "../../../apps/grotinz-contracts/platform/.env.arc"),
```

and update the file header comment to match.

- [ ] **Step 3: infra/start.sh**

Replace:

```bash
cd packages/stpm-contracts/platform
```

with:

```bash
cd apps/grotinz-contracts/platform
```

(If that directory does not exist in the bindings-only tree, leave a comment that Solidity platform scripts are omitted from the hackathon snapshot — but still remove the `stpm` string.)

- [ ] **Step 4: Verify**

```bash
rg -i 'stpm|@stpm' scripts apps/resolver-agent/registry/registerAgent.ts infra/start.sh
```

Expected: no matches.

- [ ] **Step 5: Commit**

Skip unless the user explicitly asked to commit.

---

### Task 4: OpenZeppelin relayer scrub

**Files:**
- Modify: `infra/openzeppelin-relayer/config/config.json`
- Modify: `infra/openzeppelin-relayer/.env.example`
- Modify: `infra/openzeppelin-relayer/setup.sh`
- Modify: `infra/openzeppelin-relayer/sync-whitelist.sh`
- Modify: `infra/openzeppelin-relayer/README.md`

**Interfaces:**
- Consumes: none from earlier tasks
- Produces: relayer id `grotinz-polygon`, notification `grotinz-webhook`, env `GROTINZ_*`

- [ ] **Step 1: Rewrite config.json**

Set `config/config.json` to:

```json
{
  "relayers": [
    {
      "id": "grotinz-polygon",
      "name": "Grotinz Polygon",
      "network": "polygon",
      "paused": false,
      "notification_id": "grotinz-webhook",
      "signer_id": "local-dev-signer",
      "network_type": "evm",
      "policies": {
        "eip1559_pricing": true,
        "gas_limit_estimation": true,
        "gas_price_cap": 500000000000,
        "min_balance": 100000000000000000
      }
    }
  ],
  "notifications": [
    {
      "id": "grotinz-webhook",
      "type": "webhook",
      "url": "http://127.0.0.1:65534/grotinz-webhook",
      "signing_key": {
        "type": "env",
        "value": "WEBHOOK_SIGNING_KEY"
      }
    }
  ],
  "signers": [
    {
      "id": "local-dev-signer",
      "type": "local",
      "config": {
        "path": "config/keys/local-signer.json",
        "passphrase": {
          "type": "env",
          "value": "KEYSTORE_PASSPHRASE"
        }
      }
    }
  ],
  "networks": "./config/networks",
  "plugins": []
}
```

(Preserve any extra fields that already exist beyond the STPM-named ones; only the STPM-named ids/strings must change.)

- [ ] **Step 2: .env.example**

Replace:

```bash
STPM_PLATFORM_CONTRACT_ADDRESS=
STPM_PLATFORM_REFERRAL_CONTRACT_ADDRESS=
STPM_PAYMENT_TOKEN_ADDRESS=
```

with:

```bash
GROTINZ_PLATFORM_CONTRACT_ADDRESS=
GROTINZ_PLATFORM_REFERRAL_CONTRACT_ADDRESS=
GROTINZ_PAYMENT_TOKEN_ADDRESS=
```

and:

```bash
REDIS_KEY_PREFIX=oz-relayer-grotinz
```

Also rename any comment `# STPM contract allowlist` → `# Grotinz contract allowlist`.

- [ ] **Step 3: setup.sh + sync-whitelist.sh**

In `setup.sh`, replace every `STPM_PLATFORM_CONTRACT_ADDRESS` / `STPM_PLATFORM_REFERRAL_CONTRACT_ADDRESS` / `STPM_PAYMENT_TOKEN_ADDRESS` with the `GROTINZ_*` equivalents (both the shell variable names and `read_env_value` keys). Replace `stpm-polygon` in curl URLs with `grotinz-polygon`.

In `sync-whitelist.sh`:

```bash
RELAYER_ID="${OZ_RELAYER_ID:-grotinz-polygon}"
```

and update Python/`stpm-polygon` string comparisons and error text to `grotinz-polygon`. Replace narrative `STPM` in comments with `Grotinz`.

- [ ] **Step 4: README**

Replace narrative STPM → Grotinz, and:

```bash
GROTINZ_USE_OZ_RELAYER=true
NEXT_PUBLIC_GROTINZ_USE_OZ_RELAYER=true
OZ_RELAYER_ID=grotinz-polygon
```

Update curl examples and table rows that mention `stpm-polygon`.

- [ ] **Step 5: Verify**

```bash
rg -i 'stpm' infra/openzeppelin-relayer
```

Expected: no matches.

- [ ] **Step 6: Commit**

Skip unless the user explicitly asked to commit.

---

### Task 5: Root docs, copilot instructions, `.ai/specs`, locales

**Files:**
- Modify: `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/ARCHITECTURE.md`, `.github/copilot-instructions.md`
- Modify: all `.ai/specs/**` files that still mention STPM / stpm-contracts / `@stpm/contracts` (listed in discovery; currently ~15 files including `AGENTS.md`)
- Modify: obsolete locale entries in `apps/app/locales/en/messages.po` and `apps/app/locales/kr/messages.po` if `#~ msgid "STPM"` remains (optional cleanup so `rg` is clean)

**Interfaces:**
- Consumes: final path/package names from Tasks 1–4
- Produces: docs/specs describe `@grotinz/contracts` / `apps/grotinz-contracts` only

- [ ] **Step 1: Root + github docs**

Replace in each file:

| From | To |
|------|----|
| `apps/stpm-contracts` | `apps/grotinz-contracts` |
| `packages/stpm-contracts` | `apps/grotinz-contracts` |
| `@stpm/contracts` | `@grotinz/contracts` |
| bare narrative `STPM` (when meaning this product) | `Grotinz` |

Exact CLAUDE.md package bullet after edit:

```markdown
- **Packages**: `grotinz-app`, `@grotinz/verify-backend`, `@grotinz/resolver-agent`, `@grotinz/checker-agent`, `@grotinz/contracts` (bindings under `apps/grotinz-contracts`).
```

- [ ] **Step 2: Bulk scrub `.ai/specs`**

From repo root:

```bash
rg -l 'stpm|@stpm|STPM' .ai/specs | while read -r f; do
  perl -pi -e '
    s/packages\/stpm-contracts/apps\/grotinz-contracts/g;
    s/apps\/stpm-contracts/apps\/grotinz-contracts/g;
    s/@stpm\/contracts/@grotinz\/contracts/g;
    s/\bSTPM\b/Grotinz/g;
    s/\bstpm\b/grotinz/g;
  ' "$f"
done
```

Manually spot-check `.ai/specs/AGENTS.md` template still makes sense (package checklist should list `apps/grotinz-contracts`).

- [ ] **Step 3: Locale obsolete STPM**

If present, remove or rewrite obsolete entries:

```
#~ msgid "STPM"
#~ msgstr "STPM"
```

in `apps/app/locales/en/messages.po` and `apps/app/locales/kr/messages.po` (and regenerated `messages.ts` only if those strings appear as live keys — discovery showed obsolete `#~` only).

- [ ] **Step 4: Verify docs/specs**

```bash
rg -i 'stpm|@stpm' README.md AGENTS.md CLAUDE.md docs/ARCHITECTURE.md .github .ai/specs apps/app/locales
```

Expected: no matches.

- [ ] **Step 5: Commit**

Skip unless the user explicitly asked to commit.

---

### Task 6: Lockfile refresh + final verification

**Files:**
- Modify: `pnpm-lock.yaml` (via install)
- Verify: whole tree except `docs/superpowers/**`

**Interfaces:**
- Consumes: `@grotinz/contracts` workspace package + `apps/app` dependency
- Produces: lockfile `link:../grotinz-contracts`; green typecheck / clean `rg`

- [ ] **Step 1: Install**

```bash
pnpm install
```

Expected: success; lockfile references `@grotinz/contracts` → `link:../grotinz-contracts`.

- [ ] **Step 2: Confirm lockfile link**

```bash
rg -n '@grotinz/contracts|grotinz-contracts' pnpm-lock.yaml | head -20
rg -n '@stpm/contracts|stpm-contracts' pnpm-lock.yaml
```

Expected: first command shows links; second shows no matches.

- [ ] **Step 3: Typecheck app**

```bash
pnpm --filter grotinz-app typecheck
```

If `typecheck` script is missing, run:

```bash
pnpm --filter grotinz-app exec tsc --noEmit -p tsconfig.json
```

Expected: exit 0 (or only pre-existing errors unrelated to `@grotinz/contracts` resolution). Failure to resolve `@grotinz/contracts` is a hard fail — fix before continuing.

- [ ] **Step 4: Final scrub gate**

```bash
rg -i 'stpm|@stpm' --glob '!node_modules/**' --glob '!.git/**' --glob '!docs/superpowers/**' -l
```

Expected: **no output**.

- [ ] **Step 5: Commit**

Skip unless the user explicitly asked to commit. If they ask, stage rename + lockfile + docs together with message:

```text
Rename STPM contracts package and paths to Grotinz.
```

---

## Plan self-review

1. **Spec coverage:** Folder move, package rename, imports, relayer env/ids, docs, `.ai/specs`, lockfile, verification — each has a task. Checkout/remote rename correctly omitted.
2. **Placeholders:** None; commands and target strings are concrete.
3. **Consistency:** Everywhere uses `@grotinz/contracts` / `apps/grotinz-contracts` / `grotinz-polygon` / `GROTINZ_*`.
