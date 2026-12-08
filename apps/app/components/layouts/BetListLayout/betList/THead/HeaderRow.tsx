import { FaChevronDown } from "react-icons/fa";
import { coolBlue } from "styles/colors";
import { DirectionsEnum } from "utils/types.type";

interface PropsI {
  children?: React.ReactNode;
  title?: string;
  className?: string;
  orderDirection?: DirectionsEnum | null;
  onClick?: () => void;
}

const HeaderRow = ({ children, className = "", title = "", orderDirection, onClick }: PropsI) => {
  return (
    <th
      className={`flex h-12 items-center gap-3 text-left font-medium ${ className }`}
    >
      {title ? <h2 className="text-lg font-semibold uppercase md:text-xl">{title}</h2> : ""}
      {children}
      {onClick && (
        <button
          type="button"
          aria-label="Trigger-sort"
          className={`flex items-center justify-center transition-all
                      ${ orderDirection === DirectionsEnum.ASCEND ? "rotate-180" : "rotate-0" }`}
          onClick={onClick}
        >
          <FaChevronDown color={coolBlue} size={18} />
        </button>
      )}
    </th>
  );
};

export default HeaderRow;
