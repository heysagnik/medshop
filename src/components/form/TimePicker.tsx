import React, { useState } from 'react';
// Removed Clock import

interface TimePickerProps {
    id: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    error?: string;
    label?: string;
    helperText?: string;
    required?: boolean;
    className?: string;
    min?: string;
    max?: string;
    placeholder?: string;
    disabled?: boolean;
}

const TimePicker: React.FC<TimePickerProps> = ({
    id,
    name,
    value,
    onChange,
    error,
    label,
    helperText,
    required = false,
    className = "",
    min,
    max,
    placeholder,
    disabled = false,
}) => {
    const [isFocused, setIsFocused] = useState(false);
    
    return (
        <div className={className}>
            {label && (
                <label htmlFor={id} className={`block text-sm font-medium mb-1.5 transition-colors ${disabled ? "text-gray-400" : "text-gray-700"}`}>
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <div className={`
                relative rounded-lg transition-all duration-200
                ${isFocused ? "ring-2 ring-blue-500 ring-opacity-50" : ""}
                ${error ? "ring-2 ring-red-500 ring-opacity-50" : ""}
            `}>
                <input
                    id={id}
                    name={name}
                    type="time"
                    value={value}
                    onChange={onChange}
                    min={min}
                    max={max}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`
                        w-full rounded-lg border px-4 py-2.5 text-sm shadow-sm transition-all duration-200
                        focus:outline-none focus:ring-0
                        ${disabled ? "bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200" : "border-gray-300 hover:border-gray-400"}
                        ${error ? "border-red-500" : isFocused ? "border-blue-500" : ""}
                    `}
                    required={required}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    aria-invalid={error ? "true" : "false"}
                />
                {/* Removed Clock icon */}
            </div>
            {error ? (
                <p className="mt-1.5 text-sm text-red-600">{error}</p>
            ) : helperText ? (
                <p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
            ) : null}
        </div>
    );
};

export default TimePicker;
