import React from 'react';
import { BiPlus, BiSolidDollarCircle } from 'react-icons/bi';
import { IoMdThumbsUp } from 'react-icons/io';
import { MdSportsBaseball } from 'react-icons/md';
import { TiHome } from 'react-icons/ti';
import { useAppDispatch, useAppSelector } from 'redux/store';
import { CategoryIdEnum } from 'utils/categories';

import { nextStep, setCategoryId } from 'components/createBetPage/ducks';

export const categories = [
  {
    name: 'Real Estate',
    icon: <TiHome className="text-badgeBlueAccent" width={18} height={16} />,
    color: 'text-blue-500 bg-blue-50',
    id: 'real-estate',
  },
  {
    name: 'Sports',
    icon: <MdSportsBaseball className="text-greenAccent" width={18} height={16} />,
    color: 'text-green-500 bg-green-50',
    id: 'sports',
  },
  {
    name: 'Politics',
    icon: <IoMdThumbsUp className="text-orangeAccent" width={18} height={16} />,
    color: 'text-orange-500 bg-orange-50',
    id: 'politics',
  },
  {
    name: 'Crypto',
    icon: <BiSolidDollarCircle className="text-roseAccent" width={18} height={16} />,
    color: 'text-red-500 bg-red-50',
    id: 'crypto',
  },
];

const SelectCategory: React.FC = () => {

  const categoryId = useAppSelector((state) => state.createBetReducer.createBetForm?.categoryId);

  const dispatch = useAppDispatch();
  
  const handleSelectCategory = (chosenCategoryId: CategoryIdEnum) => {
    if (chosenCategoryId !== categoryId) dispatch(setCategoryId(chosenCategoryId));
    else dispatch(nextStep(null));
  };
  
  return (
    <div className="flex pt-32 w-full items-center justify-center lg:mb-20 sm:mb-20">
      <div className="text-center w-full max-w-4xl relative">
        <div className="flex items-center justify-center relative">
          <h1 className="text-3xl font-semibold">
            What&apos;s this about?
          </h1>
          <a 
            href="#"
            target="_blank" 
            rel="noopener noreferrer"
            className="absolute right-10 top-10 text-sm text-textMuted hover:text-textSubtle transition-colors hidden md:block"
          >
            Read on GitBook
          </a>
        </div>
        
        <p className="mt-2 text-textMuted">Pick a category</p>
        <a 
            href="#"
            target="_blank" 
            rel="noopener noreferrer"
            className="block mt-2 text-sm text-textMuted hover:text-textSubtle transition-colors md:hidden"
          >
            Read on GitBook
          </a>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleSelectCategory(category.id as CategoryIdEnum)}
              className="flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-xl bg-white p-4 shadow-sm transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg"
            >
              <div
                className={`flex items-center justify-center`}
              >
                <span className="text-2xl">{category.icon}</span>
              </div>
              <span className="text-lg">
                {category.name}
              </span>
            </button>
          ))}

          <button 
            className="flex h-40 w-40 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-stateSoft/15 bg-[#FAFAFA] p-4 hover:border-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2"
            onClick={() => handleSelectCategory(CategoryIdEnum.OTHER)}
          >
            <div className="flex items-center justify-center">
              <span className="text-2xl text-textSubtle"><BiPlus /></span>
            </div>
            <span className="text-lg">Others</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectCategory;