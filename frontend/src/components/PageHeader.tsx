import React from "react";

interface PageHeaderProps {
  text: string;
  className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({ text, className = "" }) => {
  return (
    <p
      className={`text-xs md:text-sm tracking-widest uppercase ${className}`}
      style={{ color: "#E5C68B", fontFamily: "var(--font-josefin)" }}
    >
      {text}
    </p>
  );
};

export default PageHeader;
