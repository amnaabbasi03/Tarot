import { TarotCard } from "@/types";
import axios from "axios";

const TAROT_API_BASE = "https://tarotapi.dev/api/v1";

export interface TarotApiCard {
  type: string;
  name_short: string;
  name: string;
  value: string;
  value_int: number;
  meaning_up: string;
  meaning_rev: string;
  desc: string;
}

export async function fetchRandomCard(): Promise<TarotCard> {
  try {
    const response = await axios.get(`${TAROT_API_BASE}/cards/random?n=1`);
    const data = response.data;

    if (!data.cards || data.cards.length === 0) {
      throw new Error("No cards returned from API");
    }

    const apiCard: TarotApiCard = data.cards[0];

    // Convert API format to our TarotCard format
    return convertApiCardToTarotCard(apiCard);
  } catch (error) {
    console.error("Error fetching random card:", error);
    // Return a fallback card
    return {
      id: "fallback",
      name: "The Fool",
      image: `/images/fortuneWheel.svg`,
      description: "A card representing new beginnings and adventures.",
      keywords: ["new beginnings", "innocence", "adventure"],
      upright: ["New opportunities", "Fresh starts", "Taking risks"],
      reversed: ["Recklessness", "Poor judgment", "Naivety"],
    };
  }
}

function convertApiCardToTarotCard(apiCard: TarotApiCard): TarotCard {
  return {
    id: apiCard.name_short,
    name: apiCard.name,
    image: `/images/fortuneWheel.svg`,
    description: apiCard.desc,
    keywords: [],
    upright: [apiCard.meaning_up],
    reversed: [apiCard.meaning_rev],
  };
}

export async function fetchAllCards(): Promise<TarotApiCard[]> {
  try {
    const response = await axios.get(`${TAROT_API_BASE}/cards`);
    return response.data.cards || [];
  } catch (error) {
    console.error("Error fetching all cards:", error);
    return [];
  }
}

export async function fetchAllTarotCards(): Promise<TarotCard[]> {
  try {
    const apiCards = await fetchAllCards();
    return apiCards.map(convertApiCardToTarotCard);
  } catch (error) {
    console.error("Error fetching all tarot cards:", error);
    return [];
  }
}
