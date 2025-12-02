const PaymentScreen = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-300 via-yellow-200 to-yellow-100 flex flex-col items-center justify-center text-center px-6">
      {/* Heading */}
      <h2 className="text-4xl font-serif mb-10 text-yellow-900 drop-shadow-md">
        Choose Your Path
      </h2>

      {/* Card Container */}
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md border border-yellow-300">
        <h3 className="text-3xl font-bold mb-3 text-yellow-800">
          $1 for 1 question + 3 draws
        </h3>
        <p className="text-yellow-700 mb-6">
          Unlock deeper insights with follow-up cards
        </p>
        <button className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-semibold rounded-xl shadow-md transition-colors">
          Purchase Now
        </button>
      </div>

      {/* Footer Note */}
      <p className="text-sm text-yellow-900 mt-6 max-w-md drop-shadow-sm">
        Your readings are private and secure. We respect your journey.
      </p>
    </div>
  );
};

export default PaymentScreen;
