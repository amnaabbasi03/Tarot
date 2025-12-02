"use client";
import { useEffect, useState } from "react";
import SmallTarotCard from "./SmallTarotCard";

interface TarotCard {
  type: string;
  name_short: string;
  name: string;
  value: string;
  value_int: number;
  meaning_up: string;
  meaning_rev: string;
  desc: string;
}

export default function TarotDeck() {
  const [cards, setCards] = useState<TarotCard[]>([]);

  useEffect(() => {
    fetch("https://tarotapi.dev/api/v1/cards")
      .then((res) => res.json())
      .then((data) => setCards(data.cards));
  }, []);

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4 text-center">Tarot Deck</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <SmallTarotCard key={card.name_short} card={card} />
        ))}
      </div>
    </div>
  );
}
