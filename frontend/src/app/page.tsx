"use client";

import { useEffect, useState } from "react";
import Hero from "@/components/Hero";
import dynamic from "next/dynamic";
import CardRevealModal from "@/components/CardRevealModal";
import { TarotCard } from "@/types";
import { useDevice } from "@/lib/DeviceContext";
import { useModal } from "@/lib/ModalContext";
import { saveUserSession, getUserSession, decrementQuota } from "@/lib/firebase";
import PaymentModal from "@/components/PaymentModal";
import { fetchUserQuota } from "@/lib/userHandlers";
import { useQuota } from "@/lib/QuotaContext";
import Cookies from "js-cookie";

const CardSelectionScreen = dynamic(() => import("@/components/CardSelectionScreen"), { ssr: false });

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<"hero" | "selection">("hero");
  const [question, setQuestion] = useState("");
  const [activeReadingCard, setActiveReadingCard] = useState<TarotCard | null>(null);

  const [cardsHistory, setCardsHistory] = useState<TarotCard[]>([]);
  const [currentHistoryIndex, setCurrentHistoryIndex] = useState(0);
  const [temporaryCard, setTemporaryCard] = useState<TarotCard | null>(null);
  const [showRevealModal, setShowRevealModal] = useState(false);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [isQuotaLoaded, setIsQuotaLoaded] = useState<boolean>(false);
  const [showCardDeck, setShowCardDeck] = useState(true);
  // Preview index for showing a historical card on the left WITHOUT triggering a reading
  const [previewHistoryIndex, setPreviewHistoryIndex] = useState<number | null>(null);
  const [isInvalidQuestion, setIsInvalidQuestion] = useState(false);
  const { deviceId } = useDevice();
  const { isPaymentModalOpen, setIsPaymentModalOpen } = useModal();
  // Check auth_session cookie after client mount
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { quota, setGlobalQuota } = useQuota();

  // Use global quota only - eliminates sync issues
  const userQuota = quota ?? 1;


  useEffect(() => {
    const checkAuth = () => {
      const authSession = Cookies.get("auth_session");
      const wasAuthenticated = isAuthenticated;
      const nowAuthenticated = !!authSession;
   
      setIsAuthenticated(nowAuthenticated);
    };
    checkAuth();
    const interval = setInterval(checkAuth, 500); // Check more frequently (500ms instead of 1000ms)
    return () => clearInterval(interval);
  }, [isAuthenticated]);
  const handleAsk = (q: string) => {
    setQuestion(q);
    setCurrentScreen("selection");
  };
  // console.log("userQuota", userQuota);
  const handleCardSelect = (card: TarotCard) => {
    //  quota represents remaining free uses (starts at 1).
    // If quota is zero or less, prompt for payment; otherwise proceed to reveal.
    if (userQuota <= 0) {
      setIsPaymentModalOpen(true);
      return;
    }

    setTemporaryCard(card);
    setShowRevealModal(true);
  };
  console.log("deviceID", deviceId);

  const handleContinueFromReveal = async () => {
    // Just add the card to history - don't decrement quota yet
    // Quota will only be decremented after we get valid_question response from SSE

    if (temporaryCard) {
      // Add to history
      setCardsHistory((prev) => [...prev, temporaryCard]);

      // Calculate new index based on current history length
      const newIndex = cardsHistory.length;

      // Update index first
      setCurrentHistoryIndex(newIndex);

      // Clear active card first, then set it - this forces useEffect to re-trigger
      setActiveReadingCard(null);
      setTimeout(() => {
        setActiveReadingCard(temporaryCard);
      }, 0);

      // Hide card deck, show selected card with navigation
      setShowCardDeck(false);
      setPreviewHistoryIndex(null);
    }

    setTemporaryCard(null);
    setShowRevealModal(false);
    setHasRevealed(true);
    setIsInvalidQuestion(false);
  };
  const handleReadingComplete = async (isValid: boolean, responseData?: any) => {
    // This is called after SSE completes and we know if the question was valid.
    // IMPORTANT: Check auth_session cookie directly for fresh state (fixes mobile timing issue)
    const currentAuthSession = Cookies.get("auth_session");
    const isCurrentlyAuthenticated = !!currentAuthSession;



    if (isValid && deviceId) {
      // Use fresh cookie check instead of potentially stale state
      if (isCurrentlyAuthenticated) {
        // For authenticated users, always fetch quota after valid reading
        try {
          const quotaResponse = await fetchUserQuota(setGlobalQuota);

        } catch (error) {
          console.error("[PAGE] Error fetching updated user quota:", error);
          // Set to 0 on error - safer default
          setGlobalQuota(0);
        }
        // Also update the isAuthenticated state if it's stale
        if (!isAuthenticated) {
          setIsAuthenticated(true);
        }
      } else if (isQuotaLoaded && userQuota > 0) {
        // For anonymous users, only decrement if quota is loaded and available
        await decrementQuota(deviceId);
        const session = await getUserSession(deviceId);
        if (session) {
          // Update only global quota
          setGlobalQuota(session.quota);
        }
      } else {
        console.log(
          "[PAGE] No quota action taken - isQuotaLoaded:",
          isQuotaLoaded,
          "userQuota:",
          userQuota
        );
      }
    } else if (!isValid) {
      // Mark that the question was invalid
      setIsInvalidQuestion(true);

      // Remove the card from history since it was an invalid question
      if (cardsHistory.length > 0) {
        setCardsHistory((prev) => prev.slice(0, -1));
        setCurrentHistoryIndex(Math.max(0, cardsHistory.length - 2));
        setActiveReadingCard(null);
        setShowCardDeck(true);
        setHasRevealed(false);
      }
    }
  };

  useEffect(() => {
    if (deviceId) {
      const initializeUserSession = async () => {
        if (isAuthenticated || Cookies.get("auth_session")) {
          try {
            const quotaResponse = await fetchUserQuota(setGlobalQuota);
          } catch (error) {
            console.error("Error fetching user quota:", error);
            // Default to 1 on error
            setGlobalQuota(1);
          }
          setIsQuotaLoaded(true);
          return;
        }

        // For anonymous users, use Firebase session management
        const existingSession = await getUserSession(deviceId);
        // console.log("existingSession", existingSession);
        if (!existingSession) {
          // Initialize new sessions with 1 free use
          await saveUserSession(deviceId, 1);
          setGlobalQuota(1);
        } else {
          setGlobalQuota(existingSession.quota);
        }
        setIsQuotaLoaded(true);
      };
      initializeUserSession();
    }
  }, [deviceId, isAuthenticated]);

  return (
    <div>
      {currentScreen === "hero" ? (
        <Hero onSubmit={handleAsk} />
      ) : (
        <CardSelectionScreen
          question={question}
          activeReadingCard={activeReadingCard}
          cardsHistory={cardsHistory}
          currentHistoryIndex={currentHistoryIndex}
          hasRevealed={hasRevealed}
          showCardDeck={showCardDeck}
          onCardSelect={handleCardSelect}
          setIsPaymentModalOpen={() => setIsPaymentModalOpen(true)}
          userQuota={userQuota}
          onHistoryIndexChange={(newIndex) => {
            setCurrentHistoryIndex(newIndex);
            // Don't change activeReadingCard - just navigate history
            // Clear any preview when user navigates history normally
            setPreviewHistoryIndex(null);
          }}
          onViewCard={(newIndex) => {
            // Show the chosen historical card on the left WITHOUT triggering a reading
            setCurrentHistoryIndex(newIndex);
            setPreviewHistoryIndex(newIndex);
            setShowCardDeck(false);
            setHasRevealed(true);
          }}
          previewIndex={previewHistoryIndex}
          onQuestionSubmit={() => {
            // When user asks a new follow-up question, show card deck again
            setShowCardDeck(true);
            setActiveReadingCard(null);
          }}
          onStartNewThread={() => {
            // Clear client-side history and reset view for a fresh thread
            setCardsHistory([]);
            setCurrentHistoryIndex(0);
            setActiveReadingCard(null);
            setHasRevealed(false);
            setShowCardDeck(true);
            setPreviewHistoryIndex(null);
          }}
          onReadingComplete={handleReadingComplete}
        />
      )}
      {isPaymentModalOpen && (
        <PaymentModal isVisible={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} />
      )}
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
