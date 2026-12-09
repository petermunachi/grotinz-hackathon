import moment from "moment-timezone";

const LabelsText = ({ name, label }: { name: string; label: string; }) => {
  return (
    <p className="overflow-hidden text-ellipsis whitespace-nowrap text-left">
      <span className="opacity-50">(UTC {moment.tz(name).format("Z")})</span> {label}
    </p>
  );
};

export default LabelsText;
