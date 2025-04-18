import React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CheckboxProps {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean | 'indeterminate') => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

const Checkbox = ({ 
  id, 
  checked, 
  onCheckedChange, 
  label, 
  disabled = false,
  className 
}: CheckboxProps) => {
  return (
    <div className="flex items-center">
      <CheckboxPrimitive.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        className={cn(
          "h-4 w-4 rounded border border-gray-300 bg-white",
          "data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600",
          "focus:outline-none focus:ring-2 focus:ring-blue-600/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center text-white">
          <Check className="h-3 w-3" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label && (
        <label
          htmlFor={id}
          className="ml-2 text-sm text-gray-700 cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};

export default Checkbox;