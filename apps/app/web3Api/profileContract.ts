import { Contract, Signer } from "ethers";
import ProfileManagementV1ABI from "lib/abis/ProfileManagementV1.json";
import { Abi } from "viem";
import { type WriteContractParameters } from 'wagmi/actions';

type WagmiParams = {
  connectorName?: string;
  chainId?: number;
  writeContractAsync?: (params: WriteContractParameters) => Promise<`0x${string}`>;
  capabilities?: any;
};

const shouldUseWagmi = (wagmiParams?: WagmiParams): boolean => {
  return !!(
    wagmiParams?.connectorName === 'Coinbase Wallet' &&
    wagmiParams?.chainId &&
    (wagmiParams.chainId === 8453 || wagmiParams.chainId === 84532) &&
    wagmiParams.writeContractAsync &&
    wagmiParams.capabilities
  );
};

/**
 * Submit a profile to the ProfileManagement contract
 * @param signer - The signer to use for the transaction
 * @param ipfsHash - The IPFS hash of the profile data
 * @param wagmiParams - Optional wagmi parameters for gasless transactions
 * @returns Transaction hash or null if failed
 */
export const submitProfile = async (
  signer: Signer,
  ipfsHash: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  const cleanIpfsHash = ipfsHash.startsWith('ipfs://') ? ipfsHash.slice(7) : ipfsHash;

  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`,
      abi: ProfileManagementV1ABI.abi as Abi,
      functionName: "submitProfile",
      args: [cleanIpfsHash],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi,
    signer
  );

  const unsignedTrx = await profileContract.populateTransaction.submitProfile(cleanIpfsHash);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

/**
 * Get the current profile hash for a user
 * @param signer - The signer to use for the transaction
 * @param userAddress - The user's address
 * @returns The current profile hash or empty string if no profile
 */
export const getCurrentProfile = async (
  signer: Signer,
  userAddress: string
): Promise<string> => {
  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  return await profileContract.getCurrentProfile(userAddress);
};

/**
 * Check if a user has an approved profile
 * @param signer - The signer to use for the transaction
 * @param userAddress - The user's address
 * @returns True if user has an approved profile, false otherwise
 */
export const hasApprovedProfile = async (
  signer: Signer,
  userAddress: string
): Promise<boolean> => {
  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  return await profileContract.hasApprovedProfile(userAddress);
};

/**
 * Get the submission status for a user's profile
 * @param signer - The signer to use for the transaction
 * @param userAddress - The user's address
 * @param ipfsHash - The IPFS hash of the profile
 * @returns The submission status (0: Pending, 1: Approved, 2: Rejected)
 */
export const getSubmissionStatus = async (
  signer: Signer,
  userAddress: string,
  ipfsHash: string
): Promise<number> => {
  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  return await profileContract.getSubmissionStatus(userAddress, ipfsHash);
};

/**
 * Get the total number of approved profiles
 * @param signer - The signer to use for the transaction
 * @returns The total number of approved profiles
 */
export const getTotalApprovedProfiles = async (signer: Signer): Promise<number> => {
  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  return await profileContract.totalApprovedProfiles();
};

/**
 * Approve a profile submission
 * @param signer - The signer to use for the transaction
 * @param userAddress - The user's address
 * @param ipfsHash - The IPFS hash of the profile
 * @param wagmiParams - Optional wagmi parameters for gasless transactions
 * @returns Transaction hash or null if failed
 */
export const approveProfile = async (
  signer: Signer,
  userAddress: string,
  ipfsHash: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  const cleanIpfsHash = ipfsHash.startsWith('ipfs://') ? ipfsHash.slice(7) : ipfsHash;

  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`,
      abi: ProfileManagementV1ABI.abi as Abi,
      functionName: "approveProfile",
      args: [userAddress, ipfsHash],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  const unsignedTrx = await profileContract.populateTransaction.approveProfile(userAddress, cleanIpfsHash);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};

/**
 * Reject a profile submission
 * @param signer - The signer to use for the transaction
 * @param userAddress - The user's address
 * @param ipfsHash - The IPFS hash of the profile
 * @param reason - The reason for rejection
 * @param wagmiParams - Optional wagmi parameters for gasless transactions
 * @returns Transaction hash or null if failed
 */
export const rejectProfile = async (
  signer: Signer,
  userAddress: string,
  ipfsHash: string,
  reason: string,
  wagmiParams?: WagmiParams
): Promise<string | null> => {
  const cleanIpfsHash = ipfsHash.startsWith('ipfs://') ? ipfsHash.slice(7) : ipfsHash;

  if (shouldUseWagmi(wagmiParams) && wagmiParams?.writeContractAsync && wagmiParams?.capabilities) {
    const params: WriteContractParameters = {
      address: process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`,
      abi: ProfileManagementV1ABI.abi as Abi,
      functionName: "rejectProfile",
      args: [userAddress, ipfsHash, reason],
      //@ts-ignore
      capabilities: wagmiParams.capabilities,
    };
    const hash = await wagmiParams.writeContractAsync(params);
    return hash;
  }

  const profileContract = new Contract(
    process.env.NEXT_PUBLIC_PROFILE_MANAGEMENT_CONTRACT_ADDRESS as `0x${string}`, 
    ProfileManagementV1ABI.abi, 
    signer
  );

  const unsignedTrx = await profileContract.populateTransaction.rejectProfile(userAddress, cleanIpfsHash, reason);

  // @ts-ignore
  const tx = await signer.sendUncheckedTransaction(unsignedTrx);

  if (tx) {
    return tx;
  }

  return null;
};
