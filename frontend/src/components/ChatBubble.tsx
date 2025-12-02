import React from "react";

interface ChatBubbleProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "highlight";
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ children, className = "", variant = "default" }) => {
  const bgColor = variant === "highlight" ? "bg-green-600/80" : "bg-transparent";
  const borderColor = variant === "highlight" ? "border-green-500" : "border-secondary/30";

  return (
    <div
      className={`px-4 py-2 rounded-lg border ${bgColor} ${borderColor} backdrop-blur-sm ${className}`}
      style={{ fontFamily: "var(--font-josefin)" }}
    >
      <p className="text-sm md:text-base" style={{ color: "#E5C68B" }}>
        {children}
      </p>
    </div>
  );
};

export default ChatBubble;
