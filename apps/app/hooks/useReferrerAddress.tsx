import { useMemo } from 'react';
import { ethers } from 'ethers';
import { useAccount } from 'wagmi';

/**
 * Custom hook to fetch the referrer address from localStorage.
 * Returns the stored referrer address if valid and different from connected address,
 * otherwise returns the zero address.
 * 
 * @returns {string} The referrer address or zero address as fallback
 */
const useReferrerAddress = (): string => {
  const { address: connectedAddress } = useAccount();
  
  return useMemo(() => {
    try {
      const storedReferrer = localStorage.getItem('referrer_address');
      
      if (!storedReferrer) {
        return ethers.constants.AddressZero;
      }
      
      if (connectedAddress && storedReferrer.toLowerCase() === connectedAddress.toLowerCase()) {
        return ethers.constants.AddressZero;
      }
      
      return storedReferrer;
    } catch (error) {
      // If localStorage is not available, use zero address
      return ethers.constants.AddressZero;
    }
  }, [connectedAddress]);
};

export default useReferrerAddress;

