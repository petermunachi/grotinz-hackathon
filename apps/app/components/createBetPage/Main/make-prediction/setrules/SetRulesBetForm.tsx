import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useState } from 'react';
import { IoIosInformationCircleOutline } from 'react-icons/io';
import { shallowEqual } from 'react-redux';
import { toast } from 'react-toastify';
import { Trans } from '@lingui/react/macro';
import { TimeZone } from '@vvo/tzdb';
import { useMarketFeeConfig } from 'hooks/useMarketFeeConfig';
import moment from 'moment';
import Image from 'next/image';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { allTimeZones } from "utils/helpers";
import { formatFeePercent, validateHostFeePercent } from 'utils/marketFees';
import { BetDatesTypeEnum } from 'utils/types.type';

import { nextStep, setCreateBetTimeZone, setFormData } from 'components/createBetPage/ducks';
import { StepComponentRef } from 'components/createBetPage/MakePrediction';

import { CustomDropdown } from '../shared/CustomDropdown';
import { InfoTooltip } from '../shared/InfoTooltip';
import { TextInput } from '../shared/TextInput';

const ThreeDotsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="2" /><circle cx="6" cy="12" r="2" /><circle cx="18" cy="12" r="2" /></svg>
);

const timeOptions = [
  { value: "custom", label: "Custom", icon: <ThreeDotsIcon /> },
  { value: "next_week", label: "Next Week", icon: <Image src="/imgs/next_week_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "this_week", label: "This Week", icon: <Image src="/imgs/this_week_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "tomorrow", label: "Tomorrow", icon: <Image src="/imgs/tomorrow_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "today", label: "Today", icon: <Image src="/imgs/today_icon.png" alt="Custom" width={20} height={20} /> },
];

const resultTimeOptions = [
  { value: "custom", label: "Custom", icon: <ThreeDotsIcon /> },
  { value: "6hrs", label: "6hrs later", icon: <Image src="/imgs/6hrs_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "3hrs", label: "3hrs later", icon: <Image src="/imgs/3hrs_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "1hr", label: "1hr later", icon: <Image src="/imgs/1hrs_icon.png" alt="Custom" width={20} height={20} /> },
  { value: "30mins", label: "30 mins later", icon: <Image src="/imgs/30mins_icon.png" alt="Custom" width={20} height={20} /> },
];

export const SetRulesBetForm = forwardRef<StepComponentRef>((props, ref) => {
    const dispatch = useAppDispatch();
    const feeConfig = useMarketFeeConfig();

    useImperativeHandle(ref, () => ({
      submit: handleSubmit,
    }));

    const { reduxBetDates, reduxBetLimit, reduxRake, reduxMultiplier, reduxSelectedTimeZone, selectedGlobalTimeZone } = useAppSelector(
      (state) => {
        const { createBetForm, selectedTimeZone } = state.createBetReducer;
        const { betDates, betLimit, rake, multiplier } = createBetForm;

        const defaultBetDates = {
            [BetDatesTypeEnum.T_OPEN]: moment().add(6, "hours").unix(),
            [BetDatesTypeEnum.T_CLOSE]: moment().add(9, "hours").unix(),
            [BetDatesTypeEnum.T_RESOLVE]: moment().add(9, "hours").add(15, "minutes").unix(),
        };
  
        return {
          reduxBetDates: betDates || defaultBetDates,
          reduxBetLimit: betLimit,
          reduxRake: rake,
          reduxMultiplier: multiplier,
          reduxSelectedTimeZone: selectedTimeZone,
          selectedGlobalTimeZone: state.webAppReducer?.selectedGlobalTimeZone,
        };
      },
      shallowEqual
    );
  
    const [selectedTimeZone, setSelectedTimeZone] = useState<TimeZone>(
        reduxSelectedTimeZone || selectedGlobalTimeZone
    );

    const [betStartsMode, setBetStartsMode] = useState('custom');
    const [betStartsCustomDate, setBetStartsCustomDate] = useState(moment(reduxBetDates.tOpen * 1000).toDate());
    const [betStartsCustomTime, setBetStartsCustomTime] = useState(moment(reduxBetDates.tOpen * 1000).format('HH:mm'));

    const [betEndsMode, setBetEndsMode] = useState('custom');
    const [betEndsCustomDate, setBetEndsCustomDate] = useState(moment(reduxBetDates.tClose * 1000).toDate());
    const [betEndsCustomTime, setBetEndsCustomTime] = useState(moment(reduxBetDates.tClose * 1000).format('HH:mm'));

    const [resultTimeMode, setResultTimeMode] = useState('custom');
    const [resultTimeCustomDate, setResultTimeCustomDate] = useState(moment(reduxBetDates.tResolve * 1000).toDate());
    const [resultTimeCustomTime, setResultTimeCustomTime] = useState(moment(reduxBetDates.tResolve * 1000).format('HH:mm'));

    const [minBet, setMinBet] = useState(reduxBetLimit?.min?.toString() || '');
    const [maxBet, setMaxBet] = useState(reduxBetLimit?.max?.toString() || '');

    const [rake, setRake] = useState(reduxRake || '');

    const [multiplier, setMultiplier] = useState(reduxMultiplier || '');
  
    useLayoutEffect(() => {
      if (reduxSelectedTimeZone) {
        setSelectedTimeZone(reduxSelectedTimeZone);
      } else if (selectedGlobalTimeZone) {
        setSelectedTimeZone(selectedGlobalTimeZone);
      }
    }, [reduxSelectedTimeZone, selectedGlobalTimeZone]);

    // This effect resets the time to midnight when switching to a preset, which is good UX.
    useEffect(() => {
        if (betStartsMode !== 'custom') setBetStartsCustomTime('00:00');
    }, [betStartsMode]);

    useEffect(() => {
        if (betEndsMode !== 'custom') setBetEndsCustomTime('00:00');
    }, [betEndsMode]);

    useEffect(() => {
        if (resultTimeMode !== 'custom') setResultTimeCustomTime('00:00');
    }, [resultTimeMode]);

    const tOpenMoment = useMemo(() => {
        const [h, m] = (betStartsCustomTime || '00:00').split(':').map(Number);
        switch (betStartsMode) {
            case 'today': return moment().hour(h).minute(m).second(0);
            case 'tomorrow': return moment().add(1, 'day').hour(h).minute(m).second(0);
            case 'this_week': return moment().endOf('isoWeek').hour(h).minute(m).second(0);
            case 'next_week': return moment().add(1, 'week').endOf('isoWeek').hour(h).minute(m).second(0);
            case 'custom':
            default: return moment(betStartsCustomDate).hour(h).minute(m).second(0);
        }
    }, [betStartsMode, betStartsCustomDate, betStartsCustomTime]);

    const tCloseMoment = useMemo(() => {
        const [h, m] = (betEndsCustomTime || '00:00').split(':').map(Number);
        switch (betEndsMode) {
          case 'today': return moment().hour(h).minute(m).second(0);
          case 'tomorrow': return moment().add(1, 'day').hour(h).minute(m).second(0);
          case 'this_week': return moment().endOf('isoWeek').hour(h).minute(m).second(0);
          case 'next_week': return moment().add(1, 'week').endOf('isoWeek').hour(h).minute(m).second(0);
          case 'custom':
          default: return moment(betEndsCustomDate).hour(h).minute(m).second(0);
        }
    }, [betEndsMode, betEndsCustomDate, betEndsCustomTime]);

    const tResolveMoment = useMemo(() => {
        const baseTime = tCloseMoment.clone();
        switch (resultTimeMode) {
            case '30mins': return baseTime.add(30, 'minutes');
            case '1hr': return baseTime.add(1, 'hour');
            case '3hrs': return baseTime.add(3, 'hours');
            case '6hrs': return baseTime.add(6, 'hours');
            case 'custom':
            default:
                const [h, m] = (resultTimeCustomTime || '00:00').split(':').map(Number);
                return moment(resultTimeCustomDate).hour(h).minute(m).second(0);
        }
    }, [tCloseMoment, resultTimeMode, resultTimeCustomDate, resultTimeCustomTime]);
    
    const betStartsValueRenderer = () => tOpenMoment.format('MMM D, YYYY [at] h:mm A');
    const betEndsValueRenderer = () => tCloseMoment.format('MMM D, YYYY [at] h:mm A');
    const resultTimeValueRenderer = () => tResolveMoment.format('MMM D, YYYY [at] h:mm A');

    const handleSubmit = () => {
        let tOpen: number, tClose: number, tResolve: number;

        const [startH, startM] = betStartsCustomTime.split(':').map(Number);
        switch(betStartsMode) {
            case 'today': tOpen = moment().hour(startH).minute(startM).second(0).unix(); break;
            case 'tomorrow': tOpen = moment().add(1, 'day').hour(startH).minute(startM).second(0).unix(); break;
            case 'this_week': tOpen = moment().endOf('isoWeek').hour(startH).minute(startM).second(0).unix(); break;
            case 'next_week': tOpen = moment().add(1, 'week').endOf('isoWeek').hour(startH).minute(startM).second(0).unix(); break;
            case 'custom':
            default:
                tOpen = moment(betStartsCustomDate).hour(startH).minute(startM).second(0).unix();
                break;
        }

        const [endH, endM] = betEndsCustomTime.split(':').map(Number);
        switch(betEndsMode) {
            case 'today': tClose = moment().hour(endH).minute(endM).second(0).unix(); break;
            case 'tomorrow': tClose = moment().add(1, 'day').hour(endH).minute(endM).second(0).unix(); break;
            case 'this_week': tClose = moment().endOf('isoWeek').hour(endH).minute(endM).second(0).unix(); break;
            case 'next_week': tClose = moment().add(1, 'week').endOf('isoWeek').hour(endH).minute(endM).second(0).unix(); break;
            case 'custom':
            default:
                tClose = moment(betEndsCustomDate).hour(endH).minute(endM).second(0).unix();
                break;
        }

        switch(resultTimeMode) {
            case '6hrs': tResolve = moment.unix(tClose).add(6, 'hours').unix(); break;
            case '1hr': tResolve = moment.unix(tClose).add(1, 'hour').unix(); break;
            case '3hrs': tResolve = moment.unix(tClose).add(3, 'hours').unix(); break;
            case '30mins': tResolve = moment.unix(tClose).add(30, 'minutes').unix(); break;
            default:
                const [resH, resM] = resultTimeCustomTime.split(':').map(Number);
                tResolve = moment(resultTimeCustomDate).hour(resH).minute(resM).second(0).unix();
        }

        const formData = {
            betDates: { tOpen, tClose, tResolve },
            betLimit: { min: minBet ? Number(minBet) : 0, max: maxBet ? Number(maxBet) : 0 },
            rake: Number(rake),
            multiplier: Number(multiplier),
            selectedTimeZone: selectedTimeZone,
        };

        const currentTimestamp = Math.floor(moment().unix());

        if (formData.betDates.tOpen === 0 || formData.betDates.tClose === 0 || formData.betDates.tResolve === 0) {
            return toast.error("All time fields are required.");
        }

        if (!(formData.betDates.tOpen < formData.betDates.tClose)) {
          return toast.error("Bet start time must be before bet close time");
        }

        const _MIN_POSSIBLE_T_OPEN_MINUS_NOW = 300;
        if (!(currentTimestamp + _MIN_POSSIBLE_T_OPEN_MINUS_NOW <= formData.betDates.tOpen)) {
          return toast.error("Bet start time must be at least 5 minutes from now");
        }
        
        const tCreateMax = formData.betDates.tOpen + Math.floor((formData.betDates.tClose - formData.betDates.tOpen) / 10);
        if (currentTimestamp > tCreateMax) {
          return toast.error("Bet start time should be set to a future point in time");
        }
        
        const _MIN_POSSIBLE_T_RESOLVE_MINUS_T_CLOSE = 600;
        if (!(formData.betDates.tClose + _MIN_POSSIBLE_T_RESOLVE_MINUS_T_CLOSE <= formData.betDates.tResolve)) {
          return toast.error("Bet end time must be at least 10 minutes before result time");
        }
  
        if (formData.betLimit.min < 0) return toast.error("Minimum bet amount cannot be negative");
        if (formData.betLimit.max < 0) return toast.error("Maximum bet amount cannot be negative");
  
        if (formData.betLimit.min !== 0 && formData.betLimit.max !== 0) {
          if (formData.betLimit.min > formData.betLimit.max)
            return toast.error("Minimum bet amount cannot be more than maximum bet");
        }
  
        const hostFeeCheck = validateHostFeePercent(formData.rake, feeConfig.maxHostFeePercent);
        if (!hostFeeCheck.valid) return toast.error(hostFeeCheck.error ?? "Invalid host percentage");
  
        if (formData.multiplier < 1 || formData.multiplier > 99) return toast.error("Early Bird Boost must be between 1 and 99");

        dispatch(setFormData({
            betDates: formData.betDates,
            betLimit: formData.betLimit,
            rake: formData.rake,
            multiplier: formData.multiplier,
        }));
        dispatch(setCreateBetTimeZone(formData.selectedTimeZone));
        dispatch(nextStep(null));
    };
    
    const formattedTimezones = useMemo(() => {
        return allTimeZones.map((tz) => ({
            value: tz.name,
            label: `UTC (${moment.tz(tz.name).format("Z")}) ${tz.mainCities[0]}`,
            icon: `fi fi-${tz.countryCode.toLowerCase()}`,
            tzRawFormat: tz.rawFormat,
        }));
    }, []);

    const selectedTimezoneOption = useMemo(
      () => formattedTimezones.find((opt) => opt.value === selectedTimeZone?.name),
      [selectedTimeZone, formattedTimezones]
    );

    const handleTimeZoneChange = (tzName: string) => {
      const newZone = allTimeZones.find(tz => tz.name === tzName);
      if(!newZone) return;
      setSelectedTimeZone(newZone);
    };

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-xl flex flex-col">
        <main className="p-0 space-y-8">
          <div className="text-center pb-4">
            <h1 className="text-3xl font-bold">Set the rules of the bet</h1>
            <p className="text-textMuted mt-1">Choose when betting happens and how the pool works</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-md font-medium">Choose the betting window and result time</h3>
              <InfoTooltip message="Configure the start and end times for betting, and when the results will be finalized." />
            </div>
            <div className="space-y-4">
              <CustomDropdown
                  placeholder="Choose timezone"
                  options={formattedTimezones}
                  customValue={
                      selectedTimezoneOption ? (
                          <div className="flex items-center gap-1">
                              <span className={selectedTimezoneOption.icon} />
                              <span>UTC ({moment.tz(selectedTimeZone?.name).format("Z")})</span>
                              <span>{selectedTimeZone.mainCities[0]}</span>
                          </div>
                      ) : (
                          <span className="text-textMuted">{selectedTimeZone?.name}</span>
                      )
                    }
                  onChange={handleTimeZoneChange}
                  isSearchable
              />

              <CustomDropdown
                  placeholder="Bet starts"
                  customOptions={timeOptions}
                  customValue={betStartsMode}
                  onCustomChange={setBetStartsMode}
                  showTimeInputForCustom={betStartsMode === 'custom'}
                  selectedDateForCustom={betStartsCustomDate}
                  onDateChangeForCustom={setBetStartsCustomDate}
                  initialTime={betStartsCustomTime}
                  onTimeChange={setBetStartsCustomTime}
                  valueRenderer={betStartsValueRenderer}
                  showOnlyTimeInputForCustom
              />

              <CustomDropdown
                  placeholder="Bet ends"
                  customOptions={timeOptions}
                  customValue={betEndsMode}
                  onCustomChange={setBetEndsMode}
                  showTimeInputForCustom={betEndsMode === 'custom'}
                  selectedDateForCustom={betEndsCustomDate}
                  onDateChangeForCustom={setBetEndsCustomDate}
                  initialTime={betEndsCustomTime}
                  onTimeChange={setBetEndsCustomTime}
                  valueRenderer={betEndsValueRenderer}
                  showOnlyTimeInputForCustom
              />
              
              <CustomDropdown
                  placeholder="Result time"
                  customOptions={resultTimeOptions}
                  customValue={resultTimeMode}
                  onCustomChange={setResultTimeMode}
                  showTimeInputForCustom={resultTimeMode === 'custom'}
                  selectedDateForCustom={resultTimeCustomDate}
                  onDateChangeForCustom={setResultTimeCustomDate}
                  initialTime={resultTimeCustomTime}
                  onTimeChange={setResultTimeCustomTime}
                  valueRenderer={resultTimeValueRenderer}
              />
              <div className="flex items-start gap-1 text-sm" style={{ color: '#E35706' }}>
                <IoIosInformationCircleOutline className="my-auto flex-shrink-0" size={16} />
                <p>
                  <Trans>
                    You must set the result between result time and{' '}
                    {tResolveMoment.clone().add(5, 'hours').format('MMM D, YYYY [at] h:mm A')} to
                    receive your host payout.
                  </Trans>
                </p>
              </div>
            </div>
          </div>

          <div className="border border-t-0 border-stateSoft/10"></div>

          <div>
            <h3 className="text-md font-medium mb-4">The size of the bets (Optional)</h3>
            <div className="flex gap-4">
              <TextInput 
                id="minimumBet" 
                label="Minimum bet" 
                value={minBet}
                onChange={(e) => setMinBet(e.target.value)} 
                className="w-full"
                isText={false}
                tooltip={<InfoTooltip message="If Minimum bet is left unspecified (by passing no value or the value 0),
                                                the effective minimum commitment (that will be enforced as a lower limit during commitment)
                                                will be 1 (e.g. 1 wei if the currency is ETH, or 0.000001 USDC if USDC)." />}
              />

              <TextInput 
                id="maximumBet" 
                label="Maximum bet" 
                value={maxBet} 
                onChange={(e) => setMaxBet(e.target.value)} 
                className="w-full"
                isText={false}
                tooltip={<InfoTooltip message="If Maximum bet is left unspecified (by passing no value or the value 0),
                                              the effective maximum commitment will be infinite (essentially, no limit)" />}
              />
            </div>
          </div>

          <div className="space-y-4">
            <TextInput
              id="hostPercentage" 
              label="Percentage you earn as the host (%)"
              value={rake}
              hasPercentage
              max={feeConfig.maxHostFeePercent}
              allowDecimals
              onChange={(e) => setRake(e.target.value)}
              className="w-full"
              tooltip={<InfoTooltip message={`Percentage you earn as the host. Maximum ${feeConfig.maxHostFeePercent}% on this network.`} />}
            />
            {feeConfig.loading ? (
              <p className="text-sm text-textMuted">
                <Trans>Loading fee limits…</Trans>
              </p>
            ) : (
              <p className="text-sm text-textMuted">
                <Trans>
                  Platform takes{' '}
                  <span className="text-textInformative">
                    {formatFeePercent(feeConfig.protocolFeePercent)}
                  </span>{' '}
                  of market fees; you keep the remainder of your host fee.
                </Trans>
              </p>
            )}
            {Number(rake) === 0 ? (
              <p className="text-sm font-medium text-[#E35706]">
                <Trans>You set 0% host fee — you will not earn a creator payout.</Trans>
              </p>
            ) : null}

            <TextInput
              id="earlyBirdBoost"
              label="Early Bird Boost"
              value={multiplier}
              max={99}
              allowDecimals={false}
              isText={false}
              onChange={(e) => setMultiplier(e.target.value)}
              className="w-full"
              tooltip={<InfoTooltip message="Include here the time incentive for
                early bets. Integer input between 1 and 99. Higher value
                incentivizes early bets." />}
            />
          </div>
        </main>
      </div>
    </div>
  );
});

SetRulesBetForm.displayName = 'SetRulesBetForm';
