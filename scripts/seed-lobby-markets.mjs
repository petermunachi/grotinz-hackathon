/**
 * Seed Arc lobby with 10 listed markets:
 *   5 LIVE (long open) + 5 advanced into other demo states.
 *
 * Usage (repo root):
 *   node scripts/seed-lobby-markets.mjs
 *
 * Reads keys from apps/verify-backend/.env and apps/checker-agent/.env.checker-1
 * (never prints private keys).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { Wallet, providers, Contract, utils, BigNumber, constants } = require("ethers");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const NATIVE = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
const SOT_URL =
  process.env.DEMO_SOT_URL ||
  "https://gist.githubusercontent.com/petermunachi/1180dd0335242dbb08d112c33ffa09fc/raw/sot.json";
const GRAPHQL_URL =
  process.env.GRAPHQL_QUERIES_URL ||
  "https://api.goldsky.com/api/public/project_cm7d3dour87eb01rb8c44d386/subgraphs/grotinz-arc-testnet/1.1.4/gn";
const BET = utils.parseEther("0.01");
const CHALLENGE_BOND = utils.parseEther("100");
const UNSPECIFIED_DEADLINE = 0;

function loadEnv(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function randomVmId() {
  return BigNumber.from(utils.hexlify(utils.randomBytes(8))).shl(5 * 8);
}

function vmIdHex(vmId) {
  return utils.hexZeroPad(BigNumber.from(vmId).toHexString(), 32);
}

function policyIdBytes32(policyId) {
  if (/^0x[0-9a-fA-F]{64}$/.test(policyId)) return policyId;
  return utils.id(policyId);
}

/** Encode VirtualMarketMetadataV1 the same way @grotinz/contracts does. */
function encodeMetadata(metadata) {
  const decoderAbi = [
    "function encodeVirtualMarketMetadataV1((string,string,string,string,bool,(string,string)[],(string)[],(string,string)[],string,bytes))",
  ];
  const iface = new utils.Interface(decoderAbi);
  const encodedWithSelector = iface.encodeFunctionData("encodeVirtualMarketMetadataV1", [
    [
      metadata.category,
      metadata.subcategory,
      metadata.title,
      metadata.description,
      metadata.isListed,
      metadata.opponents.map((o) => [o.title, o.image]),
      metadata.outcomes.map((o) => [o.title]),
      metadata.resultSources.map((r) => [r.title, r.url]),
      metadata.discordChannelId,
      metadata.extraData,
    ],
  ]);
  return {
    version: utils.hexZeroPad("0x01", 32),
    data: utils.hexDataSlice(encodedWithSelector, 4),
  };
}

async function signPass(signer, verifyingContract, chainId, wallet, policyId) {
  const latest = await signer.provider.getBlock("latest");
  const pass = {
    wallet,
    deadline: latest.timestamp + 86400 * 30,
    policyId,
  };
  const domain = {
    name: "GrotinzEligibility",
    version: "1",
    chainId,
    verifyingContract,
  };
  const types = {
    EligibilityPass: [
      { name: "wallet", type: "address" },
      { name: "deadline", type: "uint256" },
      { name: "policyId", type: "bytes32" },
    ],
  };
  const signature = await signer._signTypedData(domain, types, pass);
  return { pass, signature };
}

async function waitUntil(provider, target, label) {
  for (;;) {
    const { timestamp } = await provider.getBlock("latest");
    const left = target - timestamp;
    if (left <= 0) {
      console.log(`[wait] ${label}: ready (chain=${timestamp})`);
      return;
    }
    const sleepSec = Math.min(Math.max(left, 5), 30);
    console.log(`[wait] ${label}: ${left}s left; sleep ${sleepSec}s`);
    await sleep(sleepSec * 1000);
  }
}

