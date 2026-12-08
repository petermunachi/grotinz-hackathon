import * as S from "./StyledComponents";

interface PropsI {
  className?: string;
  name: string;
  [key: string]: any;
  onChange: (e?: { target: HTMLInputElement; }) => void;
  value: boolean;
  color: string | undefined;
}

const Checkbox = ({ className, name, onChange, value, color }: PropsI) => {
  let boxShadow;
  if (color === "red") boxShadow = "0 0 0 3px pink";
  else if (color === "green") boxShadow = "0 0 0 3px green";
  else if (color === "deepGray") boxShadow = "0 0 0 3px #222222";
  else boxShadow = "0 0 0 3px pink";

  return (
    <div className={`flex items-center ${ className }`}>
      <S.HiddenCheckbox type="checkbox" id={name} name={name} onChange={onChange} />
      <S.StyledCheckbox checked={value} color={color} boxShadow={boxShadow}>
        <svg viewBox="0 0 24 24" className="fill-transparent stroke-white stroke-2">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </S.StyledCheckbox>
    </div>
  );
};

export default Checkbox;
