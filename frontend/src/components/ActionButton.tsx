import React from "react";

interface ActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  className?: string;
  disabled?: boolean;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
}) => {
  const bgColor =
    variant === "primary"
      ? "bg-secondaryMain hover:bg-secondaryMain/80 text-white"
      : "bg-transparent border border-secondary hover:border-secondary/70";
  const textColor = variant === "primary" ? "text-tertiary" : "text-secondary";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-3xl font-medium transition-all duration-200 ${bgColor} ${textColor} ${
        disabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`}
      style={{ fontFamily: "var(--font-josefin)" }}
    >
      {children}
    </button>
  );
};

export default ActionButton;
