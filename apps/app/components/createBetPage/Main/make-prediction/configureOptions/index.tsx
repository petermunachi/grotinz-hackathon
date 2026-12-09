import React, { forwardRef, useImperativeHandle, useLayoutEffect, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import { useQuery } from '@apollo/client';
import networkConfig from 'config/networkConfig';
import { PAYMENT_TOKEN } from 'graphql/queries';
import { usePaymentAssetBalance } from 'hooks/usePaymentAssetBalance';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { isTestModeActivated, validateURL } from 'utils/helpers';
import { isNativePaymentToken } from 'utils/nativeAsset';
import { NumbersOfOpponentsEnum } from 'utils/types.type';
import { paymentSymbolText } from 'utils/walletNetwork';
import { useAccount } from 'wagmi';

import { nextStep, setFormData, setGlobalBetType } from 'components/createBetPage/ducks';
import { StepComponentRef } from 'components/createBetPage/MakePrediction';
import { PaymentTokenI } from 'components/shared/Types.type';

import { CustomDropdown } from '../shared/CustomDropdown';
import { DynamicOptionInputs } from '../shared/DynamicOptionInputs';
import { ImageUploadCard } from '../shared/ImageUploadCard';
import { InfoTooltip } from '../shared/InfoTooltip';
import { TextInput } from '../shared/TextInput';

interface Opponent {
  id: number;
  imageUrl: string | null;
  file?: File; 
}

export const ConfigureBetOptionsForm = forwardRef<StepComponentRef>((props, ref) => {
  const dispatch = useAppDispatch();

  useImperativeHandle(ref, () => ({
      submit: handleSubmit,
    }));

  const { 
    reduxOutcomes, 
    reduxOpponents, 
    reduxVideoSrc, 
    reduxStartingPot, 
    reduxPaymentTokenName, 
    reduxBetType 
  } = useAppSelector((state) => ({
      reduxOutcomes: state.createBetReducer.createBetForm?.outcomes,
      reduxStartingPot: state.createBetReducer.createBetForm?.startingPot,
      reduxOpponents: state.createBetReducer.createBetForm?.opponents,
      reduxVideoSrc: state.createBetReducer.createBetForm?.videoSrc,
      reduxPaymentTokenName: state.createBetReducer.createBetForm?.paymentToken?.name,
      reduxBetType: state.createBetReducer.betType,
  }), shallowEqual);

  function toLocalOpponents(input?: any[]): Opponent[] {
    if (!input || input.length === 0) return [{ id: 1, imageUrl: null }];
    return input.map((op: any, idx: number) => {
      const rawId = op?.id ?? idx + 1;
      const idNum = typeof rawId === 'number' ? rawId : parseInt(String(rawId), 10);
      return {
        id: Number.isFinite(idNum) ? idNum : idx + 1,
        imageUrl: op?.imageUrl ?? op?.image ?? null,
      };
    });
  }

  const [opponents, setOpponents] = useState<Opponent[]>(toLocalOpponents(reduxOpponents));
  const [betOptions, setBetOptions] = useState<string[]>(reduxOutcomes?.map(o => o.title) || ['', '']);
  const [betVideoUrl, setBetVideoUrl] = useState(reduxVideoSrc || '');
  const [selectedPaymentTokenName, setSelectedPaymentTokenName] = useState(reduxPaymentTokenName || '');
  const [startingPot, setStartingPot] = useState(String(reduxStartingPot || ''));
  const [betType, setBetType] = useState(reduxBetType);
  const [startingPotError, setStartingPotError] = useState<string | null>(null);
  
  const [paymentTokensData, setPaymentTokensData] = useState<PaymentTokenI[]>([]);

  const { address } = useAccount();
  const selectedPaymentToken = paymentTokensData.find((option) => option.name === selectedPaymentTokenName);

  const paymentTokenBalance = usePaymentAssetBalance({
    address,
    token: selectedPaymentToken?.address as `0x${string}` | undefined,
    chainId: networkConfig.networkId,
  });
  
  const handleAddOpponent = () => {
    const newId = opponents.length > 0 ? Math.max(...opponents.map(o => o.id)) + 1 : 1;
    setOpponents([...opponents, { id: newId, imageUrl: null }]);
  };

  const handleRemoveOpponent = (idToRemove: number) => {
    setOpponents(current => current.filter(op => op.id !== idToRemove));
  };

  const handleImageUpload = (idToUpdate: number, file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const fileType = file.type.toLowerCase();
    const isValidType = allowedTypes.includes(fileType) || 
      file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);
    
    if (!isValidType) {
      toast.error('Only JPG, JPEG, PNG, GIF, and WEBP formats are allowed');
      return;
    }

    const maxSize = 200 * 1024; // 200KB in bytes
    if (file.size > maxSize) {
      toast.error('File size must be within 200KB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const newImageUrl = reader.result as string; 
      setOpponents(current =>
        current.map(op =>
          op.id === idToUpdate ? { ...op, imageUrl: newImageUrl, file } : op
        )
      );
    };
    reader.readAsDataURL(file); 
  };
  
  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...betOptions];
    newOptions[index] = value;
    setBetOptions(newOptions);
  };
  
  const handleAddOption = () => setBetOptions([...betOptions, '']);

  const handleRemoveOption = (indexToRemove: number) => {
    setBetOptions(current => current.filter((_, index) => index !== indexToRemove));
  };

  const handleStartingPotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartingPot(e.target.value);
    if (startingPotError) {
      setStartingPotError(null);
    }
  };

  const includeTest = isTestModeActivated();
  useQuery<{ paymentTokens: PaymentTokenI[] }>(PAYMENT_TOKEN, {
    variables: { includeTest },
    onCompleted(data) {
      setPaymentTokensData(data.paymentTokens);
    },
    onError() {
      toast.error("Unable to fetch current supported payments");
    },
  });

  useLayoutEffect(() => {
    const opponentsNum = opponents.length;
    if (opponentsNum === 1) setBetType(NumbersOfOpponentsEnum.SINGLE);
    else if (opponentsNum === 2) setBetType(NumbersOfOpponentsEnum.TWO);
    else if (opponentsNum >= 3) setBetType(NumbersOfOpponentsEnum.MULTIPLE);
  }, [opponents.length]);

  const handleSubmit = () => {
    if (!opponents.some(op => op.imageUrl)) {
        return toast.error("Please upload at least one opponent image.");
    }

    if (betVideoUrl && !validateURL(betVideoUrl)) {
      return toast.error(`The url for bet video must be a valid URL`);
    }

    const images = opponents.map((op) => op.imageUrl).filter(Boolean);
    if (images.some((img, i) => images.indexOf(img) !== i)) {
      return toast.error("Images have to be unique");
    }

    const allOutcomes = betOptions.filter((opt) => opt.trim() !== "");
    if (allOutcomes.length < 2) {
      return toast.error("Please add at least two options");
    }
    if (allOutcomes.some((opt, i) => allOutcomes.indexOf(opt) !== i)) {
      return toast.error("Options have to be unique");
    }

    if (!selectedPaymentTokenName) {
      return toast.error("Please pick a payment option");
    }

    if (Number(startingPot) < 0) {
      return toast.error("Starting pot cannot be less than zero");
    }

    if (startingPot && selectedPaymentToken && paymentTokenBalance.isError) {
      return toast.error("Unable to read token balance");
    }

    if (startingPot && selectedPaymentToken && paymentTokenBalance.data) {
      const startingPotNumber = Number(startingPot);
      const balanceNumber = parseFloat(paymentTokenBalance.data.formatted || '0');

      if (!Number.isNaN(startingPotNumber) && startingPotNumber > balanceNumber) {
        const displayBalance = Number.isFinite(balanceNumber) ? balanceNumber.toFixed(2) : '0';
        const symbol = paymentSymbolText(
          selectedPaymentToken.symbol || selectedPaymentToken.name || '',
          selectedPaymentToken.address,
        );
        setStartingPotError(`Insufficient balance. You have ${displayBalance} ${symbol}`);
        return;
      }
    }
    
    const paymentToken = paymentTokensData.find((option) => option.name === selectedPaymentTokenName);
    
    const chosenOpponents = opponents
        .filter(opponent => opponent.imageUrl)
        .map((opponent) => ({
            image: opponent.imageUrl!,
            id: String(opponent.id),
        }));

    dispatch(setFormData({
        opponents: chosenOpponents,
        outcomes: allOutcomes.map(title => ({ title })),
        paymentToken,
        startingPot: Number(startingPot || 0),
        videoSrc: betVideoUrl,
    }));
    dispatch(setGlobalBetType(betType));
    dispatch(nextStep(null));
  };
  
  const paymentOptionsForDropdown = paymentTokensData.map(token => ({
    value: token.name,
    label: isNativePaymentToken(token.address) ? "USDC" : token.name,
  }));

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-xl flex flex-col">
        <main className="p-0 space-y-8">
          <div className="text-center pb-4">
            <h1 className="text-3xl font-bold">Configure bet options</h1>
            <p className="text-textMuted mt-1">Set the outcomes people can bet on</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-md font-medium">Add opponents or entities images</h3>
              <InfoTooltip message="Upload images for the entities involved in the bet." />
            </div>
            <div className="flex flex-wrap gap-4">
              {opponents.map((opponent, index) => (
                <ImageUploadCard
                  key={opponent.id}
                  imageUrl={opponent.imageUrl}
                  label={`OPPONENT ${index + 1}`}
                  onImageUpload={(file) => handleImageUpload(opponent.id, file)}
                  onDelete={index > 0 ? () => handleRemoveOpponent(opponent.id) : undefined}
                />
              ))}
              <ImageUploadCard
                label="Add opponent"
                onAdd={handleAddOpponent}
              />
            </div>
          </div>

          <div className="border border-t-0 border-stateSoft/10"></div>

          <DynamicOptionInputs
            label="Options people can bet on"
            options={betOptions}
            onOptionChange={handleOptionChange}
            onAddOption={handleAddOption}
            onRemoveOption={handleRemoveOption}
            requiredOptionsCount={2}
          />

          <div className="border border-t-0 border-stateSoft/10"></div>

          <TextInput id="betVideo" label="Bet Video (Optional)" value={betVideoUrl} onChange={(e) => setBetVideoUrl(e.target.value)} />

          <CustomDropdown
            placeholder="Select payment option"
            options={paymentOptionsForDropdown}
            value={selectedPaymentTokenName}
            onChange={setSelectedPaymentTokenName}
          />
          
          <div>
            <TextInput 
              id="startingPot" 
              label="Starting pot (optional)"
              value={startingPot} 
              onChange={handleStartingPotChange} 
              className="w-full"
              tooltip={<InfoTooltip message="This is an optional initial amount to start the bet pool." />}
              />
            {startingPotError && (
              <p className="mt-2 mx-auto text-sm text-stateRed">{startingPotError}</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
});

ConfigureBetOptionsForm.displayName = 'ConfigureBetOptionsForm';
