"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TarotCardBack from "./TarotCardBack";
import { Button } from "./ui/moving-border";

interface CardDeckProps {
  onCardSelect?: (cardIndex: number) => void;
  cardCount?: number;
}

const CardDeck: React.FC<CardDeckProps> = ({ onCardSelect, cardCount = 20 }) => {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [screenWidth, setScreenWidth] = useState(1024);
  const [isShuffling, setIsShuffling] = useState(false);
  const [shufflePhase, setShufflePhase] = useState<"idle" | "gathering" | "spreading">("idle");
  const [hasInitiallySpread, setHasInitiallySpread] = useState(false);

  React.useEffect(() => {
    const updateScreenWidth = () => {
      setScreenWidth(window.innerWidth);
    };
    updateScreenWidth();
    window.addEventListener("resize", updateScreenWidth);
    return () => window.removeEventListener("resize", updateScreenWidth);
  }, []);

  // Initial spread animation on mount
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setHasInitiallySpread(true);
    }, 500); // Cards will spread after 500ms
    return () => clearTimeout(timer);
  }, []);

  const handleCardClick = (index: number) => {
    if (onCardSelect && !isShuffling) {
      onCardSelect(index);
    }
  };

  const handleShuffle = () => {
    setIsShuffling(true);
    setShufflePhase("gathering");

    // After gathering completes, start spreading
    setTimeout(() => {
      setShufflePhase("spreading");
    }, 700); // Gather duration + small pause

    // Reset shuffling state after animation completes
    setTimeout(() => {
      setIsShuffling(false);
      setShufflePhase("idle");
    }, 1800); // Total animation duration
  };

  // Responsive card dimensions
  const isSmallScreen = screenWidth < 768;
  const cardWidth = 130;
  const cardHeight = isSmallScreen ? 160 : 205;
  const cardOffset = isSmallScreen ? 20 : 30;

  // Calculate displayCardCount to fit within screen width without scrolling
  const maxWidth = screenWidth - 100; // Account for margins/padding
  const maxCards = Math.floor((maxWidth - cardWidth) / cardOffset) + 1;
  const displayCardCount = Math.min(cardCount, maxCards);

  const containerWidth = (displayCardCount - 1) * cardOffset + cardWidth;

  // Get animation variants for each card
  const getCardVariants = (index: number) => {
    const originalX = index * cardOffset;
    const centerX = (containerWidth - cardWidth) / 2;

    return {
      // Start position - cards stacked together as a single deck
      initial: {
        x: centerX,
        y: 0,
        rotate: 0,
        scale: 1,
        zIndex: index,
      },
      // Initial spread - cards fan out to their positions
      initialSpread: {
        x: originalX,
        y: 0,
        rotate: 0,
        scale: 1,
        zIndex: index,
        transition: {
          duration: 0.8,
          ease: [0, 0, 0.2, 1] as const,
          delay: (displayCardCount - index) * 0.03, // Staggered spreading
        },
      },
      // Gather phase - cards collapse to center, stacking vertically
      gather: {
        x: centerX,
        y: 0,
        rotate: 0,
        scale: 1,
        zIndex: displayCardCount - index, // Reverse z-index for gathering
        transition: {
          duration: 0.5,
          ease: [0.32, 0, 0.67, 0] as const, // Fast ease-in
          delay: index * 0.015, // Quick staggered gathering
        },
      },
      // Spread phase - cards return to original positions
      spread: {
        x: originalX,
        y: 0,
        rotate: 0,
        scale: 1,
        zIndex: index,
        transition: {
          duration: 0.6,
          ease: [0, 0, 0.2, 1] as const, // Smooth ease-out
          delay: (displayCardCount - index) * 0.02, // Staggered spreading (reverse order)
        },
      },
      // Hover state - only changes y and scale, keeps x position
      hover: !isShuffling
        ? {
            x: originalX, // Explicitly set x to maintain position
            y: isSmallScreen ? -15 : -20,
            rotate: 0,
            scale: 1.15,
            zIndex: index,
            transition: {
              duration: 0.25,
              ease: [0.16, 1, 0.3, 1] as const, // Snappy hover
            },
          }
        : {},
    };
  };

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4 lg:gap-6">
      <div
        className="flex items-center justify-center w-full"
        style={{ height: `${cardHeight + 85}px` }}
      >
        <div
          className="relative"
          style={{
            width: `${containerWidth}px`,
            height: `${cardHeight}px`,
            maxWidth: "100%",
          }}
        >
          {Array.from({ length: displayCardCount }).map((_, index) => {
            const variants = getCardVariants(index);
            const isHovered = hoveredCard === index;

            return (
              <motion.div
                key={index}
                className="absolute"
                style={{
                  left: 0,
                  top: 0,
                }}
                initial="initial"
                animate={
                  !hasInitiallySpread
                    ? "initial"
                    : shufflePhase === "gathering"
                    ? "gather"
                    : shufflePhase === "spreading"
                    ? "spread"
                    : isHovered
                    ? "hover"
                    : "initialSpread"
                }
                variants={variants}
                onHoverStart={() => !isShuffling && hasInitiallySpread && setHoveredCard(index)}
                onHoverEnd={() => setHoveredCard(null)}
              >
                <TarotCardBack
                  onClick={() => handleCardClick(index)}
                  isHovered={isHovered && !isShuffling}
                  width={cardWidth}
                  height={cardHeight}
                />
              </motion.div>
            );
          })}
        </div>
      </div>
      <div className="-mt-10">
        {/* Shuffle Button */}
        <Button
          onClick={handleShuffle}
          disabled={isShuffling}
          borderRadius="0.75rem"
          duration={3000}
          containerClassName="h-8 w-32 md:h-16 md:w-60"
          className={`bg-[#0A0A0A] text-[#D2C8E0] px-3 py-0.5 font-josefin text-sm md:px-6 md:py-2 md:text-lg transition-all ${
            isShuffling ? "opacity-50 cursor-not-allowed" : "hover:scale-100"
          }`}
          borderClassName="h-8 w-32 md:h-16 md:w-60 bg-gradient-to-r from-[#D2C8E0] via-[#8B7355] to-[#D2C8E0]"
        >
          {isShuffling ? (
            <span className="flex items-center gap-2 leading-none">
              <svg
                className="animate-spin h-4 w-4 md:h-5 md:w-5"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Shuffling...
            </span>
          ) : (
            <span className="flex items-center gap-2 leading-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 md:h-5 md:w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 4h4l4 8h4" />
                <path d="M4 20h4l4-8h4" />
                <path d="M18 4l2 2-2 2" />
                <path d="M18 16l2 2-2 2" />
              </svg>
              <span className="mt-1">Shuffle Cards</span>
            </span>
          )}
        </Button>
      </div>
    </div>
  );
};

export default CardDeck;
