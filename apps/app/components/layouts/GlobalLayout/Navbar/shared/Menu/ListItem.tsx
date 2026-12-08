import React from "react";
import Link from "next/link";
import { useRouter } from "next/router";

import { VoidFunctionT } from "components/shared/Modals/PopperModal";

interface PropsI {
  link: {
    title: string;
    url: string;
  };
  handleClose: VoidFunctionT;
  className?: string;
}

const ListItem = ({ link, className = "", handleClose }: PropsI) => {
  const { pathname } = useRouter();
  const isActive = pathname === link.url;

  return (
    <li>
      <Link
        href={link.url}
        className={`flex items-center gap-3 rounded-lg p-2 mb-1 text-left capitalize md:bg-transparent
                    ${ isActive ? "pointer-events-none !bg-[#F4F4F4]" : "md:hover:bg-[#F4F4F4]" }
                  text-deepGray transition-all ${ className }`}
        onClick={handleClose}
      >
        <p className={isActive ? "brightness-[0.66]" : ""}>{link.title}</p>
      </Link>
    </li>
  );
};

export default ListItem;
