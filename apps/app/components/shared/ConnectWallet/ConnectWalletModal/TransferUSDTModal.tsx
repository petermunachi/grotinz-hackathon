import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import { useQuery } from "@apollo/client";
import { useEthersSigner } from "connectors/ethers";
import { ethers } from "ethers";
import { useFormik } from "formik";
import { PAYMENT_TOKEN } from "graphql/queries";
import usePersistTxToast from "hooks/usePersistTxToast";
import { useAppDispatch } from "redux/store";
import { convertNumToBigInt, formatNumber, isCorrectNetwork, isTestModeActivated, showError } from "utils/helpers";
import notify from "utils/notify";
import { LogType } from "utils/types.type";
import { useAccount } from "wagmi";
import { getUserBalance, transferToken } from "web3Api/tokenContract";
import * as Yup from "yup";

import { webAppReducerActions } from "components/ducks";
import BorderButton from "components/shared/Buttons/BorderButton";
import CustomSelect from "components/shared/CustomSelect";
import FormInput from "components/shared/formComponents/FormInput";
import RetryCounter from "components/shared/RetryCounter";
import { PaymentTokenI } from "components/shared/Types.type";

const transferSchema = Yup.object().shape({
  receiver: Yup.string().trim().required("Required"),
  transferToken: Yup.string().required("Please select a token"),
  amount: Yup.number().min(0, "The amount must be more than 0.").required("Please add an amount."),
});

interface FormValuesI {
  receiver: string;
  transferToken: string;
  amount: number | "";
}

const TransferUSDTModal = () => {
  const { address, chainId } = useAccount();
  const signer = useEthersSigner();

  const { persistTxToast } = usePersistTxToast();

  const dispatch = useAppDispatch();

  const mineToastId = useRef<any>(null);

  const isRightNetwork = isCorrectNetwork(chainId);
  
  const includeTest = isTestModeActivated();

  const [paymentOption, setPaymentOption] = useState<PaymentTokenI[]>([]);

  const { } = useQuery<{ paymentTokens: PaymentTokenI[]; }>(PAYMENT_TOKEN, {
      variables: {
        includeTest,
      },
      onCompleted (data) {
        const paymentTokens = data.paymentTokens;
        setPaymentOption(paymentTokens);
      },
      onError (error) {
        toast.error("Unable to fetch current supported payments");
        if (error instanceof Error) {
          notify(`Fetching payment method failed with: ${ error.message }`, LogType.ERROR);
        }
      },
    });

  const paymentOptions = paymentOption.map(token => ({
    value: token.symbol || token.name,
    label: token.symbol || token.name,
  }));

  const formik = useFormik({
    initialValues: {
      receiver: "",
      transferToken: "",
      amount: "",
    },
    validationSchema: transferSchema,
    onSubmit: async (values: FormValuesI, { setSubmitting }: any) => {
      try {
        if (!address || !signer || !isRightNetwork)
          return toast.error("Please connect your wallet to make this transaction");

        const selectedToken = paymentOption.find(token => 
          (token.symbol || token.name) === values.transferToken
        );
        
        if (!selectedToken) {
          return toast.error("Selected token not found");
        }

        const amount = convertNumToBigInt(10, selectedToken.decimals, values.amount);

        const tokenBalanceInBigInt = await getUserBalance(signer, selectedToken.address, address);

        if (tokenBalanceInBigInt.raw.lt(amount)) {
          const currentTokenBalance = formatNumber(
            Number(ethers.utils.formatUnits(tokenBalanceInBigInt.raw, selectedToken.decimals)).toFixed(2)
          );
          toast.error(`Current ${ selectedToken.symbol || selectedToken.name } Balance is ${ currentTokenBalance }`);
          return;
        }

        setSubmitting(true);

        const hash = await transferToken(signer, selectedToken.address, values.receiver, amount);
        if (hash) {
          dispatch(webAppReducerActions.setSentTransactionHash(hash));

          mineToastId.current = persistTxToast("Token transfer waiting to be mined at", hash);

        }
      } catch (error: any) {
        const { shortMessage, longMessage } = showError(error);
        toast.error(shortMessage);
        notify(`Transfer token failed with: ${ longMessage?.toString() }`, LogType.ERROR);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleOnChange = (newValue: any) => {
    formik.setFieldValue("transferToken", newValue.value);
  };

  const selectValue = {
    label: formik.values.transferToken,
    value: formik.values.transferToken,
  };

  let buttonText;
  if (!formik.values?.receiver) buttonText = "Add Receiver Address";
  else if (!formik.values?.transferToken) buttonText = "Select Token";
  else if (!formik.values?.amount) buttonText = "Add Amount";
  else buttonText = "Transfer";

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-6">
      <FormInput
        id="receiver"
        name="receiver"
        type="text"
        placeholder="Receiver Address"
        onChange={formik.handleChange}
      />
      <CustomSelect
        options={paymentOptions}
        name="transfer-token-select"
        handleOnChange={handleOnChange}
        value={selectValue}
        modalHeader="Transfer Token"
        placeholder="Select Token"
        components={{
          Input: () => <></>,
          Control: () => <></>,
        }}
        buttonClassName="!w-full !text-base !h-full"
        dropDownClassName="!text-base"
        modalClassName="!h-fit"
        wrapperClassName="w-full"
        isWhite
      />
      <FormInput
        id="amount"
        name="amount"
        type="number"
        placeholder="Amount"
        onChange={formik.handleChange}
        autoComplete="off"
        min="0"
      />
      <BorderButton
        type="submit"
        className="text-sm w-full !py-4"
        disabled={!formik.values?.receiver || !formik.values?.transferToken || !formik.values?.amount}
      >
        {formik.isSubmitting ? (
          <RetryCounter cancelSubmitting={() => formik.setSubmitting(false)} />
        ) : (
          buttonText
        )}
      </BorderButton>
    </form>
  );
};

export default TransferUSDTModal;
