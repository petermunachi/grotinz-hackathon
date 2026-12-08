import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { validateURL } from 'utils/helpers';

import { nextStep, setFormData } from 'components/createBetPage/ducks';
import { setNftStorageApiKey } from 'components/createBetPage/ducks/nftStorageApiKey';
import { StepComponentRef } from 'components/createBetPage/MakePrediction';

import { VisibilityEnum } from '../../Other';
import { DynamicSourceInputs, Source } from '../shared/DynamicSourceInputs';
import { InfoTooltip } from '../shared/InfoTooltip';

import { CustomCheckbox } from './CustomCheckbox';
import { RadioOption } from './RadioOption';

const SetSourcesVisibility = forwardRef<StepComponentRef>((props, ref) => {
  const dispatch = useAppDispatch();

  const { reduxSources, reduxVisibility } = useAppSelector((state) => {
    const { resultSources, isListed } = state.createBetReducer.createBetForm;
    return {
      reduxSources: resultSources,
      reduxVisibility: isListed ? VisibilityEnum.PUBLIC : VisibilityEnum.PRIVATE,
    };
  }, shallowEqual);
  const reduxNftStorageApiKey = useAppSelector((state) => state.nftStorageApiKey.nftStorageApiKey);

  // --- Component State using useState ---
  const [sources, setSources] = useState<Source[]>(reduxSources);
  const [visibility, setVisibility] = useState<VisibilityEnum>(reduxVisibility);
  const [agreedToTerms, setAgreedToTerms] = useState(false); // Start as false

  const handleSourceChange = (index: number, field: keyof Source, value: string) => {
  const newSources = sources.map((source, i) => {
    if (i !== index) {
      return source;
    }

    return {
      ...source,
      [field]: value,
    };
  });

  setSources(newSources);
};

  const handleAddSource = () => {
    setSources([...sources, { title: '', url: '' }]);
  };

  const handleRemoveSource = (indexToRemove: number) => {
    setSources((currentSources) => currentSources.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = () => {
    try {
      if (sources.length === 0) {
        toast.error('Please add at least one source');
        return false;
      }

      if (!agreedToTerms) {
        toast.error('Please accept our Terms and Conditions to create the bet');
        return false;
      }

      for (let i = 0; i < sources.length; i++) {
        const { url, title } = sources[i];
        const sourceNum = i + 1;

        if (title.trim() === '') {
          toast.error(`Please add a title for Source #${sourceNum}`);
          return false;
        }
        if (title.trim().length > 32) {
          toast.error('Title must be less than 32 characters');
          return false;
        }
        if (url.trim() === '') {
          toast.error(`Please add a URL for Source #${sourceNum}`);
          return false;
        }
        if (!validateURL(url.toLowerCase())) {
          toast.error(`The URL for Source #${sourceNum} must be a valid URL`);
          return false;
        }
      }

      // Validate uniqueness of titles and URLs
      const urls = sources.map((source) => source.url);
      const titles = sources.map((source) => source.title);
      const isNotUniqueUrl = urls.some((url, i) => urls.indexOf(url) !== i);
      const isNotUniqueTitle = titles.some((title, i) => titles.indexOf(title) !== i);

      if (isNotUniqueUrl) {
        toast.error('Source URL must be unique');
        return false;
      }
      if (isNotUniqueTitle) {
        toast.error('Source title must be unique');
        return false;
      }

      const listed = visibility === VisibilityEnum.PUBLIC;
      const resultSources = sources.map((source) => ({ title: source.title, url: source.url }));
      
      dispatch(setFormData({ resultSources, isListed: listed }));
      dispatch(setNftStorageApiKey(reduxNftStorageApiKey));
      dispatch(nextStep(null));

      return true;
    } catch (error: any) {
      toast.error('An unexpected error occurred. Please try again.');
      return false;
    }
  };

  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  return (
    <div className="w-full max-w-xl mx-auto mb-8">
      <div className="text-center pb-8">
        <h1 className="text-3xl font-bold">Set Sources & Visibility</h1>
        <p className="text-textMuted mt-2">Add one or more sources and set visibility</p>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <h3 className="text-md font-semibold">Provide sources for the outcome</h3>
          <InfoTooltip message="Sources for the outcome help in validating the bet results." />
        </div>
        <DynamicSourceInputs
          sources={sources}
          onSourceChange={handleSourceChange}
          onAddSource={handleAddSource}
          onRemoveSource={handleRemoveSource}
        />
      </div>

      <hr className="my-8 border-stateSoft/10" />

      <div className="mb-8">
        <h2 className="text-base font-semibold mb-1">Set bet visibility</h2>
        <div className="space-y-1">
          <RadioOption
            id="visibility-public"
            label="Public"
            description="Anyone on the lobby can view and join this bet"
            value={VisibilityEnum.PUBLIC}
            checked={visibility === VisibilityEnum.PUBLIC}
            onChange={() => setVisibility(VisibilityEnum.PUBLIC)}
          />
          <RadioOption
            id="visibility-private"
            label="Private"
            description="Only people you invite can see and participate in this bet"
            value={VisibilityEnum.PRIVATE}
            checked={visibility === VisibilityEnum.PRIVATE}
            onChange={() => setVisibility(VisibilityEnum.PRIVATE)}
          />
        </div>
      </div>

      <hr className="my-8 border-gray-200" />

      <CustomCheckbox
        id="terms-and-conditions"
        checked={agreedToTerms}
        onChange={(isChecked) => setAgreedToTerms(isChecked)}
        label={
          <>
            I have read and agreed to{' '}
            <a href="#" target='_blank' rel="noopener noreferrer" className="text-textInformative font-semibold hover:underline">
              Terms
            {' '}and{' '}
            <a className="text-blue-600 font-semibold hover:underline">
              Conditions
            </a>
            </a>
          </>
        }
      />
    </div>
  );
});

SetSourcesVisibility.displayName = 'SetSourcesVisibility';

export default SetSourcesVisibility;
