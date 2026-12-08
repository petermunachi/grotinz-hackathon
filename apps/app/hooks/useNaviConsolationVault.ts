import { useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import { NAVI_CONSOLATION_VAULT_CONFIG } from "graphql/queries";

import { useNaviEnabled } from "./useNaviEnabled";

interface NaviConsolationVaultConfigData {
  naviConsolationVault: {
    claimsEnabled: boolean;
    cliffDuration: string;
    releaseDuration: string;
    balance: string;
  } | null;
}

export function useNaviConsolationVault() {
  const naviEnabled = useNaviEnabled();

  const { data, loading, error, refetch } = useQuery<NaviConsolationVaultConfigData>(
    NAVI_CONSOLATION_VAULT_CONFIG,
    {
      client: mainClient,
      fetchPolicy: "cache-and-network",
      skip: !naviEnabled,
    }
  );

  return {
    vault: data?.naviConsolationVault ?? null,
    loading,
    error,
    refetch,
  };
}
