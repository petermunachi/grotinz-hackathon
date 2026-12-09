import fs from "fs";
import path from "path";

export const SOURCE_BODY_PREVIEW_MAX_BYTES = 8 * 1024;

export type ChallengeEvidenceReceipt = {
  vmId: string;
  challenger: string;
  proposedOutcomeIndex: number;
  evidenceHash: string;
  concordiumTxHash: string;
  concordiumExplorerUrl: string;
  anchoredAt: string;
  evidenceText?: string;
  evidenceUrl?: string;
  sourceBodyPreview?: string;
};

export class ChallengeEvidenceStoreConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChallengeEvidenceStoreConflictError";
  }
}

export type ChallengeEvidenceStore = {
  put(receipt: ChallengeEvidenceReceipt): void;
  get(vmId: string): ChallengeEvidenceReceipt | undefined;
};

const DEFAULT_FILE = path.resolve(process.cwd(), ".data", "challenge-evidence.json");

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

export function truncateSourceBodyPreview(text: string): string {
  const bytes = Buffer.from(text, "utf8");
  if (bytes.length <= SOURCE_BODY_PREVIEW_MAX_BYTES) return text;
  return bytes.subarray(0, SOURCE_BODY_PREVIEW_MAX_BYTES).toString("utf8");
}

function loadFromDisk(filePath: string): Map<string, ChallengeEvidenceReceipt> {
  const byVm = new Map<string, ChallengeEvidenceReceipt>();
  try {
    if (!fs.existsSync(filePath)) return byVm;
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as ChallengeEvidenceReceipt[];
    if (!Array.isArray(raw)) return byVm;
    for (const receipt of raw) {
      if (receipt?.vmId) byVm.set(normalizeVmId(receipt.vmId), receipt);
    }
  } catch (err) {
    console.warn("[challengeEvidenceStore] failed to load", filePath, err);
  }
  return byVm;
}

function saveToDisk(filePath: string, byVm: Map<string, ChallengeEvidenceReceipt>): void {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify([...byVm.values()], null, 2));
  } catch (err) {
    console.warn("[challengeEvidenceStore] failed to save", filePath, err);
  }
}

export function createChallengeEvidenceStore(
  filePath: string = DEFAULT_FILE,
): ChallengeEvidenceStore {
  const byVm = loadFromDisk(filePath);
  return {
    put(receipt) {
      const key = normalizeVmId(receipt.vmId);
      const existing = byVm.get(key);
      if (existing && existing.evidenceHash !== receipt.evidenceHash) {
        throw new ChallengeEvidenceStoreConflictError(
          `challenge evidence already stored for vmId ${receipt.vmId} with a different evidenceHash`,
        );
      }
      byVm.set(key, receipt);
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