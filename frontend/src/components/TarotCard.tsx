"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion"; // Optional for advanced animations

interface TarotCardProps {
  frontImage: string;
  backVideo: string;
}

export default function TarotCard({ frontImage, backVideo }: TarotCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  // Automatic rotation every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsFlipped((prev) => !prev);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-b from-purple-900 to-black">
      {/* 3D Card Container */}
      <div
        className="relative w-64 h-96 cursor-pointer perspective-1000"
        onClick={handleFlip}
        style={{ transform: "rotateZ(4deg)" }}
      >
        <motion.div
          className="w-full h-full relative preserve-3d"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Front Side (Tarot Card Image) */}
          <div
            className="absolute inset-0 w-full h-full backface-hidden rounded-lg shadow-lg"
            style={{ backfaceVisibility: "hidden" }}
          >
            <img
              src={frontImage} // e.g., "/tarot-card-front.png"
              alt="Tarot Card Front"
              className="w-full h-full object-cover rounded-lg"
            />
          </div>

          {/* Back Side (Animated Video/GIF) */}
          <div
            className="absolute inset-0 w-full h-full backface-hidden rounded-lg shadow-lg rotate-y-180"
            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
          >
            <video
              src={backVideo} // e.g., "/angel-pouring-water.mp4"
              autoPlay
              loop
              muted
              className="w-full h-full object-cover rounded-lg"
            />
            {/* Alternative: Use a GIF */}
            {/* <img src="/angel-pouring-water.gif" alt="Animated Scene" className="w-full h-full object-cover rounded-lg" /> */}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
