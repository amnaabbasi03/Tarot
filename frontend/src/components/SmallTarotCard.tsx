"use client";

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

interface SmallTarotCardProps {
  card: TarotCard;
}

export default function SmallTarotCard({ card }: SmallTarotCardProps) {
  return (
    <div
      className="bg-white rounded-lg shadow-md p-4 m-2 w-64 h-80 flex flex-col justify-between border border-gray-200 hover:shadow-lg transition-shadow"
     
    >
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-1">{card.name}</h3>
        <p className="text-sm text-gray-600 mb-2">Type: {card.type}</p>
        <p className="text-sm text-gray-600 mb-2">Value: {card.value}</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <p className="text-xs text-gray-700 line-clamp-4">{card.meaning_up}</p>
      </div>
      <div className="mt-2">
        <button className="text-xs bg-purple-600 text-white px-2 py-1 rounded hover:bg-purple-700 transition-colors">
          View Details
        </button>
      </div>
    </div>
  );
}