async function waitSubgraph(vmId, timeoutMs = 180000) {
  const candidates = [vmIdHex(vmId), BigNumber.from(vmId).toHexString(), BigNumber.from(vmId).toString()];
  const query = `query ($id: ID!) { virtualMarket(id: $id) { id title state tClose tResolve } }`;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    for (const id of candidates) {
      const res = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query, variables: { id } }),
      });
      const json = await res.json();
      const vm = json?.data?.virtualMarket;
      if (vm?.id) {
        console.log(`[subgraph] ${vm.title} state=${vm.state}`);
        return vm;
      }
    }
    await sleep(6000);
  }
  throw new Error(`subgraph timeout for vmId=${vmId.toString()}`);
}

function opponentImage(name, bg) {
  const label = encodeURIComponent(String(name).replace(/\s+/g, "+"));
  return `https://ui-avatars.com/api/?name=${label}&size=256&background=${bg}&color=fff&bold=true&format=png`;
}

function matchMeta(title, description, a, b) {
  return {
    category: "sports",
    subcategory: "football",
    title,
    description,
    isListed: true,
    opponents: [
      { title: a, image: opponentImage(a, "1d4ed8") },
      { title: b, image: opponentImage(b, "b91c1c") },
    ],
    outcomes: [{ title: a }, { title: b }],
    resultSources: [{ title: "Match report SoT", url: SOT_URL }],
    discordChannelId: "0",
    extraData: "0x",
  };
}

async function createMarket(mom, signer, chainId, policyId, meta, tOpen, tClose, tResolve) {
  const vmId = randomVmId();
  const params = {
    vmId,
    betaOpen_e18: utils.parseUnits("100", 18),
    totalFeeRate_e18: utils.parseUnits("0.0125", 18),
    tOpen,
    tClose,
    tResolve,
    nOutcomes: 2,
    paymentToken: NATIVE,
    bonusAmount: 0,
    optionalMinCommitmentAmount: 0,
    optionalMaxCommitmentAmount: 0,
    metadata: encodeMetadata(meta),
  };
  const { pass, signature } = await signPass(signer, mom.address, chainId, signer.address, policyId);
  const tx = await mom.createVirtualMarket(params, constants.AddressZero, pass, signature);
  const receipt = await tx.wait();
  console.log(`create "${meta.title}" vmId=${vmId.toString()} tx=${receipt.transactionHash}`);
  return { vmId, tOpen, tClose, tResolve, title: meta.title, createTx: receipt.transactionHash };
}

async function betBoth(mom, signer, chainId, policyId, vmId) {
  for (const outcomeIndex of [0, 1]) {
    const { pass, signature } = await signPass(signer, mom.address, chainId, signer.address, policyId);
    const tx = await mom.commitToVirtualMarket(
      vmId,
      outcomeIndex,
      BET,
      UNSPECIFIED_DEADLINE,
      constants.AddressZero,
      pass,
      signature,
      { value: BET },
    );
    await tx.wait();
  }
  console.log(`  bets both sides @ ${utils.formatEther(BET)} ETH each`);
}

async function betOne(mom, signer, chainId, policyId, vmId, outcomeIndex = 0) {
  const { pass, signature } = await signPass(signer, mom.address, chainId, signer.address, policyId);
  const tx = await mom.commitToVirtualMarket(
    vmId,
    outcomeIndex,
    BET,
    UNSPECIFIED_DEADLINE,
    constants.AddressZero,
    pass,
    signature,
    { value: BET },
  );
  await tx.wait();
  console.log(`  bet outcome ${outcomeIndex} only`);
}

