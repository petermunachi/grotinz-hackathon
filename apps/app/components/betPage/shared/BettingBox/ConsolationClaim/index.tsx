import { useConsolationGrant } from "hooks/useConsolationGrant";

import ConsolationClaimCard from "./ConsolationClaimCard";

const ConsolationClaim = () => {
  const status = useConsolationGrant();

  if (!status.enabled || !status.eligible) {
    return null;
  }

  return <ConsolationClaimCard status={status} />;
};

export default ConsolationClaim;
