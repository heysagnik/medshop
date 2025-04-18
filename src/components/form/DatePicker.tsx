import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CalendarIcon, X as CloseIcon } from 'lucide-react';
import { 
    format, addMonths, subMonths, startOfMonth, endOfMonth, 
    eachDayOfInterval, isSameDay, parseISO, getDay, isAfter, 
    isBefore, isValid, isSameMonth 
} from 'date-fns';

interface DatePickerProps {
    id: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    min?: string;
    max?: string;
    error?: string;
    label?: string;
    required?: boolean;
    className?: string;
    placeholder?: string;
    disabled?: boolean;
    disablePastDates?: boolean;
    disableFutureDates?: boolean;
    clearable?: boolean;
}

const DatePicker: React.FC<DatePickerProps> = ({
    id,
    name,
    value,
    onChange,
    min,
    max,
    error,
    label,
    required = false,
    className = "",
    placeholder = "Select date",
    disabled = false,
    disablePastDates = false,
    disableFutureDates = false,
    clearable = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [displayValue, setDisplayValue] = useState('');
    const [currentMonth, setCurrentMonth] = useState(
        value && isValid(parseISO(value)) ? parseISO(value) : new Date()
    );
    const calendarRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const today = new Date();
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const minDate = min ? parseISO(min) : null;
    const maxDate = max ? parseISO(max) : null;

    useEffect(() => {
        if (value && value.trim() !== '') {
            const parsed = parseISO(value);
            if (isValid(parsed)) {
                setDisplayValue(format(parsed, 'MMM dd, yyyy'));
            } else {
                setDisplayValue('');
            }
        } else {
            setDisplayValue('');
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                calendarRef.current &&
                !calendarRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (isOpen && calendarRef.current && inputRef.current) {
            const inputRect = inputRef.current.getBoundingClientRect();
            const calendarRect = calendarRef.current.getBoundingClientRect();
            const viewportHeight = window.innerHeight;
            const spaceBelow = viewportHeight - inputRect.bottom;
            calendarRef.current.style.top =
                spaceBelow < calendarRect.height && inputRect.top > calendarRect.height
                    ? `${-calendarRect.height}px`
                    : `${inputRef.current?.offsetHeight + 8 || 0}px`;
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && value && value.trim() !== '') {
            const parsed = parseISO(value);
            if (isValid(parsed) && !isSameMonth(parsed, currentMonth)) {
                setCurrentMonth(parsed);
            }
        }
    }, [isOpen, value, currentMonth]);

    const generateDays = useCallback(() => {
        const start = startOfMonth(currentMonth);
        const end = endOfMonth(currentMonth);
        const days = eachDayOfInterval({ start, end });
        const offset = getDay(start) === 0 ? 6 : getDay(start) - 1;
        return [...Array(offset).fill(null), ...days];
    }, [currentMonth]);

    const days = generateDays();
    const handlePrevMonth = () => setCurrentMonth(prev => subMonths(prev, 1));
    const handleNextMonth = () => setCurrentMonth(prev => addMonths(prev, 1));

    const isDisabled = (date: Date): boolean => {
        if (disablePastDates && isBefore(date, new Date(today.setHours(0, 0, 0, 0)))) return true;
        if (disableFutureDates && isAfter(date, new Date(today.setHours(23, 59, 59, 999)))) return true;
        if (minDate && isBefore(date, minDate)) return true;
        if (maxDate && isAfter(date, maxDate)) return true;
        return false;
    };

    const handleDateSelect = (date: Date | null) => {
        if (!date || isDisabled(date)) return;
        
        // Format the date as YYYY-MM-DD for the value
        const formattedValue = format(date, 'yyyy-MM-dd');
        const formattedDisplay = format(date, 'MMM dd, yyyy');
        
        // Set the display value
        setDisplayValue(formattedDisplay);
        
        // Create a proper event object that includes both name and value
        const fakeEvent = {
            target: { 
                name, 
                value: formattedValue 
            }
        } as React.ChangeEvent<HTMLInputElement>;
        
        // Call the onChange handler with our event
        console.log(`DatePicker: Selecting date ${formattedValue} for field ${name}`);
        onChange(fakeEvent);
        setIsOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        const fakeEvent = {
            target: { name, value: '' }
        } as React.ChangeEvent<HTMLInputElement>;
        onChange(fakeEvent);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsOpen(false);
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(prev => !prev);
        }
    };

    const goToToday = () => {
        setCurrentMonth(new Date());
        if (!isDisabled(new Date())) {
            handleDateSelect(new Date());
        }
    };

    const selectedDate = value && value.trim() !== '' ? parseISO(value) : null;
    const inputClass = `w-full rounded-md border ${error ? 'border-red-500' : 'border-gray-300'} 
        px-4 py-3 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'cursor-pointer'}`;

    return (
        <div className={`relative ${className}`}>
            {label && (
                <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <div className="relative">
                <div ref={inputRef} className="relative" onClick={() => !disabled && setIsOpen(!isOpen)}>
                    <input
                        id={id}
                        name={name}
                        type="text"
                        value={displayValue}
                        readOnly
                        disabled={disabled}
                        placeholder={placeholder}
                        aria-haspopup="true"
                        aria-expanded={isOpen}
                        aria-label={label || "Date picker"}
                        onKeyDown={handleKeyDown}
                        className={inputClass}
                        required={required}
                        tabIndex={0}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center">
                        {clearable && value && !disabled && (
                            <button type="button" onClick={handleClear} className="mr-1 p-1 hover:bg-gray-100 rounded-full" aria-label="Clear date">
                                <CloseIcon className="h-3 w-3 text-gray-500" />
                            </button>
                        )}
                        <CalendarIcon className={`h-4 w-4 ${disabled ? 'text-gray-300' : 'text-gray-400'}`} />
                    </div>
                </div>
                {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
                {isOpen && !disabled && (
                    <div
                        ref={calendarRef}
                        className="absolute z-10 mt-1 bg-white rounded-lg shadow-lg p-4 border border-gray-100 transition-opacity duration-200 opacity-100"
                        style={{ minWidth: '320px', left: '0px' }}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Calendar"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <button type="button" onClick={handlePrevMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors" aria-label="Previous month">
                                &lt;
                            </button>
                            <h2 className="text-base font-semibold">{format(currentMonth, 'MMMM yyyy')}</h2>
                            <button type="button" onClick={handleNextMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors" aria-label="Next month">
                                &gt;
                            </button>
                        </div>
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {daysOfWeek.map(day => (
                                <div key={day} className="text-xs text-center font-medium text-gray-500 py-1">
                                    {day}
                                </div>
                            ))}
                            {days.map((day, index) => (
                                <div key={index} className="text-center p-1">
                                    {day ? (
                                        <button
                                            type="button"
                                            onClick={() => handleDateSelect(day)}
                                            disabled={isDisabled(day)}
                                            aria-label={format(day, 'MMMM d, yyyy')}
                                            aria-selected={!!(selectedDate && isSameDay(day, selectedDate))}
                                            className={`w-8 h-8 rounded-full text-sm flex items-center justify-center transition-colors 
                                                ${selectedDate && isSameDay(day, selectedDate)
                                                    ? 'bg-green-500 text-white hover:bg-green-600'
                                                    : isSameDay(day, today)
                                                    ? 'border border-green-500 hover:bg-gray-100'
                                                    : 'hover:bg-gray-100'} 
                                                ${isDisabled(day) ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                            {format(day, 'd')}
                                        </button>
                                    ) : (
                                        <div className="w-8 h-8" />
                                    )}
                                </div>
                            ))}
                        </div>
                        <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between">
                            <button
                                type="button"
                                onClick={goToToday}
                                className="px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                disabled={disablePastDates && isBefore(today, getTomorrow()) || isDisabled(today)}
                            >
                                Today
                            </button>
                            <button type="button" onClick={() => setIsOpen(false)} className="px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded-md transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

function getTomorrow() {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    t.setHours(0, 0, 0, 0);
    return t;
}

export default DatePicker;