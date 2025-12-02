"use client";

import { useState } from "react";
import Hero from "@/components/Hero";
import CardSelectionScreen from "@/components/CardSelectionScreen";
import CardAnimationScreen from "@/components/CardAnimationScreen";
import CardRevealModal from "@/components/CardRevealModal";
import ReadingResultScreen from "@/components/ReadingResultScreen";
import ActionButton from "@/components/ActionButton";

type Screen = "hero" | "cardSelection" | "cardAnimation" | "cardReveal" | "reading" | "expandedReading";

export default function Demo() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("hero");

  // Sample data
  const sampleQuestion = "Should I accept the new job offer or not?";
  const sampleCardName = "Wheel of Fortune";
  const sampleCardImage = "/images/fortuneWheel.svg";
  const sampleCardDescription =
    "The Wheel of Fortune tarot card fundamentally represents destiny, the cyclical nature of life, and pivotal turning points. It signifies that major changes are in motion, often beyond one's control, bringing forth either fated events, shifts in luck, or the culmination of past actions. This card serves as a powerful reminder to embrace the inevitable ebb and flow of existence, adapt to new opportunities, and trust in the larger forces guiding one's unique path and purpose.";

  const sampleReading = [
    "My dear, this is a truly fascinating draw for such a pivotal question! You've pulled The Wheel of Fortune, and oh, what a card this is when contemplating a new path like a job offer!",
    "\"Should you accept this new job offer?\" The Wheel, my friend, spins with destiny and significant change. It's not a simple 'yes' or 'no' in the way one might expect, but a profound nod to the unfolding of your fate. This card suggests that this offer isn't just a random opportunity; it's a mage turning point, a fated step on your path like a job offer!",
  ];

  const fullReading = [
    "My dear, this is a truly fascinating draw for such a pivotal question! You've pulled The Wheel of Fortune, and oh, what a card this is when contemplating a new path like a job offer!",
    "\"Should you accept this new job offer?\" The Wheel, my friend, spins with destiny and significant change. It's not a simple 'yes' or 'no' in the way one might expect, but a profound nod to the unfolding of your fate. This card suggests that this offer isn't just a random opportunity; it's a mage turning point, a fated step on your path like a job offer!",
    "The Wheel rarely appears for insignificant moments. It signals that this offer is a part of your larger journey, a pre-destined step towards where you're meant to be. While there's an element of fate here, it doesn't mean you have no choice. Rather, it means that accepting this offer aligns with a significant change in your circumstances that will push you towards growth and exciting new horizons!",
  ];

  const renderScreen = () => {
    switch (currentScreen) {
      case "hero":
        return <Hero onSubmit={() => setCurrentScreen("cardSelection")} />;
      case "cardSelection":
        return (
          <CardSelectionScreen
            question={sampleQuestion}
            selectedCard={null}
            hasRevealed={false}
            onCardSelect={(index) => {
              console.log("Card selected:", index);
              setCurrentScreen("cardAnimation");
            }}
          />
        );
      case "cardAnimation":
        return (
          <CardAnimationScreen
            message="Take your time, focus on your question..."
            onComplete={() => setCurrentScreen("cardReveal")}
          />
        );
      case "cardReveal":
        return (
          <CardRevealModal
            cardName={sampleCardName}
            cardDescription={sampleCardDescription}
            cardImage={sampleCardImage}
            onContinue={() => setCurrentScreen("reading")}
            onClose={() => setCurrentScreen("cardSelection")}
            isVisible={true}
          />
        );
      case "reading":
        return (
          <ReadingResultScreen
            cardName={sampleCardName}
            cardImage={sampleCardImage}
            question={sampleQuestion}
            reading={sampleReading}
            onUnlock={() => setCurrentScreen("expandedReading")}
          />
        );

      default:
        return <Hero onSubmit={() => setCurrentScreen("cardSelection")} />;
    }
  };

  return (
    <div className="relative">
      {renderScreen()}

      {/* Navigation Panel - For Demo Purposes */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[100] bg-black/90 backdrop-blur-md rounded-lg p-4 border border-secondary/30">
        <div className="flex flex-wrap gap-2 justify-center">
          <ActionButton
            variant={currentScreen === "hero" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("hero")}
            className="text-xs px-3 py-2"
          >
            Hero
          </ActionButton>
          <ActionButton
            variant={currentScreen === "cardSelection" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("cardSelection")}
            className="text-xs px-3 py-2"
          >
            Card Selection
          </ActionButton>
          <ActionButton
            variant={currentScreen === "cardAnimation" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("cardAnimation")}
            className="text-xs px-3 py-2"
          >
            Card Animation
          </ActionButton>
          <ActionButton
            variant={currentScreen === "cardReveal" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("cardReveal")}
            className="text-xs px-3 py-2"
          >
            Card Reveal
          </ActionButton>
          <ActionButton
            variant={currentScreen === "reading" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("reading")}
            className="text-xs px-3 py-2"
          >
            Reading
          </ActionButton>
          <ActionButton
            variant={currentScreen === "expandedReading" ? "primary" : "secondary"}
            onClick={() => setCurrentScreen("expandedReading")}
            className="text-xs px-3 py-2"
          >
            Expanded
          </ActionButton>
        </div>
      </div>
    </div>
  );
}
