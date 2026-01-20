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
  disableMovingBorder?: boolean;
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
  disableMovingBorder = false,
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

  const inputClasses = `w-full rounded-[16px] text-secondary font-light focus:outline-none transition-colors resize-none placeholder:text-[#E5E3DC]/20 text-base ${
    isFocused ? "border border-[#CA9E4A]" : "border-0"
  } max-w-[100%]`;
  const inputStyles = {
    backgroundColor: "#0A0A0A",
    color: "#E5E3DC",
    height: isTextarea ? "127px" : "auto",
  };

  return (
    <div className={`relative w-full overflow-hidden ${maxWidth}`}>
      <Button
        as="div"
        borderRadius="16px"
        duration={5000}
        disableAnimation={disableMovingBorder}
        disabled={disabled}
        className="bg-transparent p-0 w-full h-full"
        containerClassName="w-full h-full mx-auto"
        borderClassName="bg-gradient-to-r from-[#D2C8E0] via-[#8B7355] to-[#D2C8E0]"
      >
        {isTextarea ? (
          <textarea
            id="tarot-input"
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
            id="tarot-input"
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
            className={`absolute right-2 bottom-2 bg-secondaryMain hover:bg-secondaryMain/80 
             text-[#2E2514] px-1 rounded-[40px] font-medium transition-colors 
             w-[66px] h-[40px] flex items-center justify-center text-lg ${
               disabled || isLoading ? "bg-[#7F6B44] hover:bg-[#7F6B44] cursor-not-allowed" : ""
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
