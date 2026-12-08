import React from 'react';
import { HiArrowTurnUpRight } from "react-icons/hi2";

export interface ButtonProps {
  /**
   * The content to display inside the button
   */
  children: React.ReactNode;
  /**
   * Function to execute when the button is clicked
   */
  onClick?: () => void;
  /**
   * The type of button
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset';
  /**
   * Whether the button is disabled
   * @default false
   */
  disabled?: boolean;
  /**
   * Whether the button is in a loading state
   * @default false
   */
  isLoading?: boolean;
  /**
   * The visual variant of the button
   * @default 'primary'
   */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  /**
   * The size of the button
   * @default 'md'
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Whether to show the arrow icon
   * @default false
   */
  showArrow?: boolean;
  /**
   * Custom CSS classes to apply
   */
  className?: string;
  /**
   * Accessibility label for the button
   */
  'aria-label'?: string;
  /**
   * Additional props to pass to the button element
   */
  [key: string]: any;
}

const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  type = 'button',
  disabled = false,
  isLoading = false,
  variant = 'primary',
  size = 'md',
  showArrow = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}) => {
  // Base button classes
  const baseClasses = "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  // Variant classes
  const variantClasses = {
    primary: "bg-badgeBlueAccent text-white hover:-translate-y-0.5 hover:bg-badgeBlueAccent/90 hover:shadow-lg focus:ring-badgeBlueAccent",
    secondary: "bg-gray-600 text-white hover:-translate-y-0.5 hover:bg-gray-700 hover:shadow-lg focus:ring-gray-600",
    outline: "border-2 border-badgeBlueAccent text-badgeBlueAccent hover:bg-badgeBlueAccent hover:text-white focus:ring-badgeBlueAccent",
    ghost: "text-gray-700 hover:bg-gray-100 hover:text-black focus:ring-gray-500"
  };
  
  // Size classes
  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-6 py-3 text-base"
  };
  
  // Loading state classes
  const loadingClasses = isLoading ? 'cursor-not-allowed opacity-70' : '';
  
  // Combine all classes
  const buttonClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${loadingClasses} ${className}`.trim();
  
  // Loading spinner component
  const LoadingSpinner = () => (
    <svg
      className="h-5 w-5 animate-spin text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );

  return (
    <button
      onClick={onClick}
      type={type}
      disabled={disabled || isLoading}
      className={buttonClasses}
      aria-label={ariaLabel}
      {...props}
    >
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <>
          {showArrow && <HiArrowTurnUpRight className="h-4 w-4" />}
        </>
      )}
      {children}
    </button>
  );
};

export default Button;
