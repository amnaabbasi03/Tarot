import React from "react";
import Image from "next/image";
import images from "@/constants/images";

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className = "" }) => {
  return (
    <div
      className={`${className} relative w-[34.78px] h-[29.26px] md:w-[83.82px] md:h-[70.51px]`}
    >
      <Image
        src={images.logo}
        alt="Aura Logo"
        fill
        style={{ objectFit: "contain" }}
      />
    </div>
  );
};

export default Logo;
