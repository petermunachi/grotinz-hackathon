import { getProvider } from "utils/getWalletProviders";
import { truncateText } from "utils/helpers";
import { useAccount } from "wagmi";

const WalletInfo = () => {
  const { address, connector } = useAccount();
  if (address && connector) {
    const { iconComponentFn } = getProvider(connector.id);


    return (
      <>
        <div>
        <button
          type="button"
          className="flex w-full items-center gap-2 rounded-full bg-[#1E1E1E] py-4 pr-4 pl-5"
        >
          {iconComponentFn("w-6 h-6")}
          <p className="font-bold text-white">{truncateText(address, 4, 38)}</p>
        </button>
        </div>
      </>
    );
  } else return <></>;
};

export default WalletInfo;
