import React, { forwardRef, useState } from 'react';
import { cn } from '../../utils/cn';

interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string;
    icon?: React.ReactNode;
    trailingIcon?: React.ReactNode;
    error?: boolean;
    errorMessage?: string;
    helperText?: string;
    fullWidth?: boolean;
    iconClassName?: string;
    variant?: 'default' | 'filled' | 'minimal';
    size?: 'sm' | 'md' | 'lg';
    showCharCount?: boolean;
    maxLength?: number;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ 
        className, 
        label,
        icon, 
        trailingIcon,
        error, 
        errorMessage,
        helperText,
        disabled,
        id,
        fullWidth = true,
        iconClassName,
        variant = 'default',
        size = 'md',
        showCharCount,
        maxLength,
        value,
        ...props 
    }, ref) => {
        const [focused, setFocused] = useState(false);
        const [inputValue, setInputValue] = useState(value || '');
        const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;
        const errorId = error ? `${inputId}-error` : undefined;
        const helperId = helperText ? `${inputId}-helper` : undefined;
        
        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            if (props.onChange) props.onChange(e);
            setInputValue(e.target.value);
        };

        const sizes = {
            sm: 'py-3 px-4 text-sm',
            md: 'py-4 px-5 text-base',
            lg: 'py-5 px-6 text-lg'
        };

        const variants = {
            default: 'bg-[#f2f2f2] border-[#e0e0e0]',
            filled: 'bg-[#f2f2f2] border-transparent',
            minimal: 'bg-transparent border border-[#e0e0e0]'
        };

        const iconPadding = {
            sm: icon ? 'pl-9' : '',
            md: icon ? 'pl-11' : '',
            lg: icon ? 'pl-12' : ''
        };

        const trailingIconPadding = {
            sm: trailingIcon ? 'pr-9' : '',
            md: trailingIcon ? 'pr-11' : '',
            lg: trailingIcon ? 'pr-12' : ''
        };

        return (
            <div className={cn("relative", fullWidth ? "w-full" : "w-auto")}>
                {label && (
                    <label 
                        htmlFor={inputId}
                        className="block text-[#333333] text-base font-medium mb-2"
                    >
                        {label}
                    </label>
                )}
                
                <div className="relative">
                    {icon && (
                        <div className={cn(
                            "absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500",
                            iconClassName
                        )}>
                            {icon}
                        </div>
                    )}
                    
                    <input
                        ref={ref}
                        id={inputId}
                        disabled={disabled}
                        aria-invalid={error ? "true" : "false"}
                        aria-describedby={cn(errorId, helperId)}
                        value={value}
                        onChange={handleInputChange}
                        onFocus={(e) => {
                            setFocused(true);
                            if (props.onFocus) props.onFocus(e);
                        }}
                        onBlur={(e) => {
                            setFocused(false);
                            if (props.onBlur) props.onBlur(e);
                        }}
                        maxLength={maxLength}
                        className={cn(
                            "w-full rounded-3xl border transition-colors",
                            "text-[#333333] placeholder:text-gray-400",
                            "focus:outline-none focus:ring-1",
                            variants[variant],
                            sizes[size],
                            iconPadding[size],
                            trailingIconPadding[size],
                            error ? "border-red-500 focus:ring-red-500" : "focus:border-gray-400 focus:ring-gray-400",
                            disabled && "opacity-60 cursor-not-allowed",
                            className
                        )}
                        {...props}
                    />
                    
                    {trailingIcon && (
                        <div className={cn(
                            "absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500",
                            iconClassName
                        )}>
                            {trailingIcon}
                        </div>
                    )}
                </div>
                
                <div className="flex justify-between mt-1">
                    {!error && helperText && (
                        <p id={helperId} className="text-xs text-gray-500">{helperText}</p>
                    )}
                    
                    {error && errorMessage && (
                        <p id={errorId} className="text-xs text-red-500">{errorMessage}</p>
                    )}

                    {showCharCount && maxLength && (
                        <p className={cn(
                            "text-xs ml-auto",
                            inputValue.toString().length >= maxLength ? "text-red-500" : "text-gray-500"
                        )}>
                            {inputValue.toString().length}/{maxLength}
                        </p>
                    )}
                </div>
            </div>
        );
    }
);

Input.displayName = 'Input';

export default Input;
