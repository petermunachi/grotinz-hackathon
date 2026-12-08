// Utils
import { ReactElement } from "react";
import { AiOutlineCheckCircle } from "react-icons/ai";
import { BiError } from "react-icons/bi";

interface PropsI {
  type: string;
  message: string | ReactElement;
}

const MessageBox = ({ type, message }: PropsI) => {
  return (
    <div
      className={`my-3 flex items-center overflow-hidden rounded-md px-5 py-3 ${ type === "success" ? "bg-green" : "bg-monza"
        }`}
    >
      <div className="mr-3 flex w-5 items-center justify-start">
        {type === "success" ? <AiOutlineCheckCircle size={20} color="white" /> : <BiError size={20} color="white" />}
      </div>
      <p className="flex items-center text-xs text-deepGray">{message}</p>
    </div>
  );
};

export default MessageBox;
