const QuestionEntry = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#CBB9FF] to-[#D4CCFF] flex flex-col items-center justify-center text-center px-4 text-gray-800">
      <h2 className="text-3xl md:text-4xl font-serif mb-6 text-purple-900">
        What&apos;s on your mind today?
      </h2>
      <textarea
        className="w-full max-w-md p-4 rounded-lg border-2 border-purple-300 bg-white/95 placeholder-gray-500 resize-none shadow-md"
        rows={4}
        placeholder="e.g., What does my next career move look like?"
      />
      <p className="text-sm text-gray-700 mt-2 max-w-md">
        You can ask about love, career, relationships, or any decision — speak naturally.
      </p>
      <button className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-lg font-semibold shadow-md">
        Continue to Card Draw
      </button>
    </div>
  );
};

export default QuestionEntry;
