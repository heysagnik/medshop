import React from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'subtle';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    loading?: boolean;
}

const Button = ({
    children,
    className,
    variant = 'primary',
    size = 'md',
    icon,
    iconPosition = 'left',
    loading = false,
    disabled,
    ...props
}: ButtonProps) => {
    const variants = {
        primary: 'bg-[#5e6ad2] text-white hover:bg-[#4b54b7] active:bg-[#3f47a1]',
        secondary: 'bg-[#2a2a2a] text-white hover:bg-[#333333] active:bg-[#3a3a3a]',
        subtle: 'bg-transparent text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
    };

    const sizes = {
        sm: 'text-xs py-1.5 px-3',
        md: 'text-sm py-2.5 px-4',
        lg: 'text-sm py-3 px-5'
    };
    
    return (
        <button
            className={cn(
                "inline-flex items-center justify-center rounded font-medium",
                "transition-colors duration-200",
                "focus:outline-none",
                variants[variant],
                sizes[size],
                loading || disabled ? "opacity-60 cursor-not-allowed" : "",
                className
            )}
            disabled={loading || disabled}
            {...props}
        >
            {loading && (
                <svg className="animate-spin -ml-0.5 mr-2 h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {!loading && icon && iconPosition === 'left' && (
                <span className="mr-2">{icon}</span>
            )}
            <span>{children}</span>
            {!loading && icon && iconPosition === 'right' && (
                <span className="ml-2">{icon}</span>
            )}
        </button>
    );
};

export default Button;