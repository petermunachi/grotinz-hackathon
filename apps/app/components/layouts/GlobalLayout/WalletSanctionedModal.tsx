import { useEffect } from "react";
import { BsExclamationTriangle } from "react-icons/bs";
import { FiExternalLink } from "react-icons/fi";
import { Trans } from "@lingui/react/macro";
import { useEthersSigner } from "connectors/ethers";
import { Contract } from "ethers";
import { useAppDispatch, useAppSelector } from "redux/store";
import { monza } from "styles/colors";
import { useAccount } from "wagmi";

import { webAppReducerActions } from "components/ducks";
import YellowLink from "components/shared/Links/YellowLink";
import GeneralModal from "components/shared/Modals/GeneralModal";

const abi = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "addr",
        "type": "address"
      }
    ],
    "name": "NonSanctionedAddress",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "previousOwner",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "addr",
        "type": "address"
      }
    ],
    "name": "SanctionedAddress",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address[]",
        "name": "addrs",
        "type": "address[]"
      }
    ],
    "name": "SanctionedAddressesAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "address[]",
        "name": "addrs",
        "type": "address[]"
      }
    ],
    "name": "SanctionedAddressesRemoved",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address[]",
        "name": "newSanctions",
        "type": "address[]"
      }
    ],
    "name": "addToSanctionsList",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "addr",
        "type": "address"
      }
    ],
    "name": "isSanctioned",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "addr",
        "type": "address"
      }
    ],
    "name": "isSanctionedVerbose",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address[]",
        "name": "removeSanctions",
        "type": "address[]"
      }
    ],
    "name": "removeFromSanctionsList",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "renounceOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "newOwner",
        "type": "address"
      }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

const WalletSanctionedModal = () => {
  const { address, connector } = useAccount();

  const signer = useEthersSigner();

  const dispatch = useAppDispatch();

  const isSanctionedModalOpen = useAppSelector((state) => state.webAppReducer.sanctioned.isSanctionedModalOpen);

  useEffect(() => {
    if (connector && address && signer) {
      const handleCheckSanctioned = async () => {
        const contract_address = "0x40C57923924B5c5c5455c48D93317139ADDaC8fb";
        const contract = new Contract(contract_address, abi, signer);
        const result = await contract.isSanctioned(address);
        dispatch(webAppReducerActions.setIsUserSanctioned(result));
        dispatch(webAppReducerActions.setIsSanctionedModalOpen(result));
      };

      handleCheckSanctioned();
    };
  }, [address, connector, signer]);

  const handleSetIsSanctionModalOpen = () => {
    dispatch(webAppReducerActions.setIsSanctionedModalOpen(!isSanctionedModalOpen));
  };

  return (
    <GeneralModal
      isOpen={isSanctionedModalOpen}
      setIsOpen={handleSetIsSanctionModalOpen}
      className="text-center md:max-w-[30rem]"
      header="Wallet Sanctioned"
      zIndex={"z-99999"}
      bodyClassName="text-base"
    >
      <BsExclamationTriangle
        className="mb-6 mx-auto"
        size={32}
        color={monza}
      />
      <p className="mb-6">
        <Trans>
          Unfortunately your wallet address is in the sanctions list and can not be used in DD app.
        </Trans>
      </p>
      <YellowLink
        href="https://ofac.treasury.gov/about-ofac"
        title="https://ofac.treasury.gov/about-ofac"
        target="_blank"
        rel="noreferrer"
        className="!w-1/2 mx-auto gap-2"
      >
        Learn more
        <FiExternalLink color="black" size={16} className="-mt-[0.125rem]" />
      </YellowLink>
    </GeneralModal>
  );
};

export default WalletSanctionedModal;
