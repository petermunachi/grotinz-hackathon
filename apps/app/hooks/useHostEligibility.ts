import { useMemo } from "react";
import { useQuery } from "@apollo/client";
import { ELIGIBILITY_STATUS } from "graphql/queries";
import { isActiveHostEligibility } from "lib/eligibility/hostEligibility";

type EligibilityStatusQueryData = {
  eligibilityStatus?: {
    id: string;
    revoked: boolean;
    registeredAt: string;
  } | null;
};

export function useHostEligibility(address?: string | null) {
  const id = address ? address.toLowerCase() : "";

  const { data, loading, error, refetch } = useQuery<EligibilityStatusQueryData>(
    ELIGIBILITY_STATUS,
    {
      variables: { id },
      skip: !id,
      fetchPolicy: "cache-and-network",
      errorPolicy: "ignore",
    },
  );

  const isVerifiedHost = useMemo(() => {
    if (error) return false;
    return isActiveHostEligibility(data?.eligibilityStatus);
  }, [data?.eligibilityStatus, error]);

  return {
    isVerifiedHost,
    loading: Boolean(id) && loading && data === undefined,
    refetch,
  };
}