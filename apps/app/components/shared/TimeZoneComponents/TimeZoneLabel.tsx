import LabelsFlag from "./LabelsFlag";
import LabelsText from "./LabelsText";

interface PropsI {
  countryCode: string;
  countryName: string;
  name: string;
  label: string;
  isShowFlag?: boolean;
  className?: string;
}

const TimeZoneLabel = ({ countryCode, countryName, name, label, isShowFlag, className = "" }: PropsI) => {

  if (countryCode && countryName) {
    if (isShowFlag) {
      return (
        <LabelsFlag
          countryCode={countryCode}
          countryName={countryName}
        />
      );
    } else if (name && label) {
      return (
        <div className={`relative flex items-center gap-3 ${ className }`}>
          <LabelsFlag
            countryCode={countryCode}
            countryName={countryName}
          />
          <LabelsText
            name={name}
            label={label}
          />
        </div>
      );
    } else return <></>;
  } else return <></>;
};

export default TimeZoneLabel;
