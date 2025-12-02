"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/Hero";
import dynamic from "next/dynamic";
import CardRevealModal from "@/components/CardRevealModal";
import { TarotCard } from "@/types";
import { useDevice } from "@/lib/DeviceContext";
import { useModal } from "@/lib/ModalContext";
import { saveUserSession, getUserSession, incrementQuota } from "@/lib/firebase";
import PaymentModal from "@/components/PaymentModal";

const CardSelectionScreen = dynamic(() => import("@/components/CardSelectionScreen"), { ssr: false });

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<"hero" | "selection">("hero");
  const [question, setQuestion] = useState("");
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [temporaryCard, setTemporaryCard] = useState<TarotCard | null>(null);
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [userQuota, setUserQuota] = useState<number>(0);
  const [isQuotaLoaded, setIsQuotaLoaded] = useState<boolean>(false);
  const { deviceId } = useDevice();
  const { isPaymentModalOpen, setIsPaymentModalOpen } = useModal();

  const handleAsk = (q: string) => {
    setQuestion(q);
    setCurrentScreen("selection");
  };

  const handleCardSelect = (card: TarotCard) => {
    if (userQuota > 0) {
      setIsPaymentModalOpen(true);
    } else {
      setTemporaryCard(card);
      setShowRevealModal(true);
    }
  };

  const handleContinueFromReveal = async () => {
    // Only increment quota if session is loaded and quota is 0
    if (deviceId && isQuotaLoaded && userQuota === 0) {
      await incrementQuota(deviceId);
      // Update local quota state
      const session = await getUserSession(deviceId);
      if (session) {
        setUserQuota(session.quota);
      }
    }
    setSelectedCard(temporaryCard);
    setTemporaryCard(null);
    setShowRevealModal(false);
    setHasRevealed(true);
  };

  useEffect(() => {
    if (deviceId) {
      const initializeUserSession = async () => {
        const existingSession = await getUserSession(deviceId);
        // console.log("existingSession", existingSession);
        if (!existingSession) {
          await saveUserSession(deviceId, 0);
          setUserQuota(0);
        } else {
          setUserQuota(existingSession.quota);
        }
        setIsQuotaLoaded(true); //we need a way to tell “we've fetched the real quota from the server” so we don’t treat the initial default (0) as the real server quota.
      };
      initializeUserSession();
    }
  }, [deviceId]);

  return (
    <div>
      {currentScreen === "hero" ? (
        <Hero onSubmit={handleAsk} />
      ) : (
        <CardSelectionScreen
          question={question}
          selectedCard={selectedCard}
          hasRevealed={hasRevealed}
          onCardSelect={handleCardSelect}
          userQuota={userQuota}
          onQuestionSubmit={() => {
            setSelectedCard(null);
            setHasRevealed(false);
          }}
        />
      )}
      {isPaymentModalOpen && <PaymentModal isVisible={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} />}
      {showRevealModal && temporaryCard && (
        <CardRevealModal
          cardName={temporaryCard.name}
          cardDescription={temporaryCard.description}
          cardImage={temporaryCard.image}
          onContinue={handleContinueFromReveal}
          onClose={() => {
            setTemporaryCard(null);
            setShowRevealModal(false);
          }}
          isVisible={showRevealModal}
        />
      )}
    </div>
  );
}
