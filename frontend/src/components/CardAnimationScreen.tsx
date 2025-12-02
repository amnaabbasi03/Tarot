"use client";

import React, { useState } from "react";
import Image from "next/image";
import images from "@/constants/images";
import Logo from "./Logo";
import PageHeader from "./PageHeader";
import dynamic from "next/dynamic";
import ChatBubble from "./ChatBubble";
import Input from "./Input";

const CardDeck = dynamic(() => import("./CardDeck"), { ssr: false });

interface CardAnimationScreenProps {
  message?: string;
  onComplete?: () => void;
}

const CardAnimationScreen: React.FC<CardAnimationScreenProps> = ({
  message = "Choose a card to proceed",
  onComplete,
}) => {
  const [userInput, setUserInput] = useState("");
  const [selectedCard, setSelectedCard] = useState<number | null>(null);

  return (
    <div className="relative z-10 flex flex-col items-center px-4 w-full max-w-6xl">
      {/* Header */}
      <div className="relative z-10 mt-8">
        <PageHeader text="Ask the Universe a Question" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center w-full max-w-6xl">
        {/* Title */}
        <h2
          className="text-xl md:text-2xl font-light tracking-wide mb-4 text-center"
          style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
        >
          {message}
        </h2>

        {/* Down Arrow */}
        <div className="mb-8">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="animate-bounce">
            <path d="M12 4L12 20M12 20L6 14M12 20L18 14" stroke="#D2C8E0" strokeWidth="2" />
          </svg>
        </div>

        {/* Card Deck with animation */}
        <div className="mb-12 relative">
          {selectedCard !== null ? (
            <div className="animate-pulse">
              <CardDeck onCardSelect={(index) => setSelectedCard(index)} cardCount={20} />
            </div>
          ) : (
            <CardDeck onCardSelect={(index) => setSelectedCard(index)} cardCount={20} />
          )}
        </div>
      </div>

      {/* Right Side Chat */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20 space-y-4 max-w-xs hidden lg:block">
        <ChatBubble variant="highlight">Should I accept the new job offer or not?</ChatBubble>

        <div className="flex items-start space-x-2">
          <div className="mt-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z" fill="#E5C68B" />
            </svg>
          </div>
          <ChatBubble>Awesome! before we proceed, focus on your question and draw a card</ChatBubble>
        </div>

        <div className="mt-4">
          <Input
            placeholder=""
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onSubmit={() => console.log("User input:", userInput)}
            buttonText="Ask"
          />
        </div>
      </div>
    </div>
  );
};

export default CardAnimationScreen;
