import React from 'react';
import { X } from 'lucide-react';

interface FormHeaderProps {
  currentStep: number;
}

const FormHeader: React.FC<FormHeaderProps> = ({ currentStep }) => {
  const handleClose = () => {
    window.history.back();
  };

  return (
    <header className="sticky top-0 z-10 bg-white border-b border-gray-200 py-4">
      <div className="max-w-screen-md mx-auto px-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex-none">
            <div className="w-8 h-8 relative">
              <div className="absolute inset-0 bg-blue-500 rounded-md"></div>
              <div className="absolute left-1/2 top-1/4 w-1/4 h-1/2 bg-white"></div>
              <div className="absolute left-1/4 top-1/2 w-1/3 h-1/6 bg-white"></div>
            </div>
          </div>

          {/* Progress line */}
          <div className="w-1/2 mx-3">
            <div className="bg-gray-200 h-2 w-full rounded-full">
              <div 
                className="bg-[#4BD269] h-2 rounded-full transition-all duration-300 shadow-sm"
                style={{ width: `${(currentStep / 3) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex-none flex items-center space-x-4">
            <button 
              onClick={handleClose}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        {/* Step indicators */}
        <div className="flex justify-center mt-2">
          <div className="flex items-center space-x-16">
            <div className="flex flex-col items-center">
              <div className={`text-base ${currentStep === 1 ? 'text-black font-medium' : 'text-gray-400'}`}>
            About You
            <span className="text-xs mt-0.5 block opacity-70">{currentStep === 1 ? 'Quick info' : ''}</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className={`text-base ${currentStep === 2 ? 'text-black font-medium' : 'text-gray-400'}`}>
            Pick Test
            <span className="text-xs mt-0.5 block opacity-70">{currentStep === 2 ? 'Select options' : ''}</span>
              </div>
            </div>
            <div className="flex flex-col items-center">
              <div className={`text-base ${currentStep === 3 ? 'text-black font-medium' : 'text-gray-400'}`}>
            Almost Done
            <span className="text-xs mt-0.5 block opacity-70">{currentStep === 3 ? 'Final check' : ''}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default FormHeader;