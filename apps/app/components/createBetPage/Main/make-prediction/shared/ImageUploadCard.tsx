import React, { useRef } from 'react';
import { FaTrash } from 'react-icons/fa';
import { IoAdd } from 'react-icons/io5';
import { MdUpload } from 'react-icons/md';
import { toast } from 'react-toastify';
import Image from 'next/image';

type ImageUploadCardProps = {
  label: string;
  imageUrl?: string | null;
  onImageUpload?: (file: File) => void;
  onDelete?: () => void;
  onAdd?: () => void;
  className?: string;
};

export const ImageUploadCard: React.FC<ImageUploadCardProps> = ({
  label,
  imageUrl,
  onImageUpload,
  onDelete,
  onAdd,
  className = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCardClick = () => {
    if (onAdd) {
      onAdd();
    } else if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const fileType = file.type.toLowerCase();
    const isValidType = allowedTypes.includes(fileType) || 
      file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/);
    
    if (!isValidType) {
      toast.error('Only JPG, JPEG, PNG, GIF, and WEBP formats are allowed');
      if (event.target) {
        event.target.value = '';
      }
      return;
    }

    const maxSize = 200 * 1024; // 200KB in bytes
    if (file.size > maxSize) {
      toast.error('File size must be within 200KB');
      if (event.target) {
        event.target.value = '';
      }
      return;
    }

    if (onImageUpload) {
      onImageUpload(file);
    }
    if (event.target) {
      event.target.value = '';
    }
  };

  if (onAdd) {
    return (
      <button
        type="button"
        onClick={handleCardClick}
        className={`relative flex flex-col items-center justify-center p-4 h-40 w-40 rounded-xl border border-dashed border-stateSoft/15
                    bg-transparent hover:border-stateSoft/25 hover:text-textSubtle transition-all duration-200 
                    group ${className}`}
      >
        <div className="flex items-center justify-center w-[74px] h-[74px] bg-bgMuted rounded-full mb-2">
           <IoAdd size={32} className="text-textSubtle group-hover:text-textSubtle/80" />
        </div>
        <span className="text-sm">{label}</span>
      </button>
    );
  }

  return (
    <div className={`relative group ${className}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,.jpg,.jpeg,.png,.gif,.webp"
      />
      <button
        type="button"
        onClick={handleCardClick}
        className={`flex flex-col items-center justify-start p-0 h-40 w-40 rounded-xl border border-stateSoft/10
                    bg-white text-textMuted hover:border-badgeBlueAccent transition-all duration-200 
                    overflow-hidden`}
      >
        <div className="w-full h-full flex-grow flex items-center justify-center py-2">
            {imageUrl ? (
              <Image src={imageUrl} alt={label} width={80} height={80} className="max-w-[96px] max-h-[96px] object-contain rounded-xl" />
            ) : (
              <div className="flex items-center justify-center w-[74px] h-[74px] bg-bgMuted rounded-full">
                  <MdUpload size={20} />
              </div>
            )}
        </div>
        
        <div className="w-full text-center border-t border-stateSoft/10 py-2">
          <span className="text-sm text-textMuted">{label}</span>
        </div>
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute top-2 right-2 text-stateRed rounded-full p-1.5"
          aria-label={`Delete ${label}`}
        >
          <FaTrash size={14} />
        </button>
      )}
    </div>
  );
};