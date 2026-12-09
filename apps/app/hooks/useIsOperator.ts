import { useMemo } from "react";
import { gql, useQuery } from "@apollo/client";
import mainClient from "config/apolloConfig";
import { OPERATOR_ROLE } from "utils/helpers";
import { useAccount } from "wagmi";

const USER_OPERATOR_QUERY = gql`
  query UserOperatorRole($userId: ID!) {
    user(id: $userId) {
      roleUsers {
        role {
          id
        }
      }
    }
  }
`;

interface UserOperatorData {
  user: {
    roleUsers: Array<{ role: { id: string } }>;
  } | null;
}

export function useIsOperator(): { isOperator: boolean; loading: boolean } {
  const { address } = useAccount();

  const { data, loading } = useQuery<UserOperatorData>(USER_OPERATOR_QUERY, {
    client: mainClient,
    variables: { userId: address?.toLowerCase() ?? "" },
    skip: !address,
    fetchPolicy: "cache-and-network",
  });

  const isOperator = useMemo(() => {
    return data?.user?.roleUsers.some(({ role: { id } }) => id === OPERATOR_ROLE) ?? false;
  }, [data]);

  return { isOperator, loading: !!address && loading };
}
