export type ResolverReceipt = {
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
