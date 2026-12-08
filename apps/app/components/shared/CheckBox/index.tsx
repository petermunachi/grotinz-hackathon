import CheckBox from "./CheckBox";

interface PropsI {
  className?: string;
  checkBoxClassName?: string;
  name: string;
  [key: string]: any;
  text: string | React.ReactNode;
  onChange: (e: { target: HTMLInputElement; } | any) => void;
  value: boolean;
  color?: string;
}

const CheckboxWithLabel = ({ className = "", checkBoxClassName = "", name, text, onChange, value, color }: PropsI) => {
  return (
    <label className={`flex w-fit cursor-pointer gap-3 ${ className }`}>
      <CheckBox className={checkBoxClassName} value={value} name={name} color={color} onChange={onChange} />
      <span className="text-sm text-deepGray">{text}</span>
    </label>
  );
};

export default CheckboxWithLabel;
