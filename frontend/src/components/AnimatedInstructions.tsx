"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface AnimatedInstructionsProps {
  isFocused: boolean; // input focus state
}

const instructions = [
  "Take a deep breath . . .\nFocus on your question or\nsituation.",
  "Invite the universe to guide your intuition",
  "Hold your intention gently in your mind.",
  "Trust that the cards will reveal\nwhat you need to know",
];

const AnimatedInstructions: React.FC<AnimatedInstructionsProps> = ({ isFocused }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!isFocused) {
      setStep(0);
      return;
    }

    const interval = setInterval(() => {
      setStep((prev) => (prev + 1) % instructions.length);
    }, 4000); // each instruction visible for 3s

    return () => clearInterval(interval);
  }, [isFocused]);

  return (
    <div
      className="absolute w-full text-center pointer-events-none"
      style={{
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        maxWidth: "699px",
        minHeight: "260px",
      }}
    >
      <AnimatePresence mode="wait">
        {isFocused && (
          <motion.p
            key={step}
            className="text-xl sm:text-[32px] md:text-5xl font-light tracking-normal text-center leading-none"
            style={{ color: "#7F6B44", whiteSpace: "pre-line" }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
          >
            {instructions[step]}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AnimatedInstructions;
