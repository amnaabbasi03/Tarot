import Image from "next/image";
import React, { useState } from "react";

interface TextInputProps {
  id?: string;
  name?: string;
  type?: string;
  title?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  inputClassName?: string;
  disabled?: boolean;
  autoComplete?: string;
  helper?: string;
  required?: boolean;
}

const TextInput: React.FC<TextInputProps> = ({
  id,
  name,
  type = "text",
  title,
  placeholder,
  value,
  onChange,
  className = "",
  inputClassName = "",
  disabled = false,
  autoComplete,
  helper,
  required = true,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [hasValue, setHasValue] = useState(!!value);

  // Default visual styles based on provided design tokens
  const defaultWrapper = "w-full";
  const defaultInputClasses = `w-full rounded-[8px] text-[#D2C8E0] bg-transparent focus:outline-none`;

  const inputType = type === "password" && showPassword ? "text" : type;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setHasValue(!!e.target.value);
    onChange?.(e);
  };

  return (
    <div className={`relative ${defaultWrapper} ${className}`}>
      <div
        className="relative border rounded-[8px]  border-[#473C27] flex flex-col justify-between"
        style={{
          height: 62,
          padding: "0px 16px 12px 16px",
          borderWidth: 0.5,
          borderColor: "#473C27",
        }}
      >
        {/* Title - always visible at top */}
        {title && (
          <div className="flex items-baseline gap-1">
            <span
              className="text-xs font-normal text-[#E5E3DC]"
              style={{
                fontFamily: "Quicksand",
                fontWeight: 400,
                lineHeight: "100%",
              }}
            >
              {title}
            </span>
            {required && <span className="opacity-60">*</span>}
          </div>
        )}

        {/* Input with placeholder */}
        <input
          id={id}
          name={name}
          type={inputType}
          value={value}
          onChange={handleInputChange}
          placeholder={hasValue ? "" : placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className={`${defaultInputClasses} ${inputClassName} ${type === "password" ? "pr-12" : ""}`}
          style={{
            padding: "6px 0px 6px 0px",
            
            fontWeight: 300,
            fontSize: 16,
            lineHeight: "100%",
            backgroundColor: "transparent",
            color: "#dedbd2",
            border: "none",
          }}
        />

        {/* Placeholder styling */}
        <style jsx>{`
          input::placeholder {
            color: #d2c8e066;
            font-weight: 300;
          }
        `}</style>

        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#D2C8E0]/60 hover:text-[#D2C8E0] transition-colors"
          >
            {showPassword ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
              </svg>
            )}
          </button>
        )}
      </div>

      {helper && <p className="mt-2 text-xs text-[#E5E3DC]">{helper}</p>}
    </div>
  );
};

export default TextInput;
