import { useLayoutEffect, useState } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { useQuery } from "@apollo/client";
import { Trans, useLingui } from "@lingui/react/macro";
import { useFormik } from "formik";
import { PAYMENT_TOKEN } from "graphql/queries";
import { useAppDispatch, useAppSelector } from "redux/store";
import { isTestModeActivated, validateURL } from "utils/helpers";
import notify from "utils/notify";
import { LogType, NumbersOfOpponentsEnum } from "utils/types.type";

// import * as Yup from 'yup';
import { LocalOpponentI, nextStep, OptionI, setFormData, setGlobalBetType } from "components/createBetPage/ducks";
import { IndexableI, OpponentI, PaymentTokenI } from "components/shared/Types.type";

import FormNextButton from "../shared/FormNextButton";
import FormWrapper from "../shared/FormWrapper";

import BetVideo from "./BetVideo";
// import uniqueObjectPropertyInArray from "../shared/uniqueObjectArrayYup";
import Opponents from "./Opponents";
import Options from "./Options";
import PaymentOptions from "./PaymentOptions";
import SelectOpponentsNum from "./SelectOpponentsNum";
import StartingPot from "./StartingPot";

export interface HTMLInputEvent extends React.ChangeEvent<HTMLInputElement> {
  target: HTMLInputElement & EventTarget;
}

export interface FormikValuesI {
  betType: NumbersOfOpponentsEnum | null;
  options: OptionI[];
  opponents: (OpponentI | LocalOpponentI)[];
  videoSrc: string;
  selectedPaymentToken: string;
  startingPot: number;
}

// declare module 'yup' {
//   // tslint:disable-next-line
//   interface ArraySchema<T> {
//     uniqueProperty(property: 'title' | 'image', message?: any): ArraySchema<T>;
//   }
// }

// Yup.addMethod(Yup.array, 'uniqueProperty', uniqueObjectPropertyInArray);

// const validationSchema = Yup.object().shape({
//   selectedPaymentToken: Yup.string().trim().required("Please pick a payment Option"),
//   opponents: Yup.array().of(
//     Yup.object().shape({
//       title: Yup.string().trim().max(32, 'Title must be less than 32 characters').required('Please add a title'),
//       id: Yup.string().trim().required(),
//     })
//   )
//     .min(1, "Please add at least one opponent")
//     .uniqueProperty('title', 'Name must be unique'),
//   options: Yup.array().of(
//     Yup.object().shape({
//       title: Yup.string().trim().max(32, 'Title must be less than 32 characters').required('Please enter a name'),
//       image: Yup.string().required("Please upload an image"),
//       id: Yup.string().trim().required(),
//     })
//   )
//     .min(2, "Please add at least two options")
//     .uniqueProperty('title', 'Title must be unique')
//     .uniqueProperty('image', 'Image must be unique'),
//   startingPot: Yup.number().min(0, "Starting pot can not be less than zero").required(),
// });

