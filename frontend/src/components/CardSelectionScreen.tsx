"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import images from "@/constants/images";
import Input from "./Input";
import dynamic from "next/dynamic";
import { fetchAllTarotCards } from "@/lib/tarotHandlers";

import { TarotCard } from "@/types";

const CardDeck = dynamic(() => import("./CardDeck"), { ssr: false });

interface Message {
  type: "user" | "bot";
  content: string;
  isCardAnnouncement?: boolean;
}

interface CardSelectionScreenProps {
  question?: string;
  selectedCard?: TarotCard | null;
  hasRevealed?: boolean;
  onCardSelect?: (card: TarotCard) => void;
  userQuota?: number;
  onQuestionSubmit?: () => void;
}

const CardSelectionScreen: React.FC<CardSelectionScreenProps> = ({
  question = "",
  selectedCard = null,
  hasRevealed = false,
  onCardSelect,
  userQuota = 0,
  onQuestionSubmit,
}) => {
  const [userInput, setUserInput] = useState("");
  const [allCards, setAllCards] = useState<TarotCard[]>([]);
  const [isLoadingCards, setIsLoadingCards] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    { type: "user", content: "Should I accept the new job offer or not?" },
    // { type: "user", content: question },//TODO:uncomment this to use actual question
    { type: "bot", content: "Awesome! before we proceed, focus on your question and draw a card" },
  ]);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // Smooth scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const loadCards = async () => {
      setIsLoadingCards(true);
      const cards = await fetchAllTarotCards();
      setAllCards(cards);
      setIsLoadingCards(false);
      // Delay hiding skeleton to allow smooth transition
      setTimeout(() => {
        setShowSkeleton(false);
      }, 300);
    };
    loadCards();
  }, []);

  useEffect(() => {
    if (selectedCard && hasRevealed) {
      setMessages((prev) => [
        ...prev,
        { type: "bot", content: selectedCard.name, isCardAnnouncement: true },
        {
          type: "bot",
          content: `My dear, this is a truly fascinating draw for such a pivotal question! You've pulled The ${selectedCard.name}, and oh, what a card this is when contemplating a new path like a job offer!\n\n"Should you accept this new job offer?" The Wheel, my friend, spins with destiny and significant change. It's not a simple 'yes' or 'no' in the way one might expect, but a profound nod to the unfolding of your fate.`,
        },
        {
          type: "user",
          content: `why it's not a simple 'yes' or 'no' .`,
        },
        // {
        //   type: "bot",
        //   content: `My dear, this is a truly fascinating draw for such a pivotal question! You've pulled The ${selectedCard.name}, and oh, what a card this is when contemplating a new path like a job offer!\n\n"Should you accept this new job offer?" The Wheel, my friend, spins with destiny and significant change. It's not a simple 'yes' or 'no' in the way one might expect, but a profound nod to the unfolding of your fate.`,
        // },
        // {
        //   type: "user",
        //   content: `My dear, this is a truly fascinating draw .`,
        // },
        // {
        //   type: "bot",
        //   content: `My dear, this is a truly fascinating draw for such a pivotal question! You've pulled The ${selectedCard.name}, and oh, what a card this is when contemplating a new path like a job offer!\n\n"Should you accept this new job offer?" The Wheel, my friend, spins with destiny and significant change. It's not a simple 'yes' or 'no' in the way one might expect, but a profound nod to the unfolding of your fate.`,
        // },
      ]);
    }
  }, [selectedCard, hasRevealed]);

  return (
    <div
      className="relative z-10 flex flex-col lg:flex-row items-start w-full lg:min-h-screen lg:gap-8 lg:p-0 h-[100dvh] lg:h-auto"
      suppressHydrationWarning
    >
      {/* Left Side: Cards */}
      <div
        className={`w-full lg:flex-1 flex flex-col justify-center lg:min-h-screen ${
          selectedCard ? "py-2 px-4 flex-shrink-0" : "min-h-[55vh] p-4"
        }`}
      >
        {selectedCard ? (
          <>
            {/* Selected Card */}
            <div className="flex flex-row items-center lg:items-center space-x-3 justify-start lg:justify-center py-2 mt-[80px] lg:mt-0">
              <div className="relative w-16 lg:w-64 h-auto flex-shrink-0">
                <Image
                  src={selectedCard.image}
                  alt={selectedCard.name}
                  width={300}
                  height={500}
                  className="w-full h-auto rounded-lg shadow-2xl"
                />
              </div>
              <h2
                className="text-sm text-primary lg:text-3xl font-light tracking-wide text-left lg:text-center"
                style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
              >
                You chose the card <br />
                <span className="text-secondaryMain">{selectedCard.name}</span>
              </h2>
            </div>
          </>
        ) : (
          <div className=" ">
            {/* Title */}
            <h2
              className="text-lg lg:text-2xl font-light tracking-wide mb-0 lg:mb-8 text-center px-4 mt-[60px] lg:mt-0"
              style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
            >
              {isLoadingCards ? "Loading cards..." : "Take your time, focus on your question..."}
            </h2>

            {/* Down Arrow */}
            <div className="mb-0 lg:mb-4 flex items-center justify-center">
              <svg
                width="24"
                height="40"
                viewBox="0 0 24 40"
                fill="none"
                className="animate-bounce block leading-none"
              >
                {/* Long arrow shaft */}
                <path d="M12 4L12 32" stroke="#D2C8E0" strokeWidth="2" strokeLinecap="round" />

                {/* Wider arrow head */}
                <path
                  d="M12 32L4 24M12 32L20 24"
                  stroke="#D2C8E0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {/* Card Deck */}
            <div className="flex items-center justify-center overflow-x-hidden px-4 h-auto lg:h-[400px] -mt-10 lg:-mt-10">
              <div className="relative w-full min-h-[320px] lg:h-[400px]">
                {/* Skeleton Loader with fade-out */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    showSkeleton ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center w-full gap-3">
                    <div className="flex items-center justify-center w-full h-[220px] lg:h-[280px]">
                      {/* Single stacked card skeleton */}
                      <div
                        className="w-[130px] bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] animate-pulse"
                        style={{
                          height:
                            typeof window !== "undefined" && window.innerWidth < 768 ? "160px" : "205px",
                        }}
                      />
                    </div>
                    {/* Skeleton Shuffle Button */}
                    <div className="w-32 h-8 md:w-60 md:h-16 bg-[#1a1a1a] rounded-[1.75rem] border border-[#2a2a2a] animate-pulse" />
                  </div>
                </div>

                {/* Actual Card Deck with fade-in */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    !isLoadingCards ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <CardDeck
                    onCardSelect={(cardIndex) => {
                      if (allCards.length > 0 && onCardSelect) {
                        const randomCard = allCards[Math.floor(Math.random() * allCards.length)];
                        onCardSelect(randomCard);
                      }
                    }}
                    cardCount={20}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Side: Chat */}
      <div
        className={`w-full lg:flex-basis-[800px] lg:max-w-[800px] lg:flex-shrink-0 bg-[#0A0A0A] bg-opacity-90 lg:rounded-lg p-4 lg:p-6 flex flex-col lg:max-h-screen ${
          selectedCard ? "h-[50vh] lg:min-h-[100vh]" : "h-[45vh] lg:min-h-[100vh]"
        }`}
      >
        {/* Chat Header */}
        <div className="text-center mb-3 flex-shrink-0">
          <h3
            className="text-lg lg:text-[24px] font-extralight leading-[1]
"
            style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
          >
            Ask the Universe a Question
          </h3>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto mb-3 min-h-0 flex flex-col">
          {/* Spacer to push messages to bottom */}
          <div className="flex-1 min-h-0" />

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex items-start space-x-2 ${message.type === "user" ? "justify-end" : ""}`}
            >
              {message.type === "bot" && !message.isCardAnnouncement && (
                <Image
                  src={images.favicon}
                  alt="Bot"
                  width={32}
                  height={32}
                  className="rounded-full flex-shrink-0 mt-2"
                />
              )}
              {message.isCardAnnouncement ? (
                <div
                  className="w-full bg-[#141414] h-8 flex items-center justify-center text-sm font-light"
                  style={{ color: "#D2C8E0", fontFamily: "var(--font-josefin)" }}
                >
                  You chose the card
                  <span className="text-secondaryMain ml-1">{message.content}</span>
                </div>
              ) : (
                <div
                  className={`p-2 rounded-lg max-w-[70%]  lg:max-w-lg text-sm lg:text-base font-light ${
                    message.type === "user" ? "bg-[#2F5927]" : "bg-transparent"
                  }`}
                  style={{ color: "var(--primary-text)", fontFamily: "var(--font-josefin)" }}
                >
                  {message.content.split("\n").map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              )}
              {message.type === "user" && (
                <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-[#2F5927] flex items-center justify-center text-primary font-bold text-xs lg:text-sm flex-shrink-0 pt-1 mt-1">
                  U
                </div>
              )}
            </div>
          ))}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="mt-auto flex-shrink-0 w-full">
          <Input
            placeholder="Ex. How can I align my career with my true calling?"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onSubmit={() => {
              if (userInput.trim()) {
                setMessages((prev) => [...prev, { type: "user", content: userInput }]);
                setUserInput("");
                onQuestionSubmit?.();
              }
            }}
            buttonText="Ask"
            maxWidth=""
            disabled={!selectedCard}
          />
        </div>
      </div>
    </div>
  );
};

export default CardSelectionScreen;
