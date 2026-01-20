"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import ActionButton from "./ActionButton";

interface CardRevealModalProps {
  cardName: string;
  cardDescription: string;
  cardImage: string;
  onContinue?: () => void;
  onClose?: () => void;
  isVisible?: boolean;
}

const CardRevealModal: React.FC<CardRevealModalProps> = ({
  cardName,
  cardDescription,
  cardImage,
  onContinue,
  onClose,
  isVisible = true,
}) => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsFlipped(true), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="relative max-w-md md:max-w-4xl w-full bg-[#17120A] rounded-[32px] md:rounded-[64px] max-h-[90vh] overflow-y-auto">
        {/* <button
          onClick={onClose}
          className="absolute top-4 right-8 w-8 h-8 flex items-center justify-center text-[#D2C8E0] hover:text-[#E5C68B] transition-colors z-10 bg-black/50 rounded-full"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 6L6 18M6 6L18 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button> */}
        <div className="flex flex-col md:flex-row items-center gap-6 md:gap-12 p-4 md:p-8">
          <h3
            className="block md:hidden text-[#E5E3DC] text-lg font-light leading-[1]"
            style={{
              textShadow: `0px 4px 24px #00000040,0px 0px 12px #E5C68BCC`,
            }}
          >
            {"You have chosen"}
          </h3>
          <div className="flex-shrink-0 w-full max-w-xs md:max-w-sm">
            <div className="relative w-full h-[240px] md:h-[500px]" style={{ perspective: "1000px" }}>
              <motion.div
                className="w-full h-full relative"
                initial={{ rotateY: 180 }}
                animate={{ rotateY: isFlipped ? 0 : 180 }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Front: Actual Card Image */}
                <div
                  className="absolute inset-0 w-full h-full rounded-lg shadow-2xl"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <Image src={cardImage} alt={cardName} fill className="object-contain rounded-lg" />
                </div>

                {/* Back: Card Back Image */}
                <div
                  className="absolute inset-0 w-full h-full rounded-lg"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <Image
                    src="/images/card.svg"
                    alt="Tarot Card Back"
                    fill
                    className="object-contain rounded-lg"
                  />
                </div>
              </motion.div>
            </div>
          </div>
          <div className="flex-1 text-center md:text-left space-y-6 md:space-y-8">
            <h2
              className="text-secondaryMain tracking-wide font-pirata text-2xl md:text-[32px] text-center md:text-left"
              style={{
                fontWeight: 400,
                fontStyle: "normal",
                lineHeight: "100%",
                letterSpacing: "0%",
              }}
            >
              {cardName}&nbsp;!
            </h2>

            <div className="flex-1 overflow-y-auto max-h-[220px] md:max-h-[500px] md:min-h-[300px] text-[#E5E3DC] text-base md:text-xl leading-relaxed font-extralight">
              <p>{cardDescription}</p>
            </div>
            <ActionButton onClick={onContinue} variant="primary" className="text-[#17120A]">
              Continue to Answer
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardRevealModal;
