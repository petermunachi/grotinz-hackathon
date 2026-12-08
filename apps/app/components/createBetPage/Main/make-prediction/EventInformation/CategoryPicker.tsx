import React from 'react';
import { SubcategoryDataI } from 'utils/categories';
import { getIconForTitle } from 'utils/getIconForTitle';

export type Category = {
  name: string;
  icon: string;
};

type CategoryPickerProps = {
  label: string;
  categories: SubcategoryDataI[];
  selectedCategory: string | null;
  onSelect: (categoryName: string) => void;
};

const CategoryButton: React.FC<{ category: SubcategoryDataI; isSelected: boolean; onClick: () => void; }> = ({ category, isSelected, onClick }) => {
  const selectedClasses = 'border-2 border-badgeBlueAccent bg-badgeBlue text-badgeBlueStrong';
  const defaultClasses = 'border-none bg-stateSoft/5 hover:bg-stateSoft/10 text-textSubtle';
  
  const icon = getIconForTitle(category.title);

  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 border rounded-full px-3 py-2 w-fit ${isSelected ? selectedClasses : defaultClasses}`}
    >
      <span>{icon}</span>
      <span className="font-medium whitespace-nowrap">{category.title}</span>
    </button>
  );
};

export const CategoryPicker: React.FC<CategoryPickerProps> = ({ label, categories, selectedCategory, onSelect }) => {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <p className="text-base font-semibold">{label}</p>
      </div>
      <div className="flex flex-row flex-wrap gap-2">
        {categories.map((cat) => (
          <CategoryButton
            key={cat.id}
            category={cat}
            isSelected={selectedCategory === cat.title}
            onClick={() => onSelect(cat.title)}
          />
        ))}
      </div>
    </div>
  );
};