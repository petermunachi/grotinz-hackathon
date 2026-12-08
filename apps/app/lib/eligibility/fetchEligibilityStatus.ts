import { ethers } from "ethers";

import networkConfig from "config/networkConfig";

type EligibilityStatusQueryResult = {
  data?: {
    eligibilityStatus?: {
      id: string;
      revoked: boolean;
      registeredAt: string;
    } | null;
  };
  errors?: Array<{ message: string }>;
};

const ELIGIBILITY_STATUS_QUERY = `
  query EligibilityStatus($id: ID!) {
    eligibilityStatus(id: $id) {
      id
      revoked
      registeredAt
    }
  }
`;

/** True when subgraph has an active (non-revoked) registration for this wallet. */
export async function isWalletEligibilityRegistered(
  wallet: string,
): Promise<boolean> {
  const endpoint = networkConfig.subgraphEndpoint;
  if (!endpoint) {
    return false;
  }

  const id = ethers.utils.getAddress(wallet).toLowerCase();
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: ELIGIBILITY_STATUS_QUERY,
        variables: { id },
      }),
    });
    if (!response.ok) {
      return false;
    }
    const json = (await response.json()) as EligibilityStatusQueryResult;
    if (json.errors?.length) {
      return false;
    }
    const status = json.data?.eligibilityStatus;
    return Boolean(status && !status.revoked);
  } catch {
    return false;
  }
}