const BetOptionDetails = () => {
  const [paymentOption, setPaymentOption] = useState<PaymentTokenI[]>([]);
  const [paymentOptionNames, setPaymentOptionNames] = useState<string[]>([]);
  const {t} = useLingui();

  const includeTest = isTestModeActivated();

  const { reduxOutcomes, reduxOpponents, reduxVideoSrc, reduxStartingPot, reduxPaymentTokenName, reduxBetType } =
    useAppSelector((state) => {
      const { createBetForm, betType } = state.createBetReducer;

      return {
        reduxOutcomes: createBetForm?.outcomes,
        reduxStartingPot: createBetForm?.startingPot,
        reduxOpponents: createBetForm?.opponents,
        reduxVideoSrc: createBetForm?.videoSrc,
        reduxPaymentTokenName: createBetForm?.paymentToken?.name,
        reduxBetType: betType,
      };
    }, shallowEqual);

  const dispatch = useAppDispatch();

  const formik = useFormik({
    initialValues: {
      opponents: reduxOpponents,
      videoSrc: reduxVideoSrc,
      selectedPaymentToken: reduxPaymentTokenName,
      options: reduxOutcomes,
      startingPot: reduxStartingPot,
      betType: reduxBetType,
    } as FormikValuesI,
    onSubmit: async (values: FormikValuesI) => {
      if (opponentsNum > 1) {
        for (let i = 0; i < opponentsNum; i++) {
          const image = values?.opponents[i].image;

          if (!image) return toast.error(`Please upload an image for opponent #${ i + 1 }`);
        }
      } else if (opponentsNum === 1) {
        if (values?.opponents[0].image === "") return toast.error(t`Please upload an image`);
      }

      const videoSrc = values.videoSrc;
      if (values.videoSrc && !validateURL(values.videoSrc)) {
        return toast.error(t`The url for bet video must be a valid URL`);
      }

      const images = values?.opponents.map((opponent) => opponent.image);

      const allOutcomes: OptionI[] = Object.keys(values?.options)
        .filter((key) => (values?.options as IndexableI)[key].title.trim() !== "")
        .map((key) => (values?.options as IndexableI)[key]);

      const isNotUniqueImage = images.some((image, i) => images.indexOf(image) !== i);

      if (isNotUniqueImage) return toast.error(t`Images have to be unique`);

      if (allOutcomes.length < 2) {
        if (allOutcomes.length === 0) toast.error(t`Please add at least two options`);
        else if (allOutcomes.length === 1) toast.error(t`Please add at least one more option`);
        return;
      }

      const isNotUniqueOptions =
        allOutcomes.filter((option) => allOutcomes.filter((theOption) => theOption.title === option.title).length > 1)
          .length > 0;

      if (isNotUniqueOptions) return toast.error(t`Options have to be unique`);

      if (values?.selectedPaymentToken === "") return toast.error(t`Please pick a payment Option`);

      if (Number(values.startingPot) < 0) return toast.error(t`Starting pot can not be less than zero`);

      const paymentToken = paymentOption.find((option) => option.name == values?.selectedPaymentToken);

      const chosenOpponent = values?.opponents.map((opponent) => ({
        image: opponent.image.trim(),
        id: opponent.id.trim(),
      }));

      dispatch(
        setFormData({
          opponents: chosenOpponent,
          outcomes: allOutcomes,
          paymentToken,
          startingPot: Number(values?.startingPot),
          videoSrc,
        })
      );
      dispatch(setGlobalBetType(values?.betType));
      dispatch(nextStep(null));
    },
  });
  const opponentsNum = formik?.values?.opponents.length;

  const { } = useQuery<{ paymentTokens: PaymentTokenI[]; }>(PAYMENT_TOKEN, {
    variables: {
      includeTest,
    },
    onCompleted (data) {
      const paymentTokens = data.paymentTokens;

      const currencyNames = paymentTokens.map(({ name }) => name);

      setPaymentOptionNames(currencyNames);
      setPaymentOption(paymentTokens);
    },
    onError (error) {
      toast.error(t`Unable to fetch current supported payments`);
      if (error instanceof Error) {
        notify(`Fetching payment method failed with: ${ error.message }`, LogType.ERROR);
      }
    },
  });

  useLayoutEffect(() => {
    const handleSetFormBetType = (value: NumbersOfOpponentsEnum) => {
      formik.setFieldValue("betType", value);
    };

    if (opponentsNum === 1) handleSetFormBetType(NumbersOfOpponentsEnum.SINGLE);
    else if (opponentsNum === 2) handleSetFormBetType(NumbersOfOpponentsEnum.TWO);
    else if (opponentsNum >= 3) handleSetFormBetType(NumbersOfOpponentsEnum.MULTIPLE);
  }, [opponentsNum]);

  return (
    <FormWrapper formik={formik} onSubmit={formik.handleSubmit}>
      <BetOptionDetails.SelectOpponentsNum />
      {formik?.values?.betType && (
        <>
          <BetOptionDetails.Opponents />
          <BetOptionDetails.BetVideo />
          <BetOptionDetails.Options />
          <BetOptionDetails.PaymentOptions paymentOptionNames={paymentOptionNames} />
          <BetOptionDetails.StartingPot />
          <FormNextButton>
            <Trans>Next Step</Trans>
          </FormNextButton>
        </>
      )}
    </FormWrapper>
  );
};

BetOptionDetails.SelectOpponentsNum = SelectOpponentsNum;
BetOptionDetails.BetVideo = BetVideo;
BetOptionDetails.Opponents = Opponents;
BetOptionDetails.Options = Options;
BetOptionDetails.PaymentOptions = PaymentOptions;
BetOptionDetails.StartingPot = StartingPot;

export default BetOptionDetails;
