import { useLayoutEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import { useFormik } from "formik";
import { useAppDispatch, useAppSelector } from "redux/store";
import { CATEGORIES, CategoryIdEnum, SubcategoryDataI } from "utils/categories";
import { isTestModeActivated } from "utils/helpers";

// import * as Yup from 'yup';
import { nextStep, setFormData } from "components/createBetPage/ducks";

import FormNextButton from "../shared/FormNextButton";
import FormWrapper from "../shared/FormWrapper";

// import uniqueObjectPropertyInArray from "../shared/uniqueObjectArrayYup";
import EventDescription from "./EventDescription";
import EventSubcategory from "./EventSubcategory";
import EventTitle from "./EventTitle";

export interface OptionI {
  label: string;
  value: string;
}

export interface FormValuesI {
  title: string;
  description: string;
  subcategorySubId: string;
}

// TODO: Add errors with yup validation
// Yup.addMethod(Yup.array, 'uniqueProperty', uniqueObjectPropertyInArray);

// const validationSchema = Yup.object().shape({
//   title: Yup.string().trim().max(32, "Event title must be less than 32 characters").required("Please enter the events Title"),
//   description: Yup.string().trim().max(256, "Event description must be less than 256 characters").required("Please enter the events description"),
//   subcategorySubId: Yup.string().trim().required("Please select a subcategory.")
// });

const EventInformation = () => {
  const [subcategories, setSubcategories] = useState<SubcategoryDataI[]>([]);
  const isTestMode = isTestModeActivated();
  const {t} = useLingui();

  const { reduxAppCategoryId, reduxAppSubcategorySubId, reduxTitle, reduxDescription } = useAppSelector((state) => {
    const { categoryId, subcategorySubId, title, description } = state.createBetReducer.createBetForm;
    return {
      reduxAppCategoryId: categoryId,
      reduxAppSubcategorySubId: subcategorySubId,
      reduxTitle: title,
      reduxDescription: description,
    };
  }, shallowEqual);

  const dispatch = useAppDispatch();

  const handleCategory = (theCategoryId: string): string => {
    if (theCategoryId in CATEGORIES) {
      const { subcategories } = CATEGORIES[theCategoryId as CategoryIdEnum];

      // In test-mode, include 'test' subcategory if it exists
      const filteredSubcategories = isTestMode ? subcategories : subcategories.filter(({ subid }) => subid !== "test");

      const subcategorySubids = filteredSubcategories.map(({ subid }) => subid);

      if (subcategorySubids.includes(reduxAppSubcategorySubId)) return reduxAppSubcategorySubId;
      else if (subcategorySubids.length === 1) return subcategorySubids[0];
      else if (subcategorySubids.includes("test") && isTestMode) return "test";
      else {
        dispatch(
          setFormData({
            subcategorySubId: "",
          })
        );
        return "";
      }
    } else {
      // We shouldn't end up here
    }
    return "";
  };

  const formik = useFormik({
    initialValues: {
      title: reduxTitle,
      description: reduxDescription,
      subcategorySubId: handleCategory(reduxAppCategoryId),
    },
    onSubmit: async (values: FormValuesI) => {
      if (values?.subcategorySubId == "") {
        return toast.error(t`Please select the sub-category.`);
      } else if (values?.title.trim() == "") {
        return toast.error(t`Please enter the events Title.`);
      } else if (values?.title.trim().length > 32) {
        return toast.error(t`Event's title must be less than 32 characters.`);
      } else if (values?.description.trim() == "") {
        return toast.error(t`Please enter the events description.`);
      } else if (values?.description.trim().length > 150) {
        return toast.error(t`Event's description must be less than 150 characters.`);
      }

      dispatch(
        setFormData({
          subcategorySubId: values?.subcategorySubId,
          title: values?.title.trim(),
          description: values?.description.trim(),
        })
      );
      dispatch(nextStep(null));
    },
  });

  useLayoutEffect(() => {
    if (reduxAppCategoryId in CATEGORIES) {
      const { subcategories } = CATEGORIES[reduxAppCategoryId as CategoryIdEnum];
      
      // In test-mode, include 'test' subcategory if it exists
      const filteredSubcategories = isTestMode ? subcategories : subcategories.filter(({ subid }) => subid !== "test");
      setSubcategories(filteredSubcategories);
    }
  }, [reduxAppCategoryId, reduxAppSubcategorySubId]);

  return (
    <FormWrapper formik={formik} onSubmit={formik.handleSubmit}>
      {subcategories?.length > 1 ? <EventInformation.Subcategory subcategories={subcategories} /> : ""}
      <EventInformation.Title />
      <EventInformation.Description />
      <FormNextButton>
        <Trans>Next Step</Trans>
      </FormNextButton>
    </FormWrapper>
  );
};

EventInformation.Subcategory = EventSubcategory;
EventInformation.Title = EventTitle;
EventInformation.Description = EventDescription;

export default EventInformation;
