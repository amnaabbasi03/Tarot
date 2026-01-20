"use client";

import React from "react";
import Image from "next/image";

interface VerticalButtonProps {
  topLabel: string; // small label on top
  bottomLabel: string; // main number/text
  onNext?: () => void; // next/arrow down
  onPrev?: () => void; // previous/arrow up
  currentIndex?: number; // optional, for active/inactive state
  total?: number; // optional, for active/inactive state
  topArrowActive?: boolean; // true = upActive, false = upInactive
  bottomArrowActive?: boolean; // true = downActive, false = downInactive
}

import upActive from "../../public/images/verticalButton/upActive.svg";
// import upActive from "/images/verticalButton/upActive.svg";
import upInactive from "../../public/images/verticalButton/upInactive.svg";
import downActive from "../../public/images/verticalButton/DownActive.svg";
import downInactive from "../../public/images/verticalButton/downInactive.svg";

const VerticalButton: React.FC<VerticalButtonProps> = ({
  topLabel,
  bottomLabel,
  onNext,
  onPrev,
  topArrowActive = true,
  bottomArrowActive = true,
}) => {
  return (
    <div className="flex flex-col items-center justify-between w-[51px] h-[163px] bg-[#211B0E] rounded-[90px] p-[2px] gap-2">
      {/* Top Arrow */}
      <button
        onClick={onPrev}
        disabled={!topArrowActive}
        className={`w-[47px] h-[47px] flex items-center justify-center rounded-[24px] p-1 ${
          topArrowActive ? "bg-[#141009] cursor-pointer" : "bg-[#141009] cursor-not-allowed"
        }`}
      >
        <Image src={topArrowActive ? upActive : upInactive} alt="Up Arrow" width={24} height={24} />
      </button>

      {/* Labels */}
      <div className="flex flex-col items-center justify-center gap-[8px]">
        {/* Bottom label (main) */}
        <span className="font-quicksand font-light text-[22px] leading-[30px] text-[#E5E3DC] text-center">
          {bottomLabel}
        </span>
        {/* Top label (small) */}
        <span className="font-quicksand font-medium text-[12px] leading-[12px] text-[#7F6B44] text-center">
          {topLabel}
        </span>
      </div>

      {/* Bottom Arrow */}
      <button
        onClick={onNext}
        disabled={!bottomArrowActive}
        className={`w-[47px] h-[47px] flex items-center justify-center rounded-[24px] p-1 ${
          bottomArrowActive ? "bg-[#141009] cursor-pointer" : "bg-[#141009]  cursor-not-allowed"
        }`}
      >
        <Image
          src={bottomArrowActive ? downActive : downInactive}
          alt="Down Arrow"
          width={24}
          height={24}
        />
      </button>
    </div>
  );
};

export default VerticalButton;
