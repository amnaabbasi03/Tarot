const ReadingScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1A1333] to-[#0F0A22] flex flex-col items-center justify-center text-white px-4">
      <div className="w-32 h-48 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg shadow-lg mb-6 flex items-center justify-center">
        <span className="text-4xl drop-shadow-sm">🃏</span>
      </div>
      <h3 className="text-2xl font-serif mb-4 drop-shadow-md">The Fool (Upright)</h3>
      <p className="text-center max-w-2xl mb-6 drop-shadow-sm">🜂 Connecting to the universe...</p>
      <div className="max-w-2xl text-center space-y-4">
        <p className="drop-shadow-sm">
          The Fool represents new beginnings, innocence, and spontaneity. In your career question, this
          card suggests that taking a leap of faith might be exactly what you need.
        </p>
        <p className="drop-shadow-sm">
          Trust in the journey ahead, even if the path seems uncertain. Your intuition is guiding you
          toward fresh opportunities.
        </p>
        <p className="drop-shadow-sm">
          Practical reflection: Consider what small step you can take today toward your goals.
        </p>
      </div>
      <div className="flex gap-4 mt-6">
        <button className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-semibold shadow-md">
          Ask for Clarification
        </button>
        <button className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-semibold shadow-md">
          End Reading
        </button>
      </div>
    </div>
  );
};

export default ReadingScreen;
