"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TarotCardBack from "./TarotCardBack";
import { Button } from "./ui/moving-border";
import Image from "next/image";

interface CardDeckProps {
  onCardSelect?: (cardIndex: number) => void;
  cardCount?: number;
  disableMovingBorder?: boolean;
  enableSound?: boolean;
}

const CardDeck: React.FC<CardDeckProps> = ({
  onCardSelect,
  cardCount = 78,
  disableMovingBorder = false,
  enableSound = true,
}) => {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [screenWidth, setScreenWidth] = useState(1024);
  const [isShuffling, setIsShuffling] = useState(false);
  const [shufflePhase, setShufflePhase] = useState<"idle" | "gathering" | "spreading">("idle");
  const [hasInitiallySpread, setHasInitiallySpread] = useState(false);
  const shuffleSoundRef = useRef<HTMLAudioElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // Initialize audio element
  useEffect(() => {
    shuffleSoundRef.current = new Audio("/sounds/card-shuffle.mp3");
    shuffleSoundRef.current.volume = 0.5;

    return () => {
      if (shuffleSoundRef.current) {
        shuffleSoundRef.current.pause();
        shuffleSoundRef.current = null;
      }
    };
  }, []);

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

      // Play shuffle sound on initial spread if enabled
      if (enableSound && shuffleSoundRef.current) {
        shuffleSoundRef.current.currentTime = 0;
        shuffleSoundRef.current.play().catch((error) => {
          console.error("Error playing initial shuffle sound:", error);
        });
      }
    }, 500); // Cards will spread after 500ms
    return () => clearTimeout(timer);
  }, [enableSound]);

  const handleCardClick = (index: number) => {
    if (onCardSelect && !isShuffling) {
      onCardSelect(index);
    }
  };

  const handleShuffle = () => {
    setIsShuffling(true);
    setShufflePhase("gathering");

    // Play shuffle sound if enabled
    if (enableSound && shuffleSoundRef.current) {
      shuffleSoundRef.current.currentTime = 0; // Reset to start
      shuffleSoundRef.current.play().catch((error) => {
        console.error("Error playing shuffle sound:", error);
      });
    }

    // After gathering completes, start spreading
    setTimeout(() => {
      setShufflePhase("spreading");
    }, 800); // Gather duration + small pause

    // Reset shuffling state after animation completes
    setTimeout(() => {
      setIsShuffling(false);
      setShufflePhase("idle");
    }, 2200); // Total animation duration adjusted for more cards
  };

  // Responsive card dimensions
  const isSmallScreen = screenWidth < 768;
  const cardWidth = 130;
  const cardHeight = isSmallScreen ? 170 : 205;
  const cardOffset = isSmallScreen ? 20 : 30;

  // Always show all cards with horizontal scrolling on smaller screens
  const displayCardCount = cardCount;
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
          delay: (displayCardCount - index) * 0.008, // Adjusted for 78 cards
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
          delay: index * 0.005, // Adjusted for 78 cards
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
          delay: (displayCardCount - index) * 0.008, // Adjusted for 78 cards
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

  useEffect(() => {
    const el = scrollContainerRef.current;
    const checkOverflow = () => {
      if (!el) {
        setIsOverflowing(containerWidth > screenWidth);
        return;
      }
      setIsOverflowing(el.scrollWidth > el.clientWidth);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [containerWidth, screenWidth]);

  return (
    <div className="flex flex-col items-center justify-center w-full gap-4 lg:gap-6">
      <div
        ref={scrollContainerRef}
        className={`flex items-center ${
          isOverflowing ? "justify-start" : "justify-center"
        } w-full overflow-x-auto pb-4 pt-8 `}
        style={{ height: `${cardHeight + 80}px` }}
      >
        <div
          className="relative"
          style={{
            minWidth: `${containerWidth}px`,
            maxWidth: "100%",
            height: `${cardHeight}px`,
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
      <div className="w-full flex items-center justify-center gap-2 md:gap-4">
        <button
          aria-label="Scroll left"
          onClick={() => {
            const el = scrollContainerRef.current;
            if (!el) return;
            const amount = Math.round(el.clientWidth * 0.8);
            el.scrollBy({ left: -amount, behavior: "smooth" });
          }}
          className={`p-2 rounded-full ${
            !isOverflowing ? "opacity-40 pointer-events-none" : "hover:bg-white/5"
          }`}
        >
          <Image src="/images/arrow-left.svg" alt="Scroll left" width={14} height={14} />
        </button>

        <p className="font-light text-[14px] leading-[1] tracking-normal text-center text-[#E5E3DC] text-shadow-custom">
          Scroll to choose
        </p>

        <button
          aria-label="Scroll right"
          onClick={() => {
            const el = scrollContainerRef.current;
            if (!el) return;
            const amount = Math.round(el.clientWidth * 0.8);
            el.scrollBy({ left: amount, behavior: "smooth" });
          }}
          className={`p-2 rounded-full ${
            !isOverflowing ? "opacity-40 pointer-events-none" : "hover:bg-white/5"
          }`}
        >
          <Image src="/images/arrow-right.svg" alt="Scroll right" width={14} height={14} />
        </button>
      </div>
      <div className="">
        {/* Shuffle Button */}
        <Button
          onClick={handleShuffle}
          disabled={isShuffling}
          borderRadius="40px"
          duration={3000}
          containerClassName="h-10 w-44"
          className={`bg-[#0A0A0A] text-[#CA9E4A] px-4   text-base md:px-4  transition-all ${
            isShuffling ? "opacity-60 cursor-not-allowed" : "hover:scale-100"
          }`}
          borderClassName="h-10 w-32  bg-gradient-to-r from-[#D2C8E0] via-[#8B7355] to-[#D2C8E0]"
          // disableAnimation={disableMovingBorder}
        >
          {isShuffling ? <span> Shuffling...</span> : <span>Re-shuffle Cards</span>}
        </Button>
      </div>
    </div>
  );
};

export default CardDeck;
