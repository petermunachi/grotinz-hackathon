import { useCallback, useEffect, useRef, useState } from "react";
import { BiLogoInstagramAlt } from "react-icons/bi";
import { BsTwitterX } from "react-icons/bs";
import { GrLinkedin } from "react-icons/gr";
import { IoCheckmarkCircle } from "react-icons/io5";
import { toast } from "react-toastify";
import assert from "assert";
import axios from "axios";
import client from "config/apolloConfig-profile";
import { useEthersSigner } from "connectors/ethers";
import { USER_PROFILE_SUBMISSIONS_QUERY } from "graphql/queries";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useUsername } from "hooks/useUsername";
import { useWagmiParams } from "hooks/useWagmiParams";
import Image from "next/image";
import { useRouter } from "next/router";
import { useAccount } from "wagmi";
import { submitProfile } from "web3Api/profileContract";

import Button from "components/createBetPage/Main/make-prediction/shared/Button";
import { TextAreaInput } from "components/createBetPage/Main/make-prediction/shared/TextAreaInput";
import { TextInput } from "components/createBetPage/Main/make-prediction/shared/TextInput";
import { dataUrlToFile } from "components/createBetPage/Main/Other/submitFunctions";

interface ProfileFormProps {
  isMobile?: boolean;
}

export const ProfileForm = ({ isMobile = false }: ProfileFormProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingJson, setIsUploadingJson] = useState(false);
  const [isSubmittingToContract, setIsSubmittingToContract] = useState(false);
  const [isProfileSubmitted, setIsProfileSubmitted] = useState(false);
  const [userProfileImageHash, setUserProfileImageHash] = useState<string | null>(null);
  const [profileDataHash, setProfileDataHash] = useState<string | null>(null);
  const [isInstagramModalOpen, setIsInstagramModalOpen] = useState(false);
  const [instagramCopyStatus, setInstagramCopyStatus] = useState<string | null>(null);
  const [isCooldownActive, setIsCooldownActive] = useState(false);
  const [cooldownEndsAt, setCooldownEndsAt] = useState<number | null>(null);
  const [cooldownMessage, setCooldownMessage] = useState<string | null>(null);
  const [checkingCooldown, setCheckingCooldown] = useState(false);
  const COOLDOWN_SECONDS = 24 * 60 * 60;

  const { address: userAddress } = useAccount();
  const signer = useEthersSigner();
  const wagmiParams = useWagmiParams();
  const { username, isLoading: isLoadingUsername } = useUsername();
  const { persistTxToast } = usePersistTxToast();
  const router = useRouter();

  const [formData, setFormData] = useState({
    username: '', // Will be set from ENS/Basename
    bio: '',
    xHandle: '',
    xUrl: '',
    instaHandle: '',
    instaUrl: '',
    linkedInHandle: '',
    linkedInUrl: '',
    telegramHandle: '',
    telegramUrl: '',
    website: '',
  });

  // Update username when fetched from ENS/Basename
  useEffect(() => {
    if (username) {
      setFormData(prev => ({
        ...prev,
        username: username,
      }));
    }
  }, [username]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => {
      const updated = {
        ...prev,
        [id]: value,
      };

      if (id === "xUrl") {
        const usernameFromUrl = extractXUsernameFromUrl(value);
        if (usernameFromUrl && !prev.xHandle) {
          updated.xHandle = usernameFromUrl;
        }
      }

      if (id === "instaUrl") {
        const usernameFromUrl = extractInstagramUsernameFromStoryUrl(value);
        if (usernameFromUrl && !prev.instaHandle) {
          updated.instaHandle = usernameFromUrl;
        }
      }

      if (id === "linkedInUrl") {
        const usernameFromUrl = extractLinkedInUsernameFromUrl(value);
        if (usernameFromUrl && !prev.linkedInHandle) {
          updated.linkedInHandle = usernameFromUrl;
        }
      }

      return updated;
    });
    
    // Clear validation error when user starts typing
    if (validationErrors[id]) {
      setValidationErrors(prev => ({
        ...prev,
        [id]: '',
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    validateField(id, value);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (200KB max)
      if (file.size > 200 * 1024) {
        alert('File size must be less than 200KB');
        return;
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload a JPG, PNG, or GIF file');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfileImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateField = (fieldName: string, value: string) => {
    const errors: Record<string, string> = { ...validationErrors };
    
    switch (fieldName) {
      // case 'username':
      //   if (!value) {
      //     errors.username = 'Username is required';
      //   } else if (value.length < 3 || value.length > 20) {
      //     errors.username = 'Username must be 3-20 characters';
      //   } else if (!/^[a-z0-9_]+$/.test(value)) {
      //     errors.username = 'Username must be lowercase, alphanumeric, and underscores only';
      //   } else {
      //     delete errors.username;
      //   }
      //   break;
        
      case 'bio':
        if (!value) {
          errors.bio = 'Bio is required';
        } else if (value.length > 100) {
          errors.bio = 'Bio must be 100 characters or less';
        } else {
          delete errors.bio;
        }
        break;
        
      case 'xUrl':
      case 'instaUrl':
      case 'linkedInUrl':
      case 'website':
        if (value && !isValidUrl(value)) {
          errors[fieldName] = 'Please enter a valid URL';
        } else {
          delete errors[fieldName];
        }
        break;
    }
    
    setValidationErrors(errors);
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.bio) {
      errors.bio = 'Bio is required';
    } else if (formData.bio.length > 100) {
      errors.bio = 'Bio must be 100 characters or less';
    }
    
    // URL validation for social media (optional fields)
    const urlFields = ['xUrl', 'instaUrl', 'linkedInUrl', 'website'];
    urlFields.forEach(field => {
      const value = formData[field as keyof typeof formData];
      if (value && !isValidUrl(value)) {
        errors[field] = 'Please enter a valid URL';
      }
    });

    // Require username/handle when a social URL is provided
    if (formData.xUrl && !formData.xHandle) {
      errors.xHandle = 'Please enter your X username or remove the Tweet URL';
    }
    if (formData.instaUrl && !formData.instaHandle) {
      errors.instaHandle = 'Please enter your Instagram username or remove the Story URL';
    }
    if (formData.linkedInUrl && !formData.linkedInHandle) {
      errors.linkedInHandle = 'Please enter your LinkedIn username or remove the Post URL';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const formatCooldownTime = (timestampSeconds: number) => {
    return new Date(timestampSeconds * 1000).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const checkSubmissionCooldown = useCallback(async () => {
    if (!userAddress) {
      setIsCooldownActive(false);
      setCooldownEndsAt(null);
      setCooldownMessage(null);
      return;
    }

    setCheckingCooldown(true);

    try {
      const { data } = await client.query<{
        profileSubmissions: Array<{ submittedAt: string }>;
      }>({
        query: USER_PROFILE_SUBMISSIONS_QUERY,
        variables: { user: userAddress.toLowerCase(), first: 1 },
        fetchPolicy: "network-only",
      });

      const latestSubmission = data.profileSubmissions?.[0];
      if (latestSubmission?.submittedAt) {
        const submittedAtSeconds = Number(latestSubmission.submittedAt);
        if (Number.isFinite(submittedAtSeconds)) {
          const nowSeconds = Math.floor(Date.now() / 1000);
          const nextAllowed = submittedAtSeconds + COOLDOWN_SECONDS;
          if (nextAllowed > nowSeconds) {
            setIsCooldownActive(true);
            setCooldownEndsAt(nextAllowed);
            setCooldownMessage(
              `You've already submitted your profile for review. You can submit another profile at ${formatCooldownTime(
                nextAllowed
              )}.`
            );
            setCheckingCooldown(false);
            return;
          }
        }
      }

      setIsCooldownActive(false);
      setCooldownEndsAt(null);
      setCooldownMessage(null);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to check submission cooldown", error);
      setIsCooldownActive(false);
    } finally {
      setCheckingCooldown(false);
    }
  }, [COOLDOWN_SECONDS, userAddress]);

  useEffect(() => {
    checkSubmissionCooldown();
  }, [checkSubmissionCooldown]);

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const extractXUsernameFromUrl = (url: string): string | null => {
    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.replace(/^www\./, "");

      if (!["x.com", "twitter.com"].includes(hostname)) {
        return null;
      }

      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments.length >= 1) {
        return segments[0];
      }

      return null;
    } catch {
      return null;
    }
  };

  const extractInstagramUsernameFromStoryUrl = (url: string): string | null => {
    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.replace(/^www\./, "");

      if (!hostname.endsWith("instagram.com")) {
        return null;
      }

      const segments = parsed.pathname.split("/").filter(Boolean);
      const storiesIndex = segments.indexOf("stories");

      if (storiesIndex !== -1 && segments.length > storiesIndex + 1) {
        const username = segments[storiesIndex + 1];
        return username || null;
      }

      return null;
    } catch {
      return null;
    }
  };

  const extractLinkedInUsernameFromUrl = (url: string): string | null => {
    try {
      const parsed = new URL(url);
      const hostname = parsed.hostname.replace(/^www\./, "");

      if (!hostname.endsWith("linkedin.com")) {
        return null;
      }

      const segments = parsed.pathname.split("/").filter(Boolean);
      const postsIndex = segments.indexOf("posts");

      if (postsIndex !== -1 && segments.length > postsIndex + 1) {
        const postSlug = segments[postsIndex + 1];
        const [username] = postSlug.split("_");
        return username || null;
      }

      return null;
    } catch {
      return null;
    }
  };

  const uploadToIPFS = async (file: File): Promise<string | null> => {
    try {
      const data = new FormData();
      data.append("file", file);

      const storageToken = process.env.NEXT_PUBLIC_PINATA_STORAGE_TOKEN;
      if (!storageToken) {
        throw new Error("Pinata storage token not set");
      }

      const pinataUrl = "https://api.pinata.cloud/pinning/pinFileToIPFS";
      const headers = {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${storageToken}`,
      };

      data.append(
        "pinataOptions",
        JSON.stringify({
          groupId: process.env.NEXT_PUBLIC_PINATA_GROUP_ID,
        })
      );

      const result = await axios.post(pinataUrl, data, { headers });

      if (result.data?.IpfsHash) {
        return `ipfs://${result.data.IpfsHash}`;
      }
      return null;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error uploading to IPFS:", error);
      throw error;
    }
  };

  const uploadImageToIPFS = async (imageDataUrl: string): Promise<string | null> => {
    try {
      setIsUploadingImage(true);
      toast.info("Uploading profile image to IPFS...");
      
      const file = await dataUrlToFile(imageDataUrl, 'profile-image');
      if (!file) {
        throw new Error("Failed to convert image to file");
      }
      
      const ipfsHash = await uploadToIPFS(file);
      if (ipfsHash) {
        setUserProfileImageHash(ipfsHash);
        toast.success("Profile image uploaded to IPFS successfully!");
        return ipfsHash;
      }
      return null;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error uploading image to IPFS:", error);
      toast.error("Failed to upload profile image to IPFS");
      return null;
    } finally {
      setIsUploadingImage(false);
    }
  };

  const uploadJsonToIPFS = async (jsonData: any): Promise<string | null> => {
    try {
      setIsUploadingJson(true);
      
      const jsonString = JSON.stringify(jsonData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const fileName = `profile-${userAddress}.json`;
      const file = new File([blob], fileName, { type: 'application/json' });
      
      const ipfsHash = await uploadToIPFS(file);
      if (ipfsHash) {
        setProfileDataHash(ipfsHash);
        return ipfsHash;
      }
      return null;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error uploading JSON to IPFS:", error);
      toast.error("Failed to upload profile data to IPFS");
      return null;
    } finally {
      setIsUploadingJson(false);
    }
  };

  const handleSubmit = async () => {
    if (isCooldownActive) {
      toast.error(
        cooldownMessage ||
          (cooldownEndsAt ? `You can submit another profile at ${formatCooldownTime(cooldownEndsAt)}.` : "You can only submit one profile every 24 hours.")
      );
      return;
    }

    if (validateForm()) {
      try {
        let jsonIpfsHash = profileDataHash;
        
        // Only upload to IPFS if we don't already have a hash (i.e., retrying after tx failure)
        if (!profileDataHash) {
          let profileImageHash = userProfileImageHash;
          
          if (profileImage && !userProfileImageHash) {
            profileImageHash = await uploadImageToIPFS(profileImage);
            if (!profileImageHash) {
              toast.error("Failed to upload profile image. Please try again.");
              return;
            }
          }
          assert(userAddress, "User address is required");
          
          const profileJson = {
            username: formData.username,
            userAddress: userAddress,
            bio: formData.bio,
            userProfileImage: profileImageHash || null,
            socialMedia: {
              x: {
                handle: formData.xHandle,
                url: formData.xUrl
              },
              instagram: {
                handle: formData.instaHandle,
                url: formData.instaUrl
              },
              linkedin: {
                handle: formData.linkedInHandle,
                url: formData.linkedInUrl
              },
              telegram: {
                handle: formData.telegramHandle,
                url: formData.telegramUrl
              },
              website: formData.website
            },
            createdAt: (() => {
              const now = new Date();
              const date = now.toISOString().split('T')[0];
              const time = now.toISOString().split('T')[1].replace('Z', '').slice(0, 8);
              return `${date} ${time} UTC`;
            })(),
            version: "1.0"
          };
          
          jsonIpfsHash = await uploadJsonToIPFS(profileJson);
          if (!jsonIpfsHash) {
            toast.error("Failed to upload profile data. Please try again.");
            return;
          }
        }
        
        // Submit to blockchain (either first time or retry)
        assert(signer, "Signer is required");
        assert(jsonIpfsHash, "JSON IPFS hash is required");
        
        setIsSubmittingToContract(true);
        toast.info("submitting profile...");
        
        try {
          const txHash = await submitProfile(signer, jsonIpfsHash, wagmiParams);
          if (txHash) {
            persistTxToast("Profile submission successful!", txHash);
            setIsProfileSubmitted(true);
          } else {
            toast.error("Failed to submit profile to blockchain. Please try again.");
          }
        } catch (contractError: any) {
          // eslint-disable-next-line no-console
          console.error("Contract submission error:", contractError);
          
          // Extract error details
          const errorMessage = contractError?.message || '';
          const errorData = contractError?.error?.data?.data;
          const errorReason = contractError?.reason || '';
          
          // Log detailed error information for debugging
          // eslint-disable-next-line no-console
          console.error("Error details:", {
            message: errorMessage,
            data: errorData,
            reason: errorReason,
            fullError: contractError
          });
          
          // Determine user-friendly error message
          let errorMsg = "Transaction failed. Please try again.";
          
          if (errorData) {
            const errorSelectors: Record<string, string> = {
              '0xde215ff2': 'The profile data did not pass contract validation. Please check all fields.',
              '0x3a51d30c': 'IPFS hash is empty. Please upload your profile again.',
              '0x0d0668cc': 'Invalid IPFS hash format. Please try uploading again.',
            };
            
            const specificError = errorSelectors[errorData];
            if (specificError) {
              errorMsg = specificError;
            } else {
              errorMsg = `Transaction failed: ${errorData}. Please verify your profile data or try again later.`;
            }
          } else if (errorMessage.includes('execution reverted')) {
            errorMsg = "Transaction reverted. This may mean the profile data format is invalid or you've already submitted a similar profile.";
          } else if (errorMessage.includes('UNPREDICTABLE_GAS_LIMIT')) {
            errorMsg = "Transaction would fail on blockchain. Please check your profile data for any invalid fields.";
            // Clear state so user can update their data
            setProfileDataHash(null);
            setUserProfileImageHash(null);
          }
          
          toast.error(errorMsg);
          
          // For validation errors, clear the state to force re-upload with potentially corrected data
          if (errorData && errorData !== '0x' && errorData.length === 10) {
            // This is an error selector (4 bytes = 10 hex chars with 0x)
            // Clear state to allow user to update and resubmit
            setProfileDataHash(null);
            setUserProfileImageHash(null);
          }
        } finally {
          setIsSubmittingToContract(false);
        }
        
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error("Error in form submission:", error);
        toast.error("An error occurred while creating your profile");
      }
    }
  };

  if (isProfileSubmitted) {
    return (
      <div className={`max-w-2xl mx-auto ${isMobile ? 'p-4' : 'p-8'} ${isMobile ? 'space-y-6' : 'space-y-8'} bg-white`}>
        <div className="text-center space-y-6">
          <div className={`${isMobile ? 'w-16 h-16' : 'w-20 h-20'} mx-auto bg-green-100 rounded-full flex items-center justify-center`}>
            <IoCheckmarkCircle size={isMobile ? 36 : 48} className="text-green-600" />
          </div>
          
          <div className="space-y-4">
            <h2 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-medium text-gray-900`}>Your profile submission is successful</h2>
            <p className={`${isMobile ? 'text-base' : 'text-lg'} text-gray-600`}>
              Please wait 24 hours for it to get verified
            </p>
          </div>
          
          <div className="pt-4">
            <Button 
              variant="primary" 
              onClick={() => router.push('/')}
            >
              View Markets
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-2xl mx-auto ${isMobile ? 'p-4' : 'p-8'} ${isMobile ? 'space-y-6' : 'space-y-8'} bg-white`}>
      <h2 className={`${isMobile ? 'text-xl' : 'text-3xl'} font-medium`}>Complete your profile</h2>
      
      <div className={`flex ${isMobile ? 'flex-col gap-4' : 'items-center gap-6'}`}>
        <div className={`${isMobile ? 'w-16 h-16 mx-auto' : 'w-20 h-20'} bg-gray-200 rounded-full flex items-center justify-center border border-gray-300 overflow-hidden`}>
          {profileImage ? (
            <Image 
              src={profileImage} 
              alt="Profile" 
              width={isMobile ? 64 : 80}
              height={isMobile ? 64 : 80}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <svg className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} text-gray-400`} fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        <div className={isMobile ? 'w-full text-center' : ''}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/gif"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`${isMobile ? 'w-full' : 'px-4'} py-2 ${isMobile ? 'text-sm' : 'text-sm'} font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50`}
          >
            {profileImage ? 'Change' : 'Upload'}
          </button>
          <p className={`text-xs text-textMuted ${isMobile ? 'mt-1' : 'mt-2'}`}>JPG, GIF or PNG. 200KB Max.</p>
        </div>
      </div>

      
      <div className="space-y-2">
          <TextInput
            id="username"
            label="Username"
            value={isLoadingUsername ? "Fetching username..." : formData.username}
            onChange={handleChange}
            onBlur={handleBlur}
            endIcon={<IoCheckmarkCircle size={26} className="text-greenAccent" />}
            isValidation
            disabled
          />
      </div>

      <div className="space-y-2">
        <TextAreaInput
          id="bio"
          label="Bio"
          value={formData.bio}
          onChange={handleChange}
          onBlur={handleBlur}
          maxLength={100}
        />
        {validationErrors.bio && (
          <p className="text-sm text-red">{validationErrors.bio}</p>
        )}
      </div>

      <div className={isMobile ? 'space-y-4' : 'grid grid-cols-2 gap-4'}>
        <div className="space-y-2">
          <TextInput
            id="xHandle"
            label="X (formerly Twitter)"
            value={formData.xHandle}
            onChange={handleChange}
            onBlur={handleBlur}
            endIcon={<BsTwitterX size={16} className="text-textSubtle" />}
            onEndIconClick={() => {
              if (userAddress) {
                const shareText = `🚀 Just joined Grotinz - the future of decentralized prediction markets! My wallet: ${userAddress} #Grotinz #Web3 #DeFi #PredictionMarkets`;
                const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
                window.open(shareUrl, '_blank');
              } else {
                toast.error('Please connect your wallet first');
              }
            }}
          />
          {validationErrors.xHandle && (
            <p className="text-sm text-red-500">{validationErrors.xHandle}</p>
          )}
        </div>
        <div className="space-y-2">
          <TextInput
            id="xUrl"
            label="Tweet URL"
            value={formData.xUrl}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {validationErrors.xUrl && (
            <p className="text-sm text-red-500">{validationErrors.xUrl}</p>
          )}
        </div>
      </div>

      <div className={isMobile ? 'space-y-4' : 'grid grid-cols-2 gap-4'}>
        <div className="space-y-2">
          <TextInput
            id="instaHandle"
            label="Instagram"
            value={formData.instaHandle}
            onChange={handleChange}
            onBlur={handleBlur}
            endIcon={<BiLogoInstagramAlt size={18} className="text-textSubtle" />}
            onEndIconClick={() => {
              if (userAddress) {
                setInstagramCopyStatus(null);
                setIsInstagramModalOpen(true);
              } else {
                toast.error('Please connect your wallet first');
              }
            }}
          />
          {validationErrors.instaHandle && (
            <p className="text-sm text-red-500">{validationErrors.instaHandle}</p>
          )}
        </div>
        <div className="space-y-2">
          <TextInput
            id="instaUrl"
            label="Story URL"
            value={formData.instaUrl}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {validationErrors.instaUrl && (
            <p className="text-sm text-red-500">{validationErrors.instaUrl}</p>
          )}
        </div>
      </div>

      <div className={isMobile ? 'space-y-4' : 'grid grid-cols-2 gap-4'}>
        <div className="space-y-2">
          <TextInput
            id="linkedInHandle"
            label="LinkedIn"
            value={formData.linkedInHandle}
            onChange={handleChange}
            onBlur={handleBlur}
            endIcon={<GrLinkedin size={14} className="text-textSubtle" />}
            onEndIconClick={() => {
              if (userAddress) {
                const shareText = `🚀 Excited to announce that I've joined Grotinz - the future of decentralized prediction markets! My wallet: ${userAddress} #Grotinz #Web3 #DeFi #PredictionMarkets #Blockchain`;
                const shareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(shareText)}`;
                window.open(shareUrl, '_blank');
              } else {
                toast.error('Please connect your wallet first');
              }
            }}
          />
          {validationErrors.linkedInHandle && (
            <p className="text-sm text-red-500">{validationErrors.linkedInHandle}</p>
          )}
        </div>
        <div className="space-y-2">
          <TextInput
            id="linkedInUrl"
            label="Post URL"
            value={formData.linkedInUrl}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {validationErrors.linkedInUrl && (
            <p className="text-sm text-red-500">{validationErrors.linkedInUrl}</p>
          )}
        </div>
      </div>

      {/* <TextInput
        id="telegramHandle"
        label="Telegram"
        value={formData.telegramHandle}
        onChange={handleChange}
      /> */}

      <div className="space-y-2">
        <TextInput
          id="website"
          label="Website"
          value={formData.website}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {validationErrors.website && (
          <p className="text-sm text-red-500">{validationErrors.website}</p>
        )}
      </div>

      {isCooldownActive && cooldownMessage ? (
        <div className="rounded-lg border border-yellow-100 bg-yellow-50 p-3 text-sm text-yellow-900">
          {cooldownMessage}
        </div>
      ) : (
        <div className="rounded-lg border border-stateSoft/20 bg-white/50 p-3 text-sm text-textDefault">
          Note: You can only submit profile once in 24 hours.
        </div>
      )}

      <div className={`flex ${isMobile ? 'justify-stretch' : 'justify-end'} pt-4`}>
        <Button 
          variant="primary" 
          onClick={handleSubmit}
          isLoading={isUploadingImage || isUploadingJson || isSubmittingToContract}
          disabled={isUploadingImage || isUploadingJson || isSubmittingToContract || isCooldownActive || checkingCooldown}
          className={isMobile ? 'w-full' : ''}
        >
          {isUploadingImage ? 'Uploading Image...' : 
            isUploadingJson ? 'Uploading Profile...' : 
            isSubmittingToContract ? 'Submitting to Blockchain...' :
            (isCooldownActive && cooldownEndsAt
              ? `Available ${formatCooldownTime(cooldownEndsAt)}`
              : checkingCooldown
              ? 'Checking eligibility...'
              : 'Save & Continue')}
        </Button>
      </div>

      {isInstagramModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className={`bg-white rounded-xl shadow-lg ${isMobile ? "mx-4 p-4" : "w-full max-w-md p-6"}`}>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Share on Instagram</h3>
            <p className="text-sm text-gray-600 mb-3">
              Please share this message in your Instagram story:
            </p>
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-3 text-sm text-gray-800 mb-2 break-words">
              {`🚀 Just joined Grotinz - the future of decentralized prediction markets! My wallet: ${userAddress ?? "[your wallet address]"} #Grotinz #Web3 #DeFi`}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-end mt-2">
              <Button
                variant="secondary"
                className={isMobile ? "w-full" : ""}
                onClick={async () => {
                  const text = `🚀 Just joined Grotinz - the future of decentralized prediction markets! My wallet: ${userAddress ?? "[your wallet address]"} #Grotinz #Web3 #DeFi`;
                  try {
                    await navigator.clipboard.writeText(text);
                    setInstagramCopyStatus("Message copied");
                  } catch {
                    setInstagramCopyStatus("Copy failed, copy manually");
                  }
                }}
              >
                {instagramCopyStatus || "Copy message"}
              </Button>
              <Button
                variant="primary"
                className={isMobile ? "w-full" : ""}
                onClick={() => {
                  const shareUrl = `https://www.instagram.com/create/story/`;
                  window.open(shareUrl, "_blank");
                  setIsInstagramModalOpen(false);
                }}
              >
                Okay
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileForm;