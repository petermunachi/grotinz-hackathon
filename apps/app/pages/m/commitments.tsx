import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client";
import { Trans } from "@lingui/react/macro";
import { VIRTUAL_FLOOR_BETS } from "graphql/queries";
import { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { maybeExtractVfIntIdFromRouterAsPath } from "utils/helpers";

import Error404 from "components/shared/Error404";
import TimeInSelectedTimeZone from "components/shared/TimeInSelectedTimeZone";
import { OutcomeI } from "components/shared/Types.type";

interface CommitmentDataI {
  amountCommitted: number;
  timeOfCommitment: number;
  committer: string;
  optionChosen: string;
  paymentTokenSymbol: string;
}

const CommitmentsPage: NextPage = () => {
  const { asPath } = useRouter();
  const [commitmentData, setCommitmentData] = useState<CommitmentDataI[]>([]);

  const descriptions: Record<string, string> = {
    en: "Grotinz is a community deployed and maintained instance of the decentralized Grotinz protocol, hosted and served on the distributed, peer-to-peer file network Interplanetary File System (IPFS).",
    kr: "Grotinz 예측 시장은 분산형 Grotinz 예측 시장 프로토콜의 커뮤니티 배포 및 유지 관리 인스턴스로, IPFS(분산형 P2P 파일 네트워크)에 호스팅되어 제공됩니다.",
  };

  const defaultLocale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "en";
  const description = descriptions[defaultLocale] || descriptions.en;

  const maybeVfIntId = maybeExtractVfIntIdFromRouterAsPath(asPath);

  // ToDo: Handle maybeVfIntId === null

  const { data, loading } = useQuery(VIRTUAL_FLOOR_BETS, {
    variables: {
      vfIntId: maybeVfIntId,
    },
  });

  useEffect(() => {
    const vf = data?.virtualMarkets?.length > 0 && data.virtualMarkets[0];
    if (vf && vf.outcomes && vf.paymentToken) {
      vf.outcomes.map((outcome: OutcomeI) => {
        if (outcome.outcomeTimeslots[0]) {
          outcome.outcomeTimeslots[0].outcomeTimeslotTransfers.map((outcomeTimeslotTransfer) => {
            setCommitmentData((prevState: any) => [
              ...prevState,
              {
                amountCommitted: outcomeTimeslotTransfer.amount,
                timeOfCommitment: outcomeTimeslotTransfer.timestamp,
                committer: outcomeTimeslotTransfer.to.id,
                optionChosen: outcome.title,
                paymentTokenSymbol: vf.paymentToken.symbol,
              },
            ]);
          });
        }
      });
    }
  }, [data]);

  if (!maybeVfIntId && !loading) {
    return <Error404 text="Virtual Floor ID Not Found" />;
  }

  return (
    <>
      <Head>
        <title>
          <Trans>Commitments</Trans>
        </title>
        <meta
          name="description"
          content={description}
        />
      </Head>
      <table style={{ color: "white", width: "80%" }}>
        <thead style={{ textAlign: "left", fontSize: "2rem" }}>
          <tr style={{ padding: "0 0.625rem" }}>
            <th><Trans>User</Trans></th>
            <th><Trans>Amount</Trans></th>
            <th><Trans>Option</Trans></th>
            <th><Trans>Time of commitment</Trans></th>
          </tr>
        </thead>
        <tbody style={{ textAlign: "left", fontSize: "0.875rem" }}>
          {commitmentData.map((commitment, index) => (
            <tr key={index} style={{ padding: "0 0.625rem" }}>
              <td>{commitment.committer}</td>
              <td>{`${commitment.amountCommitted} ${commitment.paymentTokenSymbol}`}</td>
              <td>{commitment.optionChosen}</td>
              <td>
                <TimeInSelectedTimeZone time={commitment.timeOfCommitment} format="DD MMM YYYY H:mm" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

export default CommitmentsPage;
