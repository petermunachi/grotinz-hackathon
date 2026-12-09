import React from "react";
import Image from "next/image";
import Link from "next/link";

interface InfoCardProps {
  bgColor: string;
  description: string;
  subDescription: string;
  buttonText?: string;
  showButton: boolean;
  imageUrl: string;
  logoUrl: string;
  infoUrl: string;
}

const InfoCard: React.FC<InfoCardProps> = ({
  bgColor,
  description,
  subDescription,
  buttonText,
  showButton,
  imageUrl,
  logoUrl,
  infoUrl,
}) => {
  return (
    <Link
      href={infoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`${bgColor} rounded-2xl p-6 flex items-center justify-between bg-cover bg-center cursor-pointer`}
      style={{ backgroundImage: `url(${imageUrl})` }}
    >
      <div>
        <Image
          src={logoUrl}
          alt="Logo"
          width={220}
          height={60}
          className="ml-1"
        />
        <p className="text-base font-semibold mt-2 ml-3">{description}</p>
        <p className="text-sm font-light mt-1 ml-3">{subDescription}</p>
      </div>
      {showButton && (
        <button className="bg-transparent border border-white bg-opacity-20 text-xs whitespace-nowrap text-white px-6 py-2 mt-12 rounded-full hover:bg-opacity-30 transition pointer-events-none">
          {buttonText}
        </button>
      )}
    </Link>
  );
};

export default InfoCard;
