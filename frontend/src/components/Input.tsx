import React from "react";
import { Button } from "./ui/moving-border";

interface InputProps {
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit?: () => void;
  buttonText?: string;
  isTextarea?: boolean;
  maxWidth?: string;
  disabled?: boolean;
  isLoading?: boolean;
  isFocused?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
}

const Input: React.FC<InputProps> = ({
  placeholder,
  value,
  onChange,
  onSubmit,
  buttonText = "Ask",
  isTextarea = true,
  maxWidth = "max-w-[1000px]",
  disabled = false,
  isLoading = false,
  isFocused = false,
  onFocus,
  onBlur,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      if (isTextarea) {
        if (e.shiftKey) return;

        // Enter → submit
        e.preventDefault();
        onSubmit?.();
      } else {
        // input mode → submit
        e.preventDefault();
        onSubmit?.();
      }
    }
  };

  const inputClasses = `w-full rounded-lg text-secondary focus:outline-none transition-colors resize-none placeholder:text-[#D2C8E0]/30 ${
    isFocused ? "border border-[#CA9E4A]" : "border-0"
  } max-w-[100%] lg:max-w-[752px]`;
  const inputStyles = {
    backgroundColor: "#0A0A0A",
    fontFamily: "var(--font-josefin)",
    color: "#D2C8E0",
    height: isTextarea ? "127px" : "auto",
  };

  return (
    <div className={`relative w-full overflow-hidden ${maxWidth}`}>
      <Button
        as="div"
        borderRadius="0.5rem"
        duration={5000}
        className="bg-transparent p-0 w-full h-full"
        containerClassName="w-full h-full mx-auto lg:w-[752px]"
        borderClassName="bg-gradient-to-r from-[#D2C8E0] via-[#8B7355] to-[#D2C8E0]"
      >
        {isTextarea ? (
          <textarea
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={`${inputClasses} md:px-5 md:py-5 px-3.5 py-3.5`}
            style={inputStyles}
            onKeyDown={handleKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
          />
        ) : (
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            onKeyDown={handleKeyDown}
            className={`${inputClasses} md:px-5 md:py-5 px-3.5 py-3.5`}
            style={inputStyles}
            onFocus={onFocus}
            onBlur={onBlur}
          />
        )}
        {onSubmit && (
          <button
            onClick={onSubmit}
            disabled={disabled || isLoading}
            className={`absolute right-2 bottom-4 bg-secondaryMain hover:bg-secondaryMain/80 
             text-[#2E2514] px-1 rounded-2xl font-medium transition-colors 
             w-[66px] h-[40px] flex items-center justify-center text-lg ${
               disabled || isLoading ? "opacity-50 cursor-not-allowed" : ""
             }`}
          >
            {isLoading ? (
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-[#2E2514] rounded-full animate-ping"></div>
                <div
                  className="w-1 h-1 bg-[#2E2514] rounded-full animate-ping"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-1 h-1 bg-[#2E2514] rounded-full animate-ping"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            ) : (
              buttonText
            )}
          </button>
        )}
      </Button>
    </div>
  );
};

export default Input;
