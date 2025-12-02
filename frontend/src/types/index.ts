export interface TarotCard {
  id: string;
  name: string;
  image: string;
  description: string;
  keywords: string[];
  upright: string[];
  reversed: string[];
}

export interface Reading {
  id: string;
  question: string;
  cardDrawn: TarotCard;
  reading: string[];
  fullReading?: string[];
  timestamp: Date;
}

export interface User {
  id: string;
  name?: string;
  email?: string;
  readingsRemaining: number;
  totalReadings: number;
}

export type AppScreen =
  | "hero"
  | "focus"
  | "cardSelection"
  | "cardAnimation"
  | "cardReveal"
  | "reading"
  | "expandedReading"
  | "payment";
