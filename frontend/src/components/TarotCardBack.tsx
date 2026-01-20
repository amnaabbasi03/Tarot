import React from "react";
import Image from "next/image";

interface TarotCardBackProps {
  onClick?: () => void;
  className?: string;
  isHovered?: boolean;
  width?: number;
  height?: number;
}

const TarotCardBack: React.FC<TarotCardBackProps> = ({
  onClick,
  className = "",
  isHovered = false,
  width = 130,
  height = 205,
}) => {
  return (
    <div
      onClick={onClick}
      className={`relative cursor-pointer ${className}`}
      style={{ width: `${width}px`, height: `${height}px`, borderRadius: "7px", overflow: "hidden" }}
    >
      <Image
        src="/images/card.svg"
        alt="Tarot Card Back"
        width={width}
        height={height}
        className="w-full h-full sm:object-cover"
      />
    </div>
  );
};

export default TarotCardBack;
