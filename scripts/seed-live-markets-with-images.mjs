/**
 * Create 5 LIVE Arc markets with working opponent avatars (ui-avatars).
 * Usage: node scripts/seed-live-markets-with-images.mjs
 */
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { Wallet, providers, Contract, utils, BigNumber, constants } = require("ethers");

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const NATIVE = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
const SOT_URL =
  "https://gist.githubusercontent.com/petermunachi/1180dd0335242dbb08d112c33ffa09fc/raw/sot.json";
const BET = utils.parseEther("0.01");

function loadEnv(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
  return out;
}

function policyIdBytes32(policyId) {
  if (/^0x[0-9a-fA-F]{64}$/.test(policyId)) return policyId;
  return utils.id(policyId);
}

function randomVmId() {
  return BigNumber.from(utils.hexlify(utils.randomBytes(8))).shl(5 * 8);
}

function avatar(name, bg) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name.replace(/\s+/g, "+"))}&size=256&background=${bg}&color=fff&bold=true&format=png`;
}

function encodeMetadata(metadata) {
  const iface = new utils.Interface([
    "function encodeVirtualMarketMetadataV1((string,string,string,string,bool,(string,string)[],(string)[],(string,string)[],string,bytes))",
  ]);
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
  return { version: utils.hexZeroPad("0x01", 32), data: utils.hexDataSlice(encodedWithSelector, 4) };
}

async function signPass(signer, verifyingContract, chainId, wallet, policyId) {
  const latest = await signer.provider.getBlock("latest");
  const pass = { wallet, deadline: latest.timestamp + 86400 * 30, policyId };
  const domain = { name: "GrotinzEligibility", version: "1", chainId, verifyingContract };
  const types = {
    EligibilityPass: [
      { name: "wallet", type: "address" },
      { name: "deadline", type: "uint256" },
      { name: "policyId", type: "bytes32" },
    ],
  };
  return { pass, signature: await signer._signTypedData(domain, types, pass) };
}

const MARKETS = [
  ["Liverpool vs Man City — crest edition", "Liverpool", "Man City"],
  ["Real Madrid vs Barcelona — crest edition", "Real Madrid", "Barcelona"],
  ["PSG vs Bayern — crest edition", "PSG", "Bayern"],
  ["Inter vs Milan — crest edition", "Inter", "Milan"],
  ["Tottenham vs Newcastle — crest edition", "Tottenham", "Newcastle"],
];

async function main() {
  const vb = loadEnv(path.join(root, "apps/verify-backend/.env"));
  const app = loadEnv(path.join(root, "apps/app/.env"));
  const provider = new providers.JsonRpcProvider(app.NEXT_PUBLIC_ARC_RPC_URL || "https://rpc.testnet.arc.io");
  const owner = new Wallet(vb.ELIGIBILITY_SIGNER_PRIVATE_KEY, provider);
  const abi = JSON.parse(
    fs.readFileSync(path.join(root, "apps/grotinz-contracts/generated/abi/MarketOperationsManager.json"), "utf8"),
  );
  const mom = new Contract(app.PLATFORM_CONTRACT_ADDRESS, abi, owner);
  const chainId = Number(vb.ELIGIBILITY_CHAIN_ID || 5042002);
  const policyId = policyIdBytes32(vb.ELIGIBILITY_POLICY_ID || "grotinz-age18-denylist-v1");

  for (const [title, a, b] of MARKETS) {
    const { timestamp: t } = await provider.getBlock("latest");
    const vmId = randomVmId();
    const meta = {
      category: "sports",
      subcategory: "football",
      title,
      description: "Seeded LIVE market with avatar images",
      isListed: true,
      opponents: [
        { title: a, image: avatar(a, "1d4ed8") },
        { title: b, image: avatar(b, "b91c1c") },
      ],
      outcomes: [{ title: a }, { title: b }],
      resultSources: [{ title: "Match report SoT", url: SOT_URL }],
      discordChannelId: "0",
      extraData: "0x",
    };
    const params = {
      vmId,
      betaOpen_e18: utils.parseUnits("100", 18),
      totalFeeRate_e18: utils.parseUnits("0.0125", 18),
      tOpen: t,
      tClose: t + 7 * 24 * 3600,
      tResolve: t + 8 * 24 * 3600,
      nOutcomes: 2,
      paymentToken: NATIVE,
      bonusAmount: 0,
      optionalMinCommitmentAmount: 0,
      optionalMaxCommitmentAmount: 0,
      metadata: encodeMetadata(meta),
    };
    const { pass, signature } = await signPass(owner, mom.address, chainId, owner.address, policyId);
    const createTx = await mom.createVirtualMarket(params, constants.AddressZero, pass, signature);
    const createReceipt = await createTx.wait();
    console.log(`created ${title} tx=${createReceipt.transactionHash}`);
    for (const outcomeIndex of [0, 1]) {
      const gated = await signPass(owner, mom.address, chainId, owner.address, policyId);
      const betTx = await mom.commitToVirtualMarket(
        vmId,
        outcomeIndex,
        BET,
        0,
        constants.AddressZero,
        gated.pass,
        gated.signature,
        { value: BET },
      );
      await betTx.wait();
    }
    console.log(`  bets ok; images:\n    ${meta.opponents[0].image}\n    ${meta.opponents[1].image}`);
  }
  console.log("Done — refresh the lobby.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
