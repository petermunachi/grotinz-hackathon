import { randomUUID } from "node:crypto";

export type SessionRecord = {
  vpVerified: boolean;
  ccdOwnershipVerified: boolean;
  ethAddress?: string;
  ccdAccount?: string;
  expiresAt: number;
  createdAt: number;
};

export type SessionStore = ReturnType<typeof createSessionStore>;

const DEFAULT_SESSION_TTL_MS = 30 * 60 * 1000;

export function createSessionStore(options?: { sessionTtlMs?: number }) {
  const sessionTtlMs = options?.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS;
  const sessions = new Map<string, SessionRecord>();

  function purgeIfExpired(id: string): SessionRecord | undefined {
    const record = sessions.get(id);
    if (!record) {
      return undefined;
    }
    if (Date.now() > record.expiresAt) {
      sessions.delete(id);
      return undefined;
    }
    return record;
  }

  return {
    create(): string {
      const id = randomUUID();
      const now = Date.now();
      sessions.set(id, {
        vpVerified: false,
        ccdOwnershipVerified: false,
        createdAt: now,
        expiresAt: now + sessionTtlMs,
      });
      return id;
    },

    get(id: string): SessionRecord | undefined {
      return purgeIfExpired(id);
    },

    markVpVerified(id: string): void {
      const record = purgeIfExpired(id);
      if (!record) {
        throw new Error(`Unknown or expired session: ${id}`);
      }
      record.vpVerified = true;
    },

    markCcdVerified(id: string, ccdAccount: string): void {
      const record = purgeIfExpired(id);
      if (!record) {
        throw new Error(`Unknown or expired session: ${id}`);
      }
      record.ccdOwnershipVerified = true;
      record.ccdAccount = ccdAccount;
    },

    setEthAddress(id: string, ethAddress: string): void {
      const record = purgeIfExpired(id);
      if (!record) {
        throw new Error(`Unknown or expired session: ${id}`);
      }
      record.ethAddress = ethAddress;
    },

    isEligibleForPass(id: string): SessionRecord | undefined {
      const record = purgeIfExpired(id);
      // Pure EVM path: Concordium ID VP + SIWE. CCD ownership is optional.
      if (!record?.vpVerified) {
        return undefined;
      }
      return record;
    },
  };
}