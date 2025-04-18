import React from 'react';

interface RadioOptionProps {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}

const RadioOption: React.FC<RadioOptionProps> = ({
  id,
  name,
  value,
  checked,
  onChange,
  label,
  description,
  className = "",
  children
}) => {
  const handleClick = () => {
    onChange(value);
  };
  
  return (
    <div 
      onClick={handleClick}
      className={`flex items-start p-4 rounded-md border cursor-pointer transition-all ${
        checked 
          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-100'
          : 'border-gray-300 hover:border-gray-400'
      } ${className}`}
      role="radio"
      aria-checked={checked}
      tabIndex={0}
    >
      <div className="flex items-center h-5 mt-1">
        <div className={`h-5 w-5 rounded-full border flex items-center justify-center ${
          checked ? 'border-blue-500' : 'border-gray-400'
        }`}>
          {checked && (
            <div className="h-3 w-3 rounded-full bg-blue-500"></div>
          )}
        </div>
      </div>
      <div className="ml-3 flex-1">
        <label className="font-medium text-gray-900">{label}</label>
        {description && <p className="text-gray-500 mt-1">{description}</p>}
        {children}
      </div>
    </div>
  );
};

export default RadioOption;