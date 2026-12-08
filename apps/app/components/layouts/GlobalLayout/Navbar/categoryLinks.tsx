import { AiOutlinePlusCircle } from "react-icons/ai";
import { IoFootballOutline } from "react-icons/io5";
import { RiHome6Line } from "react-icons/ri";
import { SiBitcoincash } from "react-icons/si";
import { SlGlobe } from "react-icons/sl";
import { RoutesNamesEnum, RoutesURLsEnum } from "utils/routes.type";

const categoryLinks = [
  {
    title: "All",
    link: "/",
    icon: <RiHome6Line color="#222222" size={25} />,
  },
  {
    title: RoutesNamesEnum.SPORTS,
    link: RoutesURLsEnum.SPORTS,
    icon: <IoFootballOutline color="#222222" size={25} />,
  },
  {
    title: RoutesNamesEnum.POLITICS,
    link: RoutesURLsEnum.POLITICS,
    icon: <SlGlobe color="#222222" size={20} />,
  },
  {
    title: RoutesNamesEnum.CRYPTO,
    link: RoutesURLsEnum.CRYPTO,
    icon: <SiBitcoincash color="#222222" size={20} />,
  },
  {
    title: RoutesNamesEnum.OTHER,
    link: RoutesURLsEnum.OTHER,
    icon: <AiOutlinePlusCircle color="#222222" size={25} />,
  },
];

export default categoryLinks;
