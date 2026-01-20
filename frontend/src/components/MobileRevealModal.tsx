"use client";

import React from "react";
import Image from "next/image";
import VerticalButton from "./VerticalButton";
import { TarotCard } from "@/types";

interface MobileRevealModalProps {
  show: boolean;
  onClose: () => void;
  cardsHistory: TarotCard[];
  index: number;
  onPrev: (newIndex: number) => void;
  onNext: (newIndex: number) => void;
  onGoToResponse: (index: number) => void;
}

const MobileRevealModal: React.FC<MobileRevealModalProps> = ({
  show,
  onClose,
  cardsHistory,
  index,
  onPrev,
  onNext,
  onGoToResponse,
}) => {
  const card = cardsHistory[index];
  if (!card) return null;

  return (
    <div className="lg:hidden">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm z-[60] transition-opacity ${
          show ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden
      />

      {/* Modal container */}
      <div
        role="dialog"
        aria-modal="true"
        className={` py-3 fixed left-0 right-0 bottom-0 h-[90vh] bg-[#141009] z-[70] rounded-t-2xl shadow-2xl flex flex-col transform transition-transform duration-300 ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-3 mb-6">
          <div className="w-12" />
          <h3 className="text-[#E5E3DC] text-lg font-light">Your chosen card</h3>
          <button onClick={onClose} className="text-[#D2C8E0] font-medium" aria-label="Close">
            <Image src="/images/x.svg" alt="Close" width={24} height={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 pb-6 overflow-hidden flex flex-col">
          {/* Image + Vertical Button */}
          <div className="flex justify-center items-center gap-2 md:gap-6 mb-6 flex-shrink-0">
            {/* Vertical Button */}
            <VerticalButton
              topLabel={`of ${cardsHistory.length}`}
              bottomLabel={String(index + 1)}
              onPrev={() => onPrev(Math.max(index - 1, 0))}
              onNext={() => onNext(Math.min(index + 1, cardsHistory.length - 1))}
              topArrowActive={index > 0}
              bottomArrowActive={index < cardsHistory.length - 1}
            />

            {/* Image container with fixed width to balance button */}
            <div className="-ml-4 flex-shrink-0 flex items-center justify-center w-64 md:w-64">
              <img src={card.image} alt={card.name} className="w-[80%] rounded-lg shadow-2xl" />
            </div>
          </div>

          {/* Card Name */}
          <h2 className="text-secondaryMain text-2xl font-pirata text-center mb-4">{card.name}</h2>

          {/* Description (scrollable if long) */}
          <div className="flex-1 overflow-y-auto text-[#E5E3DC] text-base md:text-lg leading-relaxed font-extralight mb-4">
            <p>{card.description}</p>
          </div>

          {/* Go to Response button */}
          <div className="flex-shrink-0 flex justify-center">
            <button
              onClick={() => onGoToResponse(index)}
              className="px-6 py-3 text-sm w-full bg-[#141009] text-[#CA9E4A] font-semibold"
              style={{boxShadow: "0px -2px 2px 0px #000000D9", }}
            >
              Go to Response
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileRevealModal;
