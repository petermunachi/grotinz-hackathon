import React, { forwardRef, useEffect,useImperativeHandle,useLayoutEffect, useState } from 'react';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import { Trans, useLingui } from '@lingui/react/macro';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { CATEGORIES, CategoryIdEnum, SubcategoryDataI } from 'utils/categories';
import { isTestModeActivated } from 'utils/helpers';

import { nextStep, setFormData } from 'components/createBetPage/ducks';
import { StepComponentRef } from 'components/createBetPage/MakePrediction';

import { TextAreaInput } from '../shared/TextAreaInput';
import { TextInput } from '../shared/TextInput';

import { CategoryPicker } from './CategoryPicker';

export const EventInformationForm = forwardRef<StepComponentRef>((props, ref) => {
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [subcategories, setSubcategories] = useState<SubcategoryDataI[]>([]);

  const isTestMode = isTestModeActivated();
  const dispatch = useAppDispatch();
  const {t} = useLingui();

  useImperativeHandle(ref, () => ({
    submit: handleSubmit,
  }));

  const { reduxAppCategoryId, reduxAppSubcategorySubId, reduxTitle, reduxDescription } = useAppSelector((state) => {
    const { categoryId, subcategorySubId, title, description } = state.createBetReducer.createBetForm;
    return {
      reduxAppCategoryId: categoryId,
      reduxAppSubcategorySubId: subcategorySubId,
      reduxTitle: title,
      reduxDescription: description,
    };
  }, shallowEqual);

  useLayoutEffect(() => {
    if (reduxAppCategoryId in CATEGORIES) {
      const { subcategories: allSubcategories } = CATEGORIES[reduxAppCategoryId as CategoryIdEnum];
      const filtered = isTestMode ? allSubcategories : allSubcategories.filter(({ subid }) => subid !== "test");
      setSubcategories(filtered);
    }
  }, [reduxAppCategoryId, isTestMode]);

  useEffect(() => {
    setEventTitle(reduxTitle);
    setEventDescription(reduxDescription);

    if (subcategories.length > 0) {
      const subcategorySubids = subcategories.map(({ subid }) => subid);
      let initialSubId = '';

      if (subcategorySubids.includes(reduxAppSubcategorySubId)) {
        initialSubId = reduxAppSubcategorySubId;
      } else if (subcategorySubids.length === 1) {
        initialSubId = subcategorySubids[0];
      }
      setSelectedSubcategoryId(initialSubId);
    }
  }, [reduxTitle, reduxDescription, reduxAppSubcategorySubId, subcategories]);

  const handleSubcategorySelect = (selectedTitle: string) => {
    const selected = subcategories.find(sub => sub.title === selectedTitle);
    if (selected) {
      setSelectedSubcategoryId(selected.subid);
    }
  };

  const handleSubmit = () => {
    const trimmedTitle = eventTitle.trim();
    const trimmedDescription = eventDescription.trim();

    // Validation checks
    if (selectedSubcategoryId.trim() === "") {
      return toast.error(t`Please select a sub-category.`);
    }
    if (trimmedTitle === ``) {
      return toast.error(t`Please enter the event's title.`);
    }
    if (trimmedTitle.length > 32) {
      return toast.error(t`The event title must be 32 characters or less.`);
    }
    if (trimmedDescription === ``) {
      return toast.error(t`Please enter the event's description.`);
    }
    if (trimmedDescription.length > 150) {
      return toast.error(t`The event description must be 150 characters or less.`);
    }

    dispatch(
      setFormData({
        subcategorySubId: selectedSubcategoryId,
        title: trimmedTitle,
        description: trimmedDescription,
      })
    );
    dispatch(nextStep(null));
  };

  const selectedCategoryTitle = subcategories.find(sub => sub.subid === selectedSubcategoryId)?.title || null;

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-2xl flex flex-col">
        <main className="p-0 mt-4 space-y-8">
          <div className="text-center pb-3">
            <h1 className="text-3xl font-bold">
              <Trans>Add event information</Trans>
            </h1>
            <p className="text-textMuted mt-1">
              <Trans>Provide more details</Trans>
            </p>
          </div>

          <CategoryPicker
            label={t`Pick Subcategory`}
            categories={subcategories}
            selectedCategory={selectedCategoryTitle}
            onSelect={handleSubcategorySelect}
          />

          <div className="border-t border-stateSoft/10"></div>
          
          <TextInput
            id="eventTitle"
            label={t`Provide event title`}
            value={eventTitle}
            onChange={(e) => setEventTitle(e.target.value)}
          />
          
          <TextAreaInput
            id="eventDescription"
            label={t`Describe the outcome/purpose of this bet`}
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
            maxLength={150}
          />
        </main>
      </div>
    </div>
  );
});

EventInformationForm.displayName = 'EventInformationForm';
