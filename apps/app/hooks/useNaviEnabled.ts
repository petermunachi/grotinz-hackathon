import networkConfig from "config/networkConfig";

export function useNaviEnabled(): boolean {
  return networkConfig.naviEnabled && !!networkConfig.naviTokenAddress;
}
