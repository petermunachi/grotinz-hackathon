import { AnchorHTMLAttributes } from "react";

interface PropsI extends AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
}

const YellowLink = (props: PropsI) => {
  const { children, className = "h-12", ...rest } = props;

  return (
    <a className={`${ className }
     bg-coolBlue hover:brightness-105 active:brightness-110
      flex items-center justify-center w-full border-none rounded-md text-sm font-semibold
      uppercase transition-all p-2 text-black active:shadow-around active:shadow-coolBlue
     `}
      {...rest}
    >
      {children}
    </a>
  );
};

export default YellowLink;
