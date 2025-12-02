"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface StarProps {
  size: number;
  x: number;
  y: number;
  speed: number;
  delay: number;
  color: string;
  brightness: number;
}

const Star = ({ size, x, y, speed, delay, color, brightness }: StarProps) => (
  <motion.div
    initial={{ x, y, opacity: brightness * 0.6 }}
    animate={{
      x: [x, x + Math.random() * 30 - 15, x],
      y: [y, y + Math.random() * 30 - 15, y],
      opacity: [brightness * 0.6, brightness, brightness * 0.7, brightness],
    }}
    transition={{
      repeat: Infinity,
      duration: speed,
      delay,
      ease: "easeInOut",
    }}
    style={{
      position: "absolute",
      width: size,
      height: size,
      borderRadius: "50%",
      backgroundColor: color,
      boxShadow: `0 0 ${size * 3}px ${color}, 0 0 ${size * 6}px ${color}`,
      filter: `blur(${size * 0.1}px)`,
    }}
  />
);

const StarryBackground = () => {
  const [stars, setStars] = useState<StarProps[]>([]);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Star color - consistent warm tone
    const starColor = "#ffffff";

    // Create galaxy clusters (denser regions)
    const clusters = Array.from({ length: 5 }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      radius: Math.random() * 300 + 200,
    }));

    const newStars: StarProps[] = [];

    // Main star field (dense)
    for (let i = 0; i < 3200; i++) {
      const isClusterStar = Math.random() > 0.4;
      let x, y;

      if (isClusterStar) {
        // Place star in or near a cluster
        const cluster = clusters[Math.floor(Math.random() * clusters.length)];
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * cluster.radius;
        x = cluster.x + Math.cos(angle) * distance;
        y = cluster.y + Math.sin(angle) * distance;
      } else {
        // Random placement
        x = Math.random() * w;
        y = Math.random() * h;
      }

      const size = Math.random() * 2.5 + 0.5;
      const brightness = Math.random() * 0.4 + 0.4;

      newStars.push({
        size,
        x: Math.max(0, Math.min(w, x)),
        y: Math.max(0, Math.min(h, y)),
        speed: Math.random() * 30 + 10,
        delay: Math.random() * 8,
        color: starColor,
        brightness,
      });
    }

    // Add larger, brighter stars
    for (let i = 0; i < 150; i++) {
      newStars.push({
        size: Math.random() * 3 + 2,
        x: Math.random() * w,
        y: Math.random() * h,
        speed: Math.random() * 20 + 15,
        delay: Math.random() * 5,
        color: starColor,
        brightness: Math.random() * 0.4 + 0.6,
      });
    }

    setStars(newStars);
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: -1,
        overflow: "hidden",
        background: "#000000",
      }}
    >
      {stars.map((star, index) => (
        <Star key={index} {...star} />
      ))}
    </div>
  );
};

export default StarryBackground;
