import { Trans } from "@lingui/react/macro";
import networkConfig from "config/networkConfig";
// import { useAppDispatch } from "redux/store";
import { CHAINS } from "utils/chains";
// import { WalletModalStagesEnum } from "utils/types.type";
import { useAccount } from "wagmi";

// import { webAppReducerActions } from "components/ducks";


const ConnectedFooter = () => {

  // const dispatch = useAppDispatch();
  const { address } = useAccount();

  // const handleGoToWalletTransactions = () => {
  //   dispatch(webAppReducerActions.setWalletModalStage(WalletModalStagesEnum.TRANSACTIONS));
  // };


  const walletURL = `${ CHAINS[networkConfig.networkId].blockExplorerUrls }/address/${ address }`;

  return (

    <footer className="flex flex-col items-center gap-4 pt-2 text-coolBlue font-bold">
      {/* <button
        type="button"
        onClick={handleGoToWalletTransactions}
        className="flex !w-fit items-center gap-1 !capitalize"
      >
        <p className="text-sm"><Trans>Transaction History</Trans></p>
      </button> */}
      <a
        href={walletURL}
        title={walletURL}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2"
      >
        <p className="text-sm"><Trans>View on Explorer</Trans></p>
      </a>
    </footer>
  );
};

export default ConnectedFooter;
