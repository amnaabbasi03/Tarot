const CardSelection = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#3A1C71] to-[#2D1B5A] flex flex-col items-center justify-center text-white text-center px-4">
      <p className="text-xl md:text-2xl mb-8 drop-shadow-md">
        Focus on your question. When you&apos;re ready, pick a card.
      </p>
      <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
        {/* Placeholder for cards */}
        {Array.from({ length: 5 }, (_, i) => (
          <div
            key={i}
            className="w-20 h-32 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer flex items-center justify-center transform hover:scale-105"
          >
            <span className="text-2xl drop-shadow-sm">🃏</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CardSelection;