async function main() {
  const vb = loadEnv(path.join(root, "apps/verify-backend/.env"));
  const app = loadEnv(path.join(root, "apps/app/.env"));
  const checker = loadEnv(path.join(root, "apps/checker-agent/.env.checker-1"));

  const pk = vb.ELIGIBILITY_SIGNER_PRIVATE_KEY;
  if (!pk) throw new Error("ELIGIBILITY_SIGNER_PRIVATE_KEY missing in verify-backend/.env");
  if (!checker.CHECKER_PRIVATE_KEY) throw new Error("CHECKER_PRIVATE_KEY missing in .env.checker-1");

  const rpc = app.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.io";
  const momAddress = app.PLATFORM_CONTRACT_ADDRESS || vb.ELIGIBILITY_VERIFYING_CONTRACT;
  const chainId = Number(vb.ELIGIBILITY_CHAIN_ID || app.NETWORK_ID || 5042002);
  const policyId = policyIdBytes32(vb.ELIGIBILITY_POLICY_ID || "grotinz-age18-denylist-v1");

  const abi = JSON.parse(
    fs.readFileSync(path.join(root, "apps/grotinz-contracts/generated/abi/MarketOperationsManager.json"), "utf8"),
  );
  const provider = new providers.JsonRpcProvider(rpc);
  const owner = new Wallet(pk, provider);
  const challenger = new Wallet(checker.CHECKER_PRIVATE_KEY, provider);
  const mom = new Contract(momAddress, abi, owner);

  console.log(`creator=${owner.address} bal=${utils.formatEther(await provider.getBalance(owner.address))} ETH`);
  console.log(`challenger=${challenger.address} bal=${utils.formatEther(await provider.getBalance(challenger.address))} ETH`);
  console.log(`mom=${momAddress}`);

  const liveSpecs = [
    ["Liverpool vs Man City — who wins?", "Liverpool", "Man City"],
    ["Real Madrid vs Barcelona — El Clasico", "Real Madrid", "Barcelona"],
    ["PSG vs Bayern — UCL knockout", "PSG", "Bayern"],
    ["Inter vs Milan — Derby della Madonnina", "Inter", "Milan"],
    ["Tottenham vs Newcastle — PL clash", "Tottenham", "Newcastle"],
  ];

  const shortSpecs = [
    { key: "closed_awaiting", title: "Demo CLOSED — Ajax vs PSV", a: "Ajax", b: "PSV" },
    { key: "resolvable_now", title: "Demo RESOLVABLE — Porto vs Benfica", a: "Porto", b: "Benfica" },
    { key: "result_set", title: "Demo CHALLENGE WINDOW — Juventus vs Napoli", a: "Juventus", b: "Napoli" },
    { key: "challenged", title: "Demo CHALLENGED — Dortmund vs Leipzig", a: "Dortmund", b: "Leipzig" },
    { key: "refunds", title: "Demo REFUNDS — Celtic vs Rangers", a: "Celtic", b: "Rangers" },
  ];

  // Fresh timestamps per market so Arc create-window ((tClose-tOpen)/10) stays valid.
  // Short open = 15 min → create window 90s; resolve gap min 10 min.
  const shortOpen = 15 * 60;
  const shortResolveGap = 10 * 60;

  console.log("\n=== Phase 1: 5 LIVE markets (long open) ===");
  const liveMarkets = [];
  for (const [title, a, b] of liveSpecs) {
    const { timestamp: t } = await provider.getBlock("latest");
    const tCloseLive = t + 7 * 24 * 3600;
    const tResolveLive = tCloseLive + 24 * 3600;
    const created = await createMarket(
      mom,
      owner,
      chainId,
      policyId,
      matchMeta(title, "Seeded LIVE lobby market", a, b),
      t,
      tCloseLive,
      tResolveLive,
    );
    created.key = "live";
    await betBoth(mom, owner, chainId, policyId, created.vmId);
    liveMarkets.push(created);
  }

  console.log("\n=== Phase 2: short-timeline markets (other states) ===");
  const shortMarkets = [];
  for (const spec of shortSpecs) {
    const { timestamp: t } = await provider.getBlock("latest");
    const tClose = t + shortOpen;
    const tResolve =
      spec.key === "closed_awaiting" ? tClose + 24 * 3600 : tClose + shortResolveGap;
    const created = await createMarket(
      mom,
      owner,
      chainId,
      policyId,
      matchMeta(spec.title, `Seeded lobby market (${spec.key})`, spec.a, spec.b),
      t,
      tClose,
      tResolve,
    );
    created.key = spec.key;
    if (spec.key === "refunds") {
      await betOne(mom, owner, chainId, policyId, created.vmId, 0);
    } else {
      await betBoth(mom, owner, chainId, policyId, created.vmId);
    }
    shortMarkets.push(created);
  }

  const outPath = path.join(root, "scripts/.seed-lobby-markets.json");
  fs.writeFileSync(
    outPath,
    JSON.stringify({ createdAt: new Date().toISOString(), liveMarkets, shortMarkets }, null, 2),
  );
  console.log(`\nWrote ${outPath}`);
  console.log("Waiting briefly for subgraph on live markets…");
  for (const m of liveMarkets.slice(0, 2)) {
    try {
      await waitSubgraph(m.vmId, 90000);
    } catch (e) {
      console.warn(String(e.message || e));
    }
  }

  console.log("\n=== Phase 3: advance short markets through states ===");
  const byKey = Object.fromEntries(shortMarkets.map((m) => [m.key, m]));
  const maxClose = Math.max(...shortMarkets.map((m) => m.tClose));
  console.log(`Waiting until last short tClose=${maxClose} (${new Date(maxClose * 1000).toISOString()})`);
  await waitUntil(provider, maxClose + 5, "tClose");

  // Refunds / unresolvable cancel
  {
    const m = byKey.refunds;
    console.log(`\n[refunds] cancelVirtualMarketUnresolvable ${m.title}`);
    try {
      const tx = await mom.cancelVirtualMarketUnresolvable(m.vmId);
      const receipt = await tx.wait();
      console.log(`  cancel tx=${receipt.transactionHash}`);
    } catch (e) {
      console.warn(`  cancel failed: ${e.reason || e.message}`);
    }
  }

  const advanceKeys = ["resolvable_now", "result_set", "challenged"];
  const maxResolve = Math.max(...advanceKeys.map((k) => byKey[k].tResolve));
  console.log(`\nWaiting until tResolve=${maxResolve} for resolvable / set / challenge…`);
  await waitUntil(provider, maxResolve + 5, "tResolve");

  // Result set
  {
    const m = byKey.result_set;
    console.log(`\n[result_set] setResult ${m.title}`);
    const tx = await mom.setResult(m.vmId, 0);
    const receipt = await tx.wait();
    console.log(`  setResult tx=${receipt.transactionHash}`);
  }

  // Challenged: fund challenger if needed, setResult, challenge
  {
    const m = byKey.challenged;
    console.log(`\n[challenged] setResult + challenge ${m.title}`);
    const setTx = await mom.setResult(m.vmId, 0);
    await setTx.wait();

    const need = CHALLENGE_BOND.add(utils.parseEther("0.2"));
    const chalBal = await provider.getBalance(challenger.address);
    if (chalBal.lt(need)) {
      const fundTx = await owner.sendTransaction({
        to: challenger.address,
        value: need.sub(chalBal),
      });
      await fundTx.wait();
      console.log(`  funded challenger with ${utils.formatEther(need.sub(chalBal))} ETH`);
    }

    const momCh = mom.connect(challenger);
    const { pass, signature } = await signPass(
      owner,
      mom.address,
      chainId,
      challenger.address,
      policyId,
    );
    const evidenceHash = constants.HashZero;
    const chalTx = await momCh.challengeSetResult(m.vmId, 1, pass, signature, evidenceHash, {
      value: CHALLENGE_BOND,
    });
    const chalReceipt = await chalTx.wait();
    console.log(`  challenge tx=${chalReceipt.transactionHash}`);
  }

  // resolvable_now: leave without setResult
  console.log(`\n[resolvable_now] left unset: ${byKey.resolvable_now.title}`);
  console.log(`[closed_awaiting] still before its late tResolve: ${byKey.closed_awaiting.title}`);

  console.log("\n=== Subgraph status ===");
  const all = [...liveMarkets, ...shortMarkets];
  for (const m of all) {
    try {
      const vm = await waitSubgraph(m.vmId, 60000);
      console.log(`  [${m.key}] ${vm.title} → ${vm.state}`);
    } catch (e) {
      console.warn(`  [${m.key}] ${m.title}: ${e.message || e}`);
    }
  }

  console.log("\nDone. Refresh the lobby (default filters: LIVE / AWAITING / CHALLENGE).");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
