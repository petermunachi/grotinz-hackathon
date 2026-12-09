/**
 * Shim for @concordium/verification-web-ui WalletConnectService.
 * - Isolates storage from wagmi/ethereum WalletConnect (customStoragePrefix)
 * - Adds destroy() so ServiceFactory can tear down relay subscriptions
 */
import { SignClient } from "@walletconnect/sign-client";
import { dispatchConcordiumEvent } from "concordium-web-ui-config";
import { WalletConnectConstants } from "concordium-web-ui-wc-constants";

const CONCORDIUM_WC_STORAGE_PREFIX = "grotinz-ccd";

class WalletConnectService {
  constructor(config) {
    this.signClient = null;
    this.currentSession = null;
    this.currentConnectionUri = null;
    this.config = config;
  }

  async initialize() {
    if (this.signClient) {
      return this.signClient;
    }
    this.validateConfig();
    try {
      this.signClient = await SignClient.init({
        projectId: this.config.projectId,
        metadata: this.config.metadata,
        relayUrl: this.config.relayUrl || WalletConnectConstants.DEFAULT_RELAY_URL,
        customStoragePrefix: CONCORDIUM_WC_STORAGE_PREFIX,
      });
      this.setupEventListeners();
      return this.signClient;
    } catch (error) {
      dispatchConcordiumEvent({
        type: "error",
        source: "desktop",
        modalType: "scan",
        data: { error: this.createInitializationError(error).message },
      });
      throw this.createInitializationError(error);
    }
  }

  async connect(namespaces) {
    if (!this.signClient) {
      throw new Error("WalletConnect not initialized. Call initialize() first.");
    }
    const { uri, approval } = await this.signClient.connect({
      requiredNamespaces: namespaces,
    });
    this.currentConnectionUri = uri || null;
    const enhancedApproval = async () => {
      try {
        const session = await approval();
        this.currentSession = session;
        dispatchConcordiumEvent({
          type: "session-approved",
          source: "desktop",
          modalType: "scan",
          data: { session },
        });
        return session;
      } catch (error) {
        dispatchConcordiumEvent({
          type: "session-rejected",
          source: "desktop",
          modalType: "scan",
          data: {
            error: error instanceof Error ? error.message : "Session rejected",
          },
        });
        throw error;
      }
    };
    return { uri: uri || "", approval: enhancedApproval };
  }

  async request(params) {
    if (!this.signClient) {
      throw new Error("WalletConnect not initialized");
    }
    return this.signClient.request(params);
  }

  getConnectionUri() {
    return this.currentConnectionUri;
  }

  async disconnectAll() {
    if (!this.signClient) return;
    const sessions = this.signClient.session.getAll();
    await Promise.all(
      sessions.map((session) =>
        this.signClient
          .disconnect({
            topic: session.topic,
            reason: WalletConnectConstants.DISCONNECT_REASON,
          })
          .catch(() => undefined),
      ),
    );
    this.currentSession = null;
  }

  async destroy() {
    try {
      await this.disconnectAll();
    } catch {
      // ignore
    }
    try {
      if (this.signClient?.core?.relayer?.stop) {
        await this.signClient.core.relayer.stop();
      }
    } catch {
      // ignore
    }
    this.signClient = null;
    this.currentSession = null;
    this.currentConnectionUri = null;
  }

  getSignClient() {
    return this.signClient;
  }

  getCurrentSession() {
    return this.currentSession;
  }

  getActiveSessions() {
    return this.signClient?.session.getAll() || [];
  }

  getMostRecentSession() {
    const sessions = this.getActiveSessions();
    if (sessions.length === 0) return null;
    return sessions.sort((a, b) => (b.expiry || 0) - (a.expiry || 0))[0];
  }

  async clearAllSessionsForNewPairing() {
    if (!this.signClient) return;
    try {
      const sessions = this.signClient.session.getAll();
      if (sessions.length > 0) {
        await Promise.all(
          sessions.map((session) =>
            this.signClient
              .disconnect({
                topic: session.topic,
                reason: WalletConnectConstants.DISCONNECT_REASON,
              })
              .catch(() => undefined),
          ),
        );
      }
      this.currentSession = null;
    } catch {
      // ignore
    }
  }

  setupEventListeners() {
    if (!this.signClient) return;
    const signClient = this.signClient;
    signClient.on("session_event", (event) => {
      dispatchConcordiumEvent({
        type: "session-event",
        source: "desktop",
        modalType: "processing",
        data: { event },
      });
    });
    signClient.on("session_ping", (_event) => {});
    signClient.on("session_delete", (event) => {
      this.currentSession = null;
      dispatchConcordiumEvent({
        type: "session-deleted",
        source: "desktop",
        modalType: "landing",
        data: { topic: event.topic },
      });
    });
  }

  validateConfig() {
    if (!this.config.projectId) {
      throw new Error("WalletConnect projectId is required");
    }
  }

  createInitializationError(error) {
    if (error instanceof Error && error.message?.includes("projectId")) {
      return new Error(
        "WalletConnect initialization failed. Please ensure you have a valid project ID from https://cloud.walletconnect.com",
      );
    }
    return error instanceof Error ? error : new Error("Unknown initialization error");
  }
}

export { WalletConnectService };
