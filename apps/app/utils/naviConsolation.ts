import { VirtualMarketStateEnum } from "@grotinz/contracts/graph";

import { VirtualMarketI } from "components/shared/Types.type";

export function buildGrantId(vmId: string, tokenId: string): string {
  return `${vmId}-${tokenId}`;
}

export function isConsolationEligibleVm(vm: VirtualMarketI | null | undefined): boolean {
  if (!vm) return false;
  if (vm.state !== VirtualMarketStateEnum.Claimable_Payouts) return false;
  if (!vm.winningOutcome) return false;
  return extractLosingTokenIds(vm).length > 0;
}

export function extractLosingTokenIds(vm: VirtualMarketI): string[] {
  if (vm.state !== VirtualMarketStateEnum.Claimable_Payouts) return [];
  if (!vm.winningOutcome || vm.winningOutcome.index === undefined) return [];

  const winningIndex = vm.winningOutcome.index;
  const tokenIds: string[] = [];

  for (const outcome of vm.outcomes ?? []) {
    if (outcome.index === winningIndex) continue;

    for (const userOutcome of outcome.userOutcomes ?? []) {
      for (const slot of userOutcome.userOutcomeTimeslots ?? []) {
        const balance = slot.balance;
        const tokenId = slot.outcomeTimeslot?.tokenId;
        if (balance && Number(balance) > 0 && tokenId) {
          tokenIds.push(tokenId);
        }
      }
    }
  }

  return tokenIds;
}
