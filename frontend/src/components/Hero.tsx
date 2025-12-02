"use client";

import images from "@/constants/images";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Input from "./Input";

interface HeroProps {
  onSubmit: (question: string) => void;
}

const Hero: React.FC<HeroProps> = ({ onSubmit }) => {
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [screenSize, setScreenSize] = useState<"small" | "medium" | "large">("large");

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) setScreenSize("small");
      else if (width < 1680) setScreenSize("medium");
      else setScreenSize("large");
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isQuestion = (text: string) => {
    if (!text) return false;
    const questionWords = [
      "what",
      "why",
      "how",
      "when",
      "where",
      "who",
      "is",
      "are",
      "do",
      "does",
      "should",
      "can",
      "could",
      "would",
      "will",
    ];
    const trimmed = text.trim().toLowerCase();
    // Ends with '?' → consider as question
    if (trimmed.endsWith("?")) return true;
    // Check if it starts with a question word
    return questionWords.some((q) => trimmed.startsWith(q + " "));
  };

  const handleAsk = () => {
    if (!isQuestion(question)) {
      setError("Please make this a question.");
      return;
    }
    setError("");
    if (question.trim()) {
      onSubmit(question);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setQuestion(e.target.value);
    if (error) setError("");
  };

  return (
    <div className="relative z-10 flex flex-col items-center w-full h-[calc(100vh-80px)] pt-0 md:pt-0 pb-0 md:pb-0 md:justify-center md:space-y-6">
      {/* Background Overlay - Appears when focused */}
      <motion.div
        className="fixed inset-0 z-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isFocused ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full max-w-[800px] h-full bg-[#0A0A0AE5]" />
      </motion.div>

      {/* Top Section: Cosmic Wheel + Title + Input */}
      <div className="flex flex-col items-center justify-end md:justify-around w-full flex-1 px-4 md:flex-none md:space-y-6 pb-8 md:pb-0 relative z-10">
        {/* Cosmic Wheel - Fades down when focused */}
        <motion.div
          className="relative w-62 md:w-[458px] h-60 md:h-[458px] mb-2 md:mb-0 mt-6 md:mt-12 flex-shrink-0"
          animate={{
            opacity: isFocused ? 0.2 : 1,
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <Image src={images.cosmicWheel} alt="Cosmic Wheel" fill style={{ objectFit: "contain" }} />
        </motion.div>

        {/* Title - Animates up when focused, positioned below cosmic wheel initially */}
        <motion.div
          className="mx-auto flex flex-col items-center w-full"
          style={{ maxWidth: "100%" }}
          animate={{
            y: isFocused ? (screenSize === "small" ? -330 : screenSize === "medium" ? -450 : -500) : 0,
            scale: isFocused ? 0.5 : 1,
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <h1
            className="text-[36px] md:text-[53px] max-w-[350px] md:max-w-[1001px] 
             font-extralight md:font-extralight tracking-wide mb-2 md:mb-6 text-center"
            style={{
              color: "#D2C8E0",
              fontFamily: "var(--font-josefin)",
              textShadow: "0px 4px 4px #00000040",
              filter: "drop-shadow(0px 4px 4px #E5C68BCC)",
              fontWeight: "200",
            }}
          >
            Ask the Universe
            <br className="md:hidden" />
            <span className="inline-block">&nbsp;a Question</span>
          </h1>
        </motion.div>

        {/* Guidance Text - Slides up from bottom when focused */}
        <motion.div
          className="absolute w-full text-center pointer-events-none"
          style={{ top: "50%", left: "50%", x: "-50%" }}
          initial={{ y: 200, opacity: 0 }}
          animate={{
            y: isFocused ? -80 : 200,
            opacity: isFocused ? 1 : 0,
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <p
            className="text-xl md:text-[52px] font-extralight tracking-wider leading-[1.15]"
            style={{ color: "#7F745F" }}
          >
            Take a deep breath.
            <br />
            Focus on your question or <br />
            situation.
          </p>
        </motion.div>

        {/* Input - Always in same position */}
        <div className="w-full max-w-[800px] mx-auto flex flex-col">
          {error && <p className="text-red-500 text-sm mb-2 text-center">{error}</p>}
          {isFocused && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-xs md:text-[12px] font-light pl-2 md:pl-8 mb-2 text-left"
              style={{ color: "#5A5660" }}
            >
              We are currently supporting English language only, shortly we will add more languages.
            </motion.p>
          )}
          <Input
            placeholder="Eg. How can I align my career with my true calling?"
            value={question}
            onChange={handleInputChange}
            onSubmit={handleAsk}
            buttonText="Ask"
            isFocused={isFocused}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
        </div>
      </div>

      {/* Bottom Text - Always in same position, full opacity */}
      <motion.div
        className="w-full text-center px-4 pb-0 md:pb-0 md:mt-12 flex-shrink-0 relative z-10"
        animate={{
          opacity: 1,
        }}
      >
        <p className="text-lg md:text-[24px] font-extralight tracking-wide mb-2 text-[#E5C68B]">
          Your intuition meets AI wisdom
        </p>
        <p className="text-sm md:text-base font-light text-primaryMain leading-[20px]">
          Advanced AI meets ancient tarot wisdom to deliver personalized, <br /> intuitive readings
          anytime you seek guidance
        </p>
      </motion.div>
    </div>
  );
};

export default Hero;
