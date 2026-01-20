"use client";

import images from "@/constants/images";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Input from "./Input";
import AnimatedInstructions from "./AnimatedInstructions";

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
    <div className="relative z-10 flex flex-col items-center w-full min-h-screen pt-0 md:pt-0 pb-0 md:pb-0 justify-between md:justify-center md:space-y-6 overflow-auto">
      {/* Background Overlay - Appears when focused */}
      <motion.div
        className="absolute md:fixed inset-0 z-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isFocused ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-full max-w-[800px] h-full bg-[#0A0A0AE5]" />
      </motion.div>

      {/* Top Section: Cosmic Wheel + Title + Input */}
      <div className="flex flex-col items-center justify-between md:justify-around w-full flex-1 px-4 md:flex-none md:space-y-4 pb-1 md:pb-0 pt-4 md:pt-12 relative z-10 h-[75%] md:h-auto mb-6">
        {/* Cosmic Wheel - Fades down when focused */}
        <motion.div
          className="relative w-[302px] md:w-[448px] h-[302px] md:h-[448px] mb-1 md:mb-0 mt-6 md:mt-8 flex-shrink-0 rounded-[229px] overflow-hidden"
          animate={{
            opacity: isFocused ? 0.2 : screenSize === "small" ? 1 : 1,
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
            scale: isFocused ? 0.6 : 1,
          }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <h1
            className="text-[28px] sm:text-[32px] md:text-[52px] max-w-[341px] md:max-w-[752px] 
             font-light md:font-light tracking-normal mb-1 md:mb-4 text-center text-[#D2C8E0] text-shadow-custom"
          >
            Ask the Universe a
            <br className="md:hidden" />
            <span className="inline-block">&nbsp;Question</span>
          </h1>
        </motion.div>

        <AnimatedInstructions isFocused={isFocused} />

        {/* Input - Always in same position */}
        <div className="w-full max-w-[800px] mx-auto flex flex-col ">
          {error && <p className="text-red-500 text-sm mb-2 text-center">{error}</p>}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: isFocused ? 0.3 : 0 }}
            transition={{ delay: isFocused ? 0.3 : 0 }}
            className="text-xs md:text-[12px] font-light pl-2 md:pl-3 mb-2 text-left h-auto"
            style={{ color: "#E5E3DC" }}
          >
            We are currently supporting English language only{" "}
            <span className="inline sm:hidden">
              <br />
            </span>{" "}
            shortly we will add more languages
          </motion.p>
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
        <p className="mb-2 font-noto font-extralight text-[20px] leading-[100%] tracking-normal text-center text-[#7F6B44] text-shadow-custom">
          Your intuition meets AI wisdom!
        </p>
        <p className="font-noto font-light text-xs leading-[18px] tracking-normal text-center text-[#E5E3DC] text-shadow-custom opacity-40">
          Advanced AI meets ancient tarot wisdom to deliver personalized, <br /> intuitive readings
          anytime you seek guidance
        </p>
      </motion.div>
    </div>
  );
};

export default Hero;
