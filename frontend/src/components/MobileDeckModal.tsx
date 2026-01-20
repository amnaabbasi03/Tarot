"use client";

import React, { useEffect, useState } from "react";
import CardDeck from "./CardDeck";
import { TarotCard } from "@/types";
import Image from "next/image";

interface MobileDeckModalProps {
  show: boolean;
  onClose: () => void;
  allCards: TarotCard[];
  cardsHistory?: TarotCard[];
  isLoadingCards?: boolean;
  onCardSelect: (card: TarotCard) => void;
  disabled?: boolean;
  userQuota?: number;
  setIsPaymentModalOpen?: (v: boolean) => void;
  isFollowUpMode?: boolean;
}

const MobileDeckModal: React.FC<MobileDeckModalProps> = ({
  show,
  onClose,
  allCards,
  cardsHistory = [],
  isLoadingCards = false,
  onCardSelect,
  disabled = false,
  userQuota = 0,
  setIsPaymentModalOpen,
  isFollowUpMode = false,
}) => {
  const [mounted, setMounted] = useState(show);

  useEffect(() => {
    if (show) setMounted(true);
  }, [show]);

  useEffect(() => {
    if (!mounted) return;
    const prev = document.body.style.overflow;
    if (show) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, show]);

  const handleSelect = (index: number) => {
    if (disabled) return;
    if (!allCards || allCards.length === 0) return;
    if (userQuota <= 0) {
      setIsPaymentModalOpen?.(true);
      return;
    }

    const card = allCards[index];
    if (!card) return;

    onCardSelect(card);
    onClose();
  };

  if (!mounted) return null;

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

      {/* Sheet */}
      <div
        role="dialog"
        aria-modal="true"
        className={`fixed px-6 py-[10px] left-0 right-0 bottom-0 h-[75vh] bg-[#141009] z-[70] rounded-t-xl shadow-2xl flex flex-col transform transition-transform duration-300 overflow-visible ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between px-2 py-4">
          <button
            onClick={onClose}
            className="text-[#D2C8E0] font-medium"
            aria-label="Close card picker"
          >
            <Image src="/images/arrow-back.svg" alt="Close" width={24} height={24} />
          </button>
          <h3
            className="text-[#E5E3DC] text-lg font-light leading-[1]"
            style={{
              textShadow: `0px 4px 24px #00000040,0px 0px 12px #E5C68BCC`,
            }}
          >
            Choose a card to proceed
          </h3>
          <div className="" />
        </div>

        {/* Helper text (same as desktop left panel) */}
        <div className="px-4 py-6 max-w-[350px] mx-auto ">
          <p
            className="text-center font-light text-[18px] leading-[1.32] tracking-normal text-[#7F6B44] text-shadow-custom mb-2"
            style={{ whiteSpace: "pre-line" }}
          >
            {isLoadingCards
              ? "Loading cards..."
              : isFollowUpMode
              ? "Please choose another card to see what the Universe has to tell you!"
              : cardsHistory.length > 0
              ? "Choose another Card"
              : "Take a deep breath . . .\nFocus on your question or situation."}
          </p>
        </div>

        <div className="flex-1 overflow-auto overflow-y-visible px-4 pb-2">
          <div className="relative w-full h-[45vh] flex items-center justify-center ">
            <div className="w-full max-w-md">
              <CardDeck onCardSelect={handleSelect} cardCount={78} disableMovingBorder={disabled} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileDeckModal;
