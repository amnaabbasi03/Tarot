"use client";

import React, { useState } from "react";
import Image from "next/image";
import images from "@/constants/images";
import Logo from "./Logo";
import PageHeader from "./PageHeader";
import ChatBubble from "./ChatBubble";
import Input from "./Input";
import ActionButton from "./ActionButton";

interface ReadingResultScreenProps {
  cardName: string;
  cardImage: string;
  question: string;
  reading: string[];
  onUnlock?: () => void;
}

const ReadingResultScreen: React.FC<ReadingResultScreenProps> = ({
  cardName,
  cardImage,
  question,
  reading,
  onUnlock,
}) => {
  const [userInput, setUserInput] = useState("");

  return (
    <div className="relative z-10 flex flex-col px-4 w-full">
      {/* Header */}
      <div className="relative z-10 mt-8 text-center md:text-right md:mr-8">
        <PageHeader text="Ask the Universe a Question" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col md:flex-row items-start justify-center gap-8 md:gap-12 py-12 max-w-7xl mx-auto w-full">
        {/* Left Side - Card */}
        <div className="flex-shrink-0 w-full md:w-auto flex flex-col items-center md:items-start space-y-4">
          <div className="relative w-48 md:w-64 h-auto">
            <Image
              src={cardImage}
              alt={cardName}
              width={300}
              height={500}
              className="w-full h-auto rounded-lg shadow-2xl"
            />
          </div>

          <div className="text-center md:text-left">
            <p
              className="text-sm md:text-base font-light"
              style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
            >
              You chose the card
            </p>
            <h3
              className="text-xl md:text-2xl font-light"
              style={{ color: "#E5C68B", fontFamily: "var(--font-josefin)" }}
            >
              {cardName}
            </h3>
          </div>
        </div>

        {/* Right Side - Reading */}
        <div className="flex-1 space-y-6 max-w-2xl">
          {/* Question Bubble */}
          <ChatBubble variant="highlight">{question}</ChatBubble>

          {/* AI Response */}
          <div className="flex items-start space-x-2">
            <div className="mt-1 flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z" fill="#E5C68B" />
              </svg>
            </div>
            <div className="space-y-4">
              {reading.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-sm md:text-base font-light leading-relaxed"
                  style={{ color: "#E5C68B", fontFamily: "var(--font-josefin)" }}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          {/* Unlock More Section */}
          <div className="mt-8 p-6 rounded-lg border border-secondary/30 bg-black/40 backdrop-blur-sm text-center space-y-4">
            <p
              className="text-sm md:text-base font-light"
              style={{ color: "#E5C68B", fontFamily: "var(--font-josefin)" }}
            >
              We hope you are satisfied with the answer you got.
              <br />
              Have more questions?
            </p>
            <ActionButton onClick={onUnlock} variant="primary">
              Unlock 5 more
            </ActionButton>
          </div>

          {/* Input Area */}
          <div className="mt-6">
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
    </div>
  );
};

export default ReadingResultScreen;
