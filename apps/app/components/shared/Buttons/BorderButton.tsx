import { ButtonHTMLAttributes } from "react";
interface PropsI extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  isLoading?: boolean;
}

const BorderButton = (props: PropsI) => {
  const { children, className = "h-12", disabled, type = "button", icon, isLoading, ...rest } = props;

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`${ className } text-black flex items-center justify-center border border-black rounded-full p-2
       transition-all active:shadow-around active:shadow-brightGray font-semibold
       ${ (disabled || isLoading) ? "brightness-90 hover:brightness-90 cursor-not-allowed" : "hover:brightness-105 active:brightness-110" }
       `}
      {...rest}
    >
      {isLoading ? (
        <svg
          className="animate-spin h-5 w-5 text-white"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      ) : (
        <>
          {icon && <span className="mr-2">{icon}</span>}
          {children}
        </>
      )}
    </button>
  );
};

export default BorderButton;
