import fs from "fs";
import path from "path";

export type ResolveReceipt = {
  vmId: string;
  outcomeIndex: number;
  evidenceHash: string;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
  ethTxHash: string;
  agentBadge: string;
  sourceUrl: string;
  resolvedAt: string;
  rationale?: string;
  llmModel?: string;
  badgeStatus?: string;
};

export type ReceiptStore = {
  put(receipt: ResolveReceipt): void;
  get(vmId: string): ResolveReceipt | undefined;
};

const DEFAULT_FILE = path.resolve(process.cwd(), ".data", "receipts.json");

function normalizeVmId(vmId: string): string {
  try {
    return BigInt(vmId).toString();
  } catch {
    return vmId.toLowerCase();
  }
}

function candidateKeys(vmId: string): string[] {
  const keys = new Set<string>([vmId, normalizeVmId(vmId)]);
  try {
    const asBig = BigInt(vmId);
    keys.add(asBig.toString());
    keys.add(`0x${asBig.toString(16)}`);
  } catch {
    // ignore
  }
  return [...keys];
}

function loadFromDisk(filePath: string): Map<string, ResolveReceipt> {
  const byVm = new Map<string, ResolveReceipt>();
  try {
    if (!fs.existsSync(filePath)) return byVm;
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as ResolveReceipt[];
    if (!Array.isArray(raw)) return byVm;
    for (const receipt of raw) {
      if (receipt?.vmId) byVm.set(normalizeVmId(receipt.vmId), receipt);
    }
  } catch (err) {
    console.warn("[receiptStore] failed to load", filePath, err);
  }
  return byVm;
}

function saveToDisk(filePath: string, byVm: Map<string, ResolveReceipt>): void {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify([...byVm.values()], null, 2));
  } catch (err) {
    console.warn("[receiptStore] failed to save", filePath, err);
  }
}

export function createReceiptStore(filePath: string = DEFAULT_FILE): ReceiptStore {
  const byVm = loadFromDisk(filePath);
  return {
    put(receipt) {
      byVm.set(normalizeVmId(receipt.vmId), receipt);
      saveToDisk(filePath, byVm);
    },
    get(vmId) {
      for (const key of candidateKeys(vmId)) {
        const hit = byVm.get(normalizeVmId(key)) ?? byVm.get(key);
        if (hit) return hit;
      }
      return undefined;
    },
  };
}
