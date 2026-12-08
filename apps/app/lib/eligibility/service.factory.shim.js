/**
 * Shim for Concordium ServiceFactory — destroy the previous WalletConnect
 * client before nulling it so orphaned relayers cannot steal settle messages.
 */
import { getConfig } from "concordium-web-ui-config";
import { WalletConnectConstants } from "concordium-web-ui-wc-constants";
import { WalletConnectService } from "concordium-web-ui-wc-service";

class ServiceFactory {
  static walletConnectService = null;

  static createWalletConnectService() {
    if (!this.walletConnectService) {
      const sdkConfig = window.__CONCORDIUM_WC_CONFIG__;
      if (sdkConfig?.projectId) {
        const metadata = sdkConfig.metadata || {};
        const defaultMetadata = WalletConnectConstants.getDefaultMetadata();
        this.walletConnectService = new WalletConnectService({
          projectId: sdkConfig.projectId,
          metadata: {
            name: metadata.name || defaultMetadata.name,
            description: metadata.description || defaultMetadata.description,
            url: metadata.url || defaultMetadata.url,
            icons: metadata.icons || defaultMetadata.icons,
          },
        });
      } else {
        const globalConfig = getConfig();
        if (!globalConfig.walletConnect?.projectId) {
          throw new Error(
            "WalletConnect configuration not found. Please call setConfig() with walletConnect options or use initWalletConnect().",
          );
        }
        this.walletConnectService = new WalletConnectService({
          projectId: globalConfig.walletConnect.projectId,
          metadata: {
            name:
              globalConfig.walletConnect.metadata?.name ||
              "Concordium Verification WebUI",
            description:
              globalConfig.walletConnect.metadata?.description ||
              "Concordium wallet connection",
            url:
              globalConfig.walletConnect.metadata?.url || window.location.origin,
            icons: globalConfig.walletConnect.metadata?.icons || [],
          },
        });
      }
    }
    return this.walletConnectService;
  }

  static resetServices() {
    const existing = this.walletConnectService;
    this.walletConnectService = null;
    if (existing?.destroy) {
      void existing.destroy();
    }
  }

  static getWalletConnectService() {
    return this.walletConnectService;
  }

  static async initializeAll() {
    const walletConnectService = this.createWalletConnectService();
    await walletConnectService.initialize();
    return { walletConnectService };
  }
}

export { ServiceFactory };
