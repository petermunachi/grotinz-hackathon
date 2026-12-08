import { Trans, useLingui } from "@lingui/react/macro";
import { useFormikContext } from "formik";

import CustomSelect from "components/shared/CustomSelect";

import { FormLabel } from "../shared/FormWrapper";

import { FormikValuesI } from ".";

interface PropsI {
  paymentOptionNames: string[];
}

const PaymentOptions = ({ paymentOptionNames }: PropsI) => {
  const formik = useFormikContext<FormikValuesI>();
  const selectedToken = formik?.values?.selectedPaymentToken;

  const handleOnChange = (newValue: any) => {
    formik.setFieldValue("selectedPaymentToken", newValue.value);
  };

  const {t} = useLingui();

  // TODO: Remove after removing from contract
  // const allowedPaymentTokens = [
  //   "(PoS) Tether USD",
  //   "TestCoin6",
  //   "TestCoin8",
  //   "TestCoin18",
  //   "Wrapped BTC (Dummy)",
  //   "USD Coin (Dummy)",
  // ];
  // const filterPaymentOptions = paymentOptionNames.filter((paymentOptionsName) =>
  //   allowedPaymentTokens.includes(paymentOptionsName)
  // );

  const paymentOptions = paymentOptionNames.map((paymentOptionsName) => ({
    value: paymentOptionsName,
    label: paymentOptionsName,
  }));

  const defaultSelectedToken = {
    value: selectedToken,
    label: selectedToken,
  };

  return (
    <CustomSelect
      options={paymentOptions}
      name="payment-options-select"
      handleOnChange={handleOnChange}
      defaultValue={defaultSelectedToken}
      label={<FormLabel isRequired><Trans>Payment Options</Trans></FormLabel>}
      modalHeader={t`Payment Options`}
      components={{
        Input: () => <></>,
        Control: () => <></>,
      }}
      isRequired
      buttonClassName="!w-full !bg-brightGray !border-none !text-white"
      dropDownClassName="!bg-brightGray"
      modalClassName="!h-fit"
    />
  );
};

export default PaymentOptions;
