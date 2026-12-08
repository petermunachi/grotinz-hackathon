import { useLayoutEffect } from "react";
import { shallowEqual } from "react-redux";
import { toast } from "react-toastify";
import { Trans, useLingui } from "@lingui/react/macro";
import { TimeZone } from "@vvo/tzdb";
import assert from "assert";
import { useFormik } from "formik";
import moment from "moment";
import { useAppDispatch, useAppSelector } from "redux/store";
import { BetDatesTypeEnum } from "utils/types.type";

import { BetDatesI, BetLimitI, nextStep, setCreateBetTimeZone, setFormData } from "components/createBetPage/ducks";

import FormNextButton from "../shared/FormNextButton";
import FormWrapper from "../shared/FormWrapper";

import Booster from "./Booster";
import DateOfBets from "./DateOfBets";
import Host from "./Host";
import SizeOfBets from "./SizeOfBets";

export interface FormValuesI {
  betDates: BetDatesI;
  betLimit: BetLimitI;
  rake: number;
  multiplier: number;
  selectedTimeZone: TimeZone;
}

const BetDetails = () => {
  const selectedGlobalTimeZone = useAppSelector((state) => state.webAppReducer?.selectedGlobalTimeZone);
  const { reduxBetDates, reduxBetLimit, reduxRake, reduxMultiplier, reduxSelectedTimeZone } = useAppSelector(
    (state) => {
      const { createBetForm, selectedTimeZone } = state.createBetReducer;
      const { betDates, betLimit, rake, multiplier } = createBetForm;

      let newBetDates;
      if (betDates) newBetDates = betDates;
      else {
        newBetDates = {
          [BetDatesTypeEnum.T_OPEN]: moment().add(6, "hours").unix(),
          [BetDatesTypeEnum.T_CLOSE]: moment().add(9, "hours").unix(),
          [BetDatesTypeEnum.T_RESOLVE]: moment().add(12, "hours").unix(),
        };
      }
      return {
        reduxBetDates: newBetDates,
        reduxBetLimit: betLimit,
        reduxRake: rake,
        reduxMultiplier: multiplier,
        reduxSelectedTimeZone: selectedTimeZone,
      };
    },
    shallowEqual
  );

  const dispatch = useAppDispatch();
  const {t} = useLingui();

  const formik = useFormik({
    initialValues: {
      betDates: reduxBetDates,
      betLimit: reduxBetLimit,
      rake: reduxRake,
      multiplier: reduxMultiplier,
      selectedTimeZone: reduxSelectedTimeZone || selectedGlobalTimeZone,
    } as FormValuesI,
    onSubmit: async (values: FormValuesI) => {
      const currentTimestamp = Math.floor(moment().unix());

      if (values?.betDates.tOpen === 0) {
        return toast.error(t`Bet start time is required`);
      }
      if (values?.betDates.tClose === 0) {
        return toast.error(t`Bet close time is required`);
      }
      if (values?.betDates.tResolve === 0) {
        return toast.error(t`Result time is required`);
      }

      // Here we mirror the check done in VirtualMarketCreationParamsUtils.sol,
      // to avoid an on-chain InvalidTimeline error.
      if (!(values?.betDates.tOpen < values?.betDates.tClose)) {
        return toast.error(t`Bet start time must be before bet close time`);
      }
      // Here we mirror the check done in VirtualMarketCreationParamsUtils.sol,
      // to avoid an on-chain TooLate error.
      assert(values?.betDates.tOpen < values?.betDates.tClose);
      const tCreateMax = values?.betDates.tOpen + Math.floor((values?.betDates.tClose - values?.betDates.tOpen) / 10);
      if (currentTimestamp > tCreateMax) {
        return toast.error(t`Bet start time should be set to a future point in time`);
      }
      // Here we mirror the check done in VirtualMarketCreationParamsUtils.sol,
      // to avoid an on-chain InvalidTimeline error.
      const _MAX_POSSIBLE_BLOCK_TIMESTAMP_DISCREPANCY = 60;
      const _MIN_POSSIBLE_T_RESOLVE_MINUS_T_CLOSE = 10 * _MAX_POSSIBLE_BLOCK_TIMESTAMP_DISCREPANCY;

      if (!(values?.betDates.tClose + _MIN_POSSIBLE_T_RESOLVE_MINUS_T_CLOSE <= values?.betDates.tResolve)) {
        return toast.error(t`Bet end time must be at least 10 minutes before result time`);
      }

      if (values?.betLimit.min && Number(values?.betLimit.min) < 0)
        return toast.error(t`Minimum bet amount cannot be negative`);
      if (values?.betLimit.max && Number(values?.betLimit.max) < 0)
        return toast.error(t`Maximum bet amount cannot be negative`);

      if (Number(values?.betLimit.min) !== 0 && Number(values?.betLimit.max) !== 0) {
        if (Number(values?.betLimit.min) > Number(values?.betLimit.max))
          return toast.error(t`Minimum bet amount cannot be more than maximum bet`);
      }

      if (Number(values?.rake) < 0 || Number(values?.rake) > 20) return toast.error(t`Host must be between 0 and 20`);

      if (Number(values?.multiplier) < 1 || Number(values?.multiplier) > 99)
        return toast.error(t`Booster must be between 1 and 99`);

      dispatch(
        setFormData({
          betDates: values?.betDates,
          betLimit: values?.betLimit,
          rake: values?.rake,
          multiplier: values?.multiplier,
        })
      );
      dispatch(setCreateBetTimeZone(values?.selectedTimeZone));
      dispatch(nextStep(null));
    },
  });

  useLayoutEffect(() => {
    if (!reduxSelectedTimeZone) {
      //INFO If there is no specific time zone selected by the user yet => get global time zone
      dispatch(setFormData({ selectedTimeZone: selectedGlobalTimeZone }));
    }
  }, [reduxSelectedTimeZone]);

  return (
    <FormWrapper formik={formik} onSubmit={formik.handleSubmit}>
      <DateOfBets />
      <SizeOfBets />
      <Host />
      <Booster />
      <FormNextButton><Trans>Next Step</Trans></FormNextButton>
    </FormWrapper>
  );
};

export default BetDetails;
