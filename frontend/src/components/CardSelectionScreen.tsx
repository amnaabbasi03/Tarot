"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import images from "@/constants/images";
import Input from "./Input";
import dynamic from "next/dynamic";
import { fetchAllTarotCards } from "@/lib/tarotHandlers";
import { askTarotSSE } from "@/lib/sseHandlers";
import { fetchUserQuota } from "@/lib/userHandlers";
import { TarotCard } from "@/types";
import { useDevice } from "@/lib/DeviceContext";
import { useQuota } from "@/lib/QuotaContext";
import VerticalButton from "./VerticalButton";
import { Tooltip } from "react-tooltip";
import Cookies from "js-cookie";

const CardDeck = dynamic(() => import("./CardDeck"), { ssr: false });
import MobileDeckModal from "./MobileDeckModal";
import MobileRevealModal from "./MobileRevealModal";
import { Button } from "./ui/moving-border";

interface Message {
  type: "user" | "bot";
  content: string;
  isCardAnnouncement?: boolean;
  isStreaming?: boolean;
  isInstructionMessage?: boolean;
}

interface CardSelectionScreenProps {
  question?: string;
  activeReadingCard?: TarotCard | null;
  cardsHistory?: TarotCard[];
  currentHistoryIndex?: number;
  hasRevealed?: boolean;
  showCardDeck?: boolean;
  onCardSelect?: (card: TarotCard) => void;
  setIsPaymentModalOpen?: (value: boolean) => void;
  userQuota?: number;
  onHistoryIndexChange?: (index: number) => void;
  //Called when user clicks a history announcement to view that card on the left
  onViewCard?: (index: number) => void;
  // Index of a historical card to preview on the left side WITHOUT triggering a reading
  previewIndex?: number | null;
  onQuestionSubmit?: () => void;
  onStartNewThread?: () => void;
  onReadingComplete?: (isValid: boolean, data?: any) => void;
}

const CardSelectionScreen: React.FC<CardSelectionScreenProps> = ({
  question = "",
  activeReadingCard = null,
  cardsHistory = [],
  currentHistoryIndex = 0,
  hasRevealed = false,
  showCardDeck = true,
  onCardSelect,
  userQuota = 0,
  setIsPaymentModalOpen,
  onHistoryIndexChange,
  onViewCard,
  previewIndex = null,
  onQuestionSubmit,
  onStartNewThread,
  onReadingComplete,
}) => {
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [allCards, setAllCards] = useState<TarotCard[]>([]);
  const [isLoadingCards, setIsLoadingCards] = useState(true);
  const [showSkeleton, setShowSkeleton] = useState(true);
  // Add this new state to store follow-up questions separately
  const accumulatedJson = useRef("");
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [previousCard, setPreviousCard] = useState<TarotCard | null>(null);
  const [isFollowUpMode, setIsFollowUpMode] = useState(false);
  const [pendingFollowUpQuestion, setPendingFollowUpQuestion] = useState<string | null>(null);
  const followUpCardRef = useRef<TarotCard | null>(null);
  const [awaitingInitialQuestion, setAwaitingInitialQuestion] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      type: "user",
      content: question || "Should I accept the new job offer or not?",
    },
    {
      type: "bot",
      content: "Awesome! before we proceed, focus on your question and draw a card",
      isInstructionMessage: true,
    },
  ]);
  const [isStreaming, setIsStreaming] = useState(false);
  const { deviceId } = useDevice();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [cardDirection] = useState<"up" | "rev">("up");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortStreamRef = useRef<(() => void) | null>(null);
  // const inputRef = useRef<HTMLInputElement>(null);
  const cardAnnouncementRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  // Mobile deck bottom-sheet state
  const [showMobileDeck, setShowMobileDeck] = useState(false);
  // Mobile reveal modal state
  const [showMobileReveal, setShowMobileReveal] = useState(false);
  const [mobileRevealIndex, setMobileRevealIndex] = useState<number>(0);
  const { setGlobalQuota } = useQuota();
  // Check if screen is large (>=1024px)
  useEffect(() => {
    const checkScreen = () => setIsLargeScreen(window.innerWidth >= 1024);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);
  useEffect(() => {
    const checkAuth = () => {
      const authSession = Cookies.get("auth_session");
      const wasAuthenticated = isAuthenticated;
      const nowAuthenticated = !!authSession;

      setIsAuthenticated(nowAuthenticated);
    };
    checkAuth();
    const interval = setInterval(checkAuth, 500); // Check more frequently
    return () => clearInterval(interval);
  }, [isAuthenticated]);
  // Prevent body scroll when mobile deck is open
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (showMobileDeck) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return;
  }, [showMobileDeck]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => scrollToBottom(), [messages]);

  // Get auth token for authenticated users
  useEffect(() => {
    const getAuthToken = async () => {
      if (isAuthenticated) {
        const token = Cookies.get("auth_session");
        if (token) {
          setAuthToken(token);
        }
      }
    };
    getAuthToken();
  }, [isAuthenticated]);

  // console.log("cardHistory", cardsHistory);
  useEffect(() => {
    const loadCards = async () => {
      setIsLoadingCards(true);
      const cards = await fetchAllTarotCards();
      setAllCards(cards);
      setIsLoadingCards(false);
      setTimeout(() => setShowSkeleton(false), 300);
    };
    loadCards();
  }, []);

  const startTarotReading = useCallback(
    (card: TarotCard) => {
      setIsStreaming(true);
      setFollowUpQuestions([]); // clear old questions
      accumulatedJson.current = "";

      // Add empty streaming message and remove instruction messages
      setMessages((prev) => {
        const filtered = prev.filter((msg) => !msg.isInstructionMessage);
        return [...filtered, { type: "bot", content: "", isStreaming: true }];
      });

      const abortFn = askTarotSSE(
        {
          question: question || "Should I accept the new job offer or not?",
          usersCard: {
            name: card.name,
            meaning_up: card.upright.join(", "),
            meaning_rev: card.reversed.join(", "),
          },
          cardDirection,
          session_id: deviceId || "unknown_device",
        },
        {
          onChunk: (delta) => {
            accumulatedJson.current += delta;

            // Try to parse partial JSON — it works even if incomplete!
            let summary = "";
            let interpretation = "";

            try {
              // This trick works because JSON.parse can sometimes succeed on partial valid JSON
              const data = JSON.parse(accumulatedJson.current);
              summary = data.summary || "";
              interpretation = data.interpretation || "";
            } catch {
              // If not full JSON yet, try to extract what's already there using regex (super reliable)
              const summaryMatch = accumulatedJson.current.match(/"summary"\":"([^"]*)/);
              const interpMatch = accumulatedJson.current.match(/"interpretation":"([^"]*)/);

              if (summaryMatch) summary = summaryMatch[1].replace(/\\n/g, "\n");
              if (interpMatch) interpretation = interpMatch[1].replace(/\\n/g, "\n");
            }

            const liveText = [summary, interpretation].filter(Boolean).join("\n\n").trim();

            if (liveText) {
              setMessages((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last?.isStreaming) last.content = liveText;
                return copy;
              });
            }
          },
          onComplete: (fullText) => {
            setIsStreaming(false);
            let summary = "",
              interpretation = "",
              questions: string[] = [],
              isValidQuestion = true;

            try {
              const data = JSON.parse(fullText);
              // console.log("response data:", data);
              summary = data.summary?.trim() || "";
              interpretation = data.interpretation?.trim() || "";
              questions = (data.follow_up_questions || []).map((q: string) => q.trim());
              isValidQuestion = data.valid_question !== false; // Default to true if not specified
            } catch (e) {
              console.log("Final parse failed", e);
            }

            const finalText = [summary, interpretation].filter(Boolean).join("\n\n").trim();

            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              last.content = finalText;
              last.isStreaming = false;
              return copy;
            });

            if (questions.length > 0 && isValidQuestion) {
              setFollowUpQuestions(questions);
            }

            // FETCH QUOTA WHEN RESPONSE COMPLETES (authenticated users only)
            // Use fresh cookie check instead of potentially stale state
            const currentAuthSession = Cookies.get("auth_session");
            const isCurrentlyAuthenticated = !!currentAuthSession;

            if (isCurrentlyAuthenticated && isValidQuestion) {
              const fetchAndUpdateQuota = async () => {
                try {
                  const quotaResponse = await fetchUserQuota(setGlobalQuota);
                } catch (error) {
                  console.error("[CARD_SELECTION] Error fetching quota after response:", error);
                  setGlobalQuota(0);
                }
              };

              // Fetch quota immediately when response completes
              fetchAndUpdateQuota();
            } else {
              console.log(
                "[CARD_SELECTION] Skipping quota fetch - not authenticated or invalid question"
              );
            }

            // if (!isValidQuestion) {
            //   // Focus the input for user to try again
            //   setTimeout(() => {
            //     inputRef.current?.focus();
            //   }, 300);
            // }

            // Call the parent callback with validity status and full response data
            try {
              onReadingComplete?.(isValidQuestion, JSON.parse(fullText));
            } catch {
              onReadingComplete?.(isValidQuestion);
            }
          },
          onError: (error) => {
            console.error("❌ SSE Error occurred:", error);
            setIsStreaming(false);
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              last.content = "The cosmos is quiet right now. Please try again.";
              last.isStreaming = false;
              return copy;
            });
          },
        },
        {
          authToken: isAuthenticated ? authToken : null,
        }
      );

      abortStreamRef.current = abortFn;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [question, cardDirection, deviceId]
  );

  // Track if we've already processed this card to avoid duplicate API calls
  const processedCardRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeReadingCard) return;

    // Only trigger API if this is a NEW card (not navigation)
    if (processedCardRef.current === activeReadingCard.id) {
      return;
    }

    processedCardRef.current = activeReadingCard.id;

    // Check if this is a follow-up card selection
    // The followUpCardRef should match the activeReadingCard
    if (isFollowUpMode && pendingFollowUpQuestion) {
      // This is a follow-up card - call the follow-up API
      handleFollowUpCardSelect(activeReadingCard, pendingFollowUpQuestion);
      followUpCardRef.current = null;
      setShowMobileDeck(false);
    } else {
      // Initial card - show announcement and start reading
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: activeReadingCard.name,
          isCardAnnouncement: true,
        },
      ]);

      startTarotReading(activeReadingCard);
    }

    return () => abortStreamRef.current?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeReadingCard, startTarotReading]);

  const handleFollowUpQuestion = (userQuestion: string) => {
    if (isStreaming) return;

    // Store the question and set up for card selection
    setPendingFollowUpQuestion(userQuestion);
    setPreviousCard(cardsHistory[currentHistoryIndex] || null);
    setIsFollowUpMode(true);
    // Reset processed card ref to allow the same card to be selected again
    processedCardRef.current = null;
    setMessages((prev) => [
      ...prev,
      { type: "user", content: userQuestion },
      {
        type: "bot",
        content:
          "Well, you want to be further assured about your decision, sure, please choose another card to see what the Universe has to tell you!",
        isInstructionMessage: true,
      },
    ]);
    setUserInput("");
    setFollowUpQuestions([]);

    // Notify parent to show card deck again
    onQuestionSubmit?.();
  };

  const handleFollowUpCardSelect = useCallback(
    (card: TarotCard, userQuestion: string) => {
      setIsStreaming(true);
      accumulatedJson.current = "";

      setMessages((prev) => {
        const filtered = prev.filter((msg) => !msg.isInstructionMessage);
        return [
          ...filtered,
          { type: "bot", content: card.name, isCardAnnouncement: true },
          { type: "bot", content: "", isStreaming: true },
        ];
      });

      const abortFn = askTarotSSE(
        {
          question: userQuestion,
          usersCard: {
            name: card.name,
            meaning_up: card.upright.join(", "),
            meaning_rev: card.reversed.join(", "),
          },
          cardDirection,
          session_id: deviceId || "unknown_device",
        },
        {
          onChunk: (delta) => {
            accumulatedJson.current += delta;

            let summary = "";
            let interpretation = "";

            try {
              const data = JSON.parse(accumulatedJson.current);
              summary = data.summary || "";
              interpretation = data.interpretation || "";
            } catch {
              const summaryMatch = accumulatedJson.current.match(/"summary":"([^"]*)/);
              const interpMatch = accumulatedJson.current.match(/"interpretation":"([^"]*)/);

              if (summaryMatch) summary = summaryMatch[1].replace(/\\n/g, "\n");
              if (interpMatch) interpretation = interpMatch[1].replace(/\\n/g, "\n");
            }

            const liveText = [summary, interpretation].filter(Boolean).join("\n\n").trim();

            if (liveText) {
              setMessages((prev) => {
                const copy = [...prev];
                const last = copy[copy.length - 1];
                if (last?.isStreaming) last.content = liveText;
                return copy;
              });
            }
          },
          onComplete: (fullText) => {
            setIsStreaming(false);
            let summary = "",
              interpretation = "",
              questions: string[] = [];

            try {
              const data = JSON.parse(fullText);
              // console.log(data);
              summary = data.summary?.trim() || "";
              interpretation = data.interpretation?.trim() || "";
              questions = (data.follow_up_questions || []).map((q: string) => q.trim());
            } catch {}

            const finalText = [summary, interpretation].filter(Boolean).join("\n\n").trim();

            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              last.content = finalText;
              last.isStreaming = false;
              return copy;
            });

            if (questions.length > 0) {
              setFollowUpQuestions(questions);
            }

            // FETCH QUOTA WHEN RESPONSE COMPLETES (authenticated users only)
            if (isAuthenticated) {
              const fetchAndUpdateQuota = async () => {
                try {
                  const quotaResponse = await fetchUserQuota(setGlobalQuota);
                } catch (error) {
                  console.error("Error fetching quota after follow-up response:", error);
                  setGlobalQuota(0);
                }
              };

              // Fetch quota immediately when response completes
              fetchAndUpdateQuota();
            }

            // Reset follow-up mode
            setIsFollowUpMode(false);
            setPendingFollowUpQuestion(null);
          },
          onError: () => {
            setIsStreaming(false);
            setMessages((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              last.content = "The cosmos is quiet right now. Please try again.";
              last.isStreaming = false;
              return copy;
            });
            setIsFollowUpMode(false);
            setPendingFollowUpQuestion(null);
          },
        },
        {
          authToken: isAuthenticated ? authToken : null,
        }
      );

      abortStreamRef.current = abortFn;
    },
    [cardDirection, deviceId, isAuthenticated, authToken]
  );

  return (
    <div
      className="relative z-10 flex flex-col lg:flex-row items-start w-full lg:min-h-screen lg:gap-8 lg:p-0 h-[100dvh] lg:h-auto"
      suppressHydrationWarning
    >
      {/* Left Side: Cards */}
      {/* Left column is hidden on small screens (mobile shows only chat) */}
      <div
        className={`hidden lg:flex lg:flex-1 lg:flex-col justify-center lg:min-h-screen ${
          !showCardDeck && cardsHistory.length > 0 ? "py-2 px-4 flex-shrink-0" : "min-h-[55vh] p-4"
        }`}
      >
        {!showCardDeck && cardsHistory.length > 0 ? (
          <div>
            <div className="flex flex-row items-center lg:items-center space-x-3 justify-start lg:justify-center py-2 mt-[80px] lg:mt-0 gap-6">
              <div className="relative w-16 lg:w-56 h-auto flex-shrink-0">
                {/* Show previewed card if previewIndex is provided else use currentHistoryIndex */}
                {(() => {
                  const viewedCard =
                    typeof previewIndex === "number"
                      ? cardsHistory[previewIndex]
                      : cardsHistory[currentHistoryIndex];
                  return (
                    <Image
                      src={viewedCard?.image}
                      alt={viewedCard?.name}
                      width={200}
                      height={300}
                      className="w-full h-auto rounded-lg shadow-2xl"
                    />
                  );
                })()}
              </div>
              <div className="flex items-start lg:items-center gap-12">
                <h2 className="text-[18px] text-[#D2C8E0] font-light tracking-wide text-left min-w-[200px]">
                  <span className="block text-left">Your chosen card</span>
                  <span className="text-[#CA9E4A] font-pirata text-[24px] lg:text-[32px] mt-2 block min-w-[150px]">
                    {
                      (typeof previewIndex === "number"
                        ? cardsHistory[previewIndex]
                        : cardsHistory[currentHistoryIndex]
                      )?.name
                    }
                  </span>
                  <span
                    className="block text-[#7F6B44] font-medium text-sm text-left cursor-pointer leading-[30px] mt-2"
                    onClick={() => {
                      const cardName = (
                        typeof previewIndex === "number"
                          ? cardsHistory[previewIndex]
                          : cardsHistory[currentHistoryIndex]
                      )?.name;
                      const ref = cardAnnouncementRefs.current.get(cardName);
                      if (ref) {
                        ref.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                    }}
                  >
                    View response
                  </span>
                </h2>

                {/* Always show VerticalButton when viewing selected cards */}
                <VerticalButton
                  topLabel={`of ${cardsHistory.length}`}
                  bottomLabel={String(currentHistoryIndex + 1)}
                  onPrev={() => {
                    const newIndex = Math.max(currentHistoryIndex - 1, 0);
                    onHistoryIndexChange?.(newIndex);

                    // const ref = cardAnnouncementRefs.current.get(cardsHistory[newIndex].name);
                    // ref?.scrollIntoView({ behavior: "smooth", block: "center" });
                  }}
                  onNext={() => {
                    const newIndex = Math.min(currentHistoryIndex + 1, cardsHistory.length - 1);
                    onHistoryIndexChange?.(newIndex);
                    // Scroll to that card's announcement in chat
                    // const cardName = cardsHistory[newIndex].name;
                    // const ref = cardAnnouncementRefs.current.get(cardName);
                    // if (ref) {
                    //   ref.scrollIntoView({ behavior: "smooth", block: "center" });
                    // }
                  }}
                  topArrowActive={currentHistoryIndex > 0}
                  bottomArrowActive={currentHistoryIndex < cardsHistory.length - 1}
                />
              </div>
            </div>
            <p
              role="button"
              tabIndex={0}
              data-tooltip-id="new-thread-tooltip"
              data-tooltip-content="Starting a new thread begins a fresh conversation without access to earlier context."
              onClick={() => {
                setIsStreaming(false);
                setIsFollowUpMode(false);
                abortStreamRef.current?.();
                // Ask parent to clear history and show deck
                onStartNewThread?.();

                // Reset local UI state for a fresh thread
                setPreviousCard(null);
                setFollowUpQuestions([]);
                setIsFollowUpMode(false);
                setPendingFollowUpQuestion(null);
                processedCardRef.current = null;

                // Mark that we are awaiting the user's initial question
                setAwaitingInitialQuestion(true);

                // Reset messages to prompt for a new question
                setMessages([
                  {
                    type: "bot",
                    content: "Please enter your question, then draw a card.",
                  },
                ]);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  (e.target as HTMLElement).click();
                }
              }}
              className=" mt-4 lg:mt-16 mx-auto w-[167px] h-[30px] flex items-center justify-center text-sm font-semibold text-[#7F6B44] cursor-pointer rounded-[40px] px-[18px] py-[10px] transition-all duration-300 ease-out hover:bg-[#17120A]hover:text-[#CA9E4A] hover:shadow-[0_0_16px_#CA9E4A99]"
            >
              Start a New Thread
            </p>
            <Tooltip
              id="new-thread-tooltip"
              place="bottom"
              className="!opacity-100"
              style={{
                backgroundColor: "#2E2513",
                color: "#F4F1EF",
                borderRadius: "8px",
                padding: "6px 12px",
                fontFamily: "Quicksand",
                fontSize: "12px",
                lineHeight: "18px",
                maxWidth: "90vw",
                whiteSpace: "normal",
              }}
            />
          </div>
        ) : (
          <div className=" ">
            {previousCard && (
              <div className="w-full h-8 bg-[#141414] rounded px-4 py-1 mb-4 flex items-center gap-2">
                <span
                  className="text-[#CA9E4A] text-xs font-semibold"
                  style={{ fontFamily: "var(--font-josefin)" }}
                >
                  Previous: {previousCard.name}
                </span>
              </div>
            )}
            <p className="font-light text-[14px] leading-[1] tracking-normal text-center text-[#E5E3DC] text-shadow-custom mb-4">
              Choose a card to proceed
            </p>
            <h2
              className="text-lg md:text-[28px] font-light tracking-normal leading-[1.15] mb-0 lg:mb-4 text-center px-4 mt-[60px] lg:mt-0"
              style={{ color: "#7F6B44", whiteSpace: "pre-line" }}
            >
              {isLoadingCards
                ? "Loading cards..."
                : cardsHistory.length > 0
                ? "Choose another Card"
                : "Take a deep breath . . .\nFocus on your question or situation."}
            </h2>
            <div className="mb-0 lg:mb-4 flex items-center justify-center">
              <svg
                width="24"
                height="40"
                viewBox="0 0 24 40"
                fill="none"
                className="animate-bounce block leading-none"
              >
                <path d="M12 4L12 32" stroke="#D2C8E0" strokeWidth="2" strokeLinecap="round" />
                <path
                  d="M12 32L4 24M12 32L20 24"
                  stroke="#D2C8E0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {/* Card Deck */}
            <div className="flex items-center justify-center overflow-x-hidden px-4 h-auto lg:h-[450px] -mt-10 lg:-mt-10">
              <div className="relative w-full min-h-[320px] lg:h-[400px]">
                {/* Skeleton Loader with fade-out */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    showSkeleton ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center w-full gap-3">
                    <div className="flex items-center justify-center w-full h-[220px] lg:h-[280px]">
                      <div
                        className="w-[130px] bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] animate-pulse"
                        style={{
                          height:
                            typeof window !== "undefined" && window.innerWidth < 768 ? "160px" : "205px",
                        }}
                      />
                    </div>
                    {/* Skeleton Scroll Controls */}
                    <div className="flex items-center justify-center gap-2 md:gap-4">
                      <div className="w-8 h-8 bg-[#1a1a1a] rounded-full animate-pulse"></div>
                      <div className="w-24 h-4 bg-[#1a1a1a] rounded animate-pulse"></div>
                      <div className="w-8 h-8 bg-[#1a1a1a] rounded-full animate-pulse"></div>
                    </div>
                    {/* Skeleton Shuffle Button */}
                    <div className="w-32 h-8 md:w-60 md:h-16 bg-[#1a1a1a] rounded-[1.75rem] border border-[#2a2a2a] animate-pulse" />
                  </div>
                </div>

                {/* Actual Card Deck with fade-in */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                    !isLoadingCards ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <div
                    className={`relative w-full flex items-center justify-center ${
                      awaitingInitialQuestion
                        ? "pointer-events-none blur-sm opacity-70 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    <CardDeck
                      onCardSelect={() => {
                        if (!allCards.length || !onCardSelect) return;

                        // Block if streaming
                        if (isStreaming) return;

                        // If we're awaiting the initial question, do nothing (deck is visually disabled)
                        if (awaitingInitialQuestion) return;

                        // Quota check: if there are no remaining free uses, open payment modal
                        if (userQuota <= 0) {
                          setIsPaymentModalOpen?.(true);
                          return;
                        }

                        // Pick random card
                        const randomCard = allCards[Math.floor(Math.random() * allCards.length)];

                        onCardSelect(randomCard);

                        // Clear follow-up mode after selection
                        if (isFollowUpMode) {
                          setIsFollowUpMode(false);
                          setPendingFollowUpQuestion(null);
                        }
                      }}
                      cardCount={78}
                      disableMovingBorder={isStreaming}
                      enableSound={isLargeScreen}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Side: Chat */}
      <div
        className={`w-full lg:flex-1 lg:flex-shrink-0 bg-[#0A0A0A] bg-opacity-90 lg:rounded-lg p-4 lg:p-6 flex flex-col lg:max-h-screen max-h-[100dvh] ${"flex-1 lg:min-h-[100vh]"}`}
      >
        <div className="text-center mb-3 flex-shrink-0">
          <h3
            className="text-[#E5E3DC] text-lg md:text-[28px] font-light leading-[1] pt-12 md:pt-6"
            style={{
              textShadow: `0px 4px 24px #00000040,0px 0px 12px #E5C68BCC`,
            }}
          >
            Ask the Universe a Question
          </h3>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto pb-4 pr-2 min-h-0 flex flex-col scrollbar-gutter-stable">
          {/* Spacer to push messages to bottom */}
          <div className="flex-1 min-h-0" />

          {messages.map((message, index) => {
            const isLastMessage = index === messages.length - 1;
            const shouldShowLoader = isLastMessage && message.isStreaming && message.type === "bot";

            return (
              <div
                key={index}
                className={`flex items-start space-x-2 ${message.type === "user" ? "justify-end" : ""}`}
              >
                {message.type === "bot" && !message.isCardAnnouncement && (
                  <Image
                    src={images.favicon}
                    alt="Bot"
                    width={32}
                    height={32}
                    className="rounded-full flex-shrink-0 mt-2"
                  />
                )}
                {message.isCardAnnouncement ? (
                  <div
                    ref={(el) => {
                      if (el && message.content) {
                        cardAnnouncementRefs.current.set(message.content, el);
                      }
                    }}
                    className={`w-full bg-[#141414] h-8 flex items-center justify-center text-sm font-light ${
                      isFollowUpMode
                        ? "cursor-not-allowed opacity-60"
                        : "cursor-pointer hover:bg-[#1a1a1a] transition-colors"
                    }`}
                    style={{
                      color: "#D2C8E0",
                    }}
                    role="button"
                    tabIndex={isFollowUpMode ? -1 : 0}
                    aria-disabled={isFollowUpMode}
                    title={
                      isFollowUpMode
                        ? "Choose a card from the deck to answer the follow-up question first"
                        : undefined
                    }
                    onClick={() => {
                      if (isFollowUpMode) return; // disabled while picking follow-up card
                      const idx = cardsHistory.findIndex((c) => c.name === message.content);
                      if (idx === -1) return;

                      // On mobile, open the mobile reveal modal instead of trying to show left panel (which is hidden)
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setMobileRevealIndex(idx);
                        setShowMobileReveal(true);
                        return;
                      }

                      onHistoryIndexChange?.(idx);
                      // Also ask parent to show that card in the left panel
                      onViewCard?.(idx);
                    }}
                    onKeyDown={(e) => {
                      if (isFollowUpMode) return;
                      if (e.key === "Enter" || e.key === " ") {
                        const idx = cardsHistory.findIndex((c) => c.name === message.content);
                        if (idx !== -1) {
                          onHistoryIndexChange?.(idx);
                          onViewCard?.(idx);
                        }
                      }
                    }}
                  >
                    You chose the card
                    <span className="text-secondaryMain ml-1">{message.content}</span>
                  </div>
                ) : (
                  <div
                    className={`px-2 py-[6px] rounded-lg max-w-[70%] text-[#E5E3DC] lg:max-w-lg text-sm lg:text-lg font-light
                      ${message.type === "user" ? "bg-[#2F5927]" : "bg-transparent"}
                     `}
                  >
                    {message.content
                      ? message.content.split("\n").map((line, i) => {
                          // Make follow-up questions clickable
                          if (line.startsWith("") && activeReadingCard) {
                            const q = line.slice(2).trim();
                            return (
                              <div
                                key={i}
                                className="break-words"
                                // onClick={() => handleFollowUpQuestion(q)}
                                // disabled={isStreaming}
                                // className="block w-full text-left mt-2 px-4 py-2 bg-[#1a1a1a] rounded-lg border border-[#333] hover:bg-[#222] text-sm"
                              >
                                {line}
                              </div>
                            );
                          }
                          return (
                            <div className="break-words" key={i}>
                              {line || <br />}
                            </div>
                          );
                        })
                      : null}
                    {shouldShowLoader && (
                      <div className="flex items-center space-x-1 py-1">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="animate-spin"
                        >
                          <path
                            d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z"
                            fill="#E5C68B"
                            opacity="0.3"
                          />
                          <path
                            d="M12 2L15 8L22 9"
                            stroke="#E5C68B"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span
                          className="text-sm animate-pulse"
                          style={{
                            color: "#E5C68B",
                            fontFamily: "var(--font-josefin)",
                          }}
                        >
                          Connecting to the universe...
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {message.type === "user" && (
                  <div className="w-6 h-6 md:w-9 md:h-9 rounded-full bg-[#2F5927] flex items-center justify-center text-primary font-bold text-xs lg:text-sm flex-shrink-0 mt-[1px]">
                    U
                  </div>
                )}
              </div>
            );
          })}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>
        {/* Follow-up Questions as Green Clickable Bubbles */}
        {followUpQuestions?.length > 0 && (
          <>
            <p className="text-sm md:text-base text-[#D2C8E0] ml-5 mb-2"> Follow up?</p>
            <div className="mx-4 mb-3 space-y-2 flex-shrink-0">
              {followUpQuestions?.map((q, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if (isStreaming) return;
                    setUserInput(q);
                    // Minimal change: focus underlying input by ID, place caret at end
                    const el = document.getElementById("tarot-input") as
                      | HTMLTextAreaElement
                      | HTMLInputElement
                      | null;
                    if (el) {
                      el.focus();
                      try {
                        const len = q.length;
                        if (typeof (el as HTMLTextAreaElement).setSelectionRange === "function") {
                          (el as HTMLTextAreaElement).setSelectionRange(len, len);
                        }
                      } catch {}
                    }
                  }}
                  className="p-3 py-1 mr-2 rounded-[30px] bg-[#141414] text-[#E5E3DC] text-sm lg:text-base font-light cursor-pointer hover:opacity-90 transition-all inline-block max-w-fit"
                >
                  {q}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Mobile-only Draw button (shows below messages on small screens). Hidden on desktop */}
        <div className="mt-2 mb-3 px-4 lg:hidden">
          <div className="w-full flex items-center justify-center">
            <Button
              onClick={() => {
                if (isStreaming || awaitingInitialQuestion) return;
                // if (userQuota >= 10) {
                //   setIsPaymentModalOpen?.(true);
                //   return;
                // }
                setShowMobileDeck(true);
              }}
              disabled={!showCardDeck}
              borderRadius="40px"
              duration={3000}
              disableAnimation={!showCardDeck}
              containerClassName="h-[44px] w-[160px] rounded-[40px] ]"
              className={`bg-[#090909] text-[#CA9E4A] text-base px-[18px] py-2  transition-all ${
                !showCardDeck ? "opacity-50 cursor-not-allowed" : "hover:scale-100"
              }`}
              borderClassName="h-8 w-12 sm:w-auto md:h-16 md:w-60"
            >
              Draw a Card
            </Button>
          </div>
        </div>

        {/* Mobile Deck Bottom Sheet (mobile only) */}
        <MobileDeckModal
          show={showMobileDeck}
          onClose={() => setShowMobileDeck(false)}
          allCards={allCards}
          cardsHistory={cardsHistory}
          isLoadingCards={isLoadingCards}
          onCardSelect={(card) => {
            if (isStreaming) return;
            if (awaitingInitialQuestion) return;

            // Store card if in follow-up mode - will be processed after modal confirm
            if (isFollowUpMode && pendingFollowUpQuestion) {
              followUpCardRef.current = card;
            }

            // Always call parent's onCardSelect to show reveal modal
            onCardSelect?.(card);
          }}
          disabled={isStreaming}
          userQuota={userQuota}
          setIsPaymentModalOpen={setIsPaymentModalOpen}
          isFollowUpMode={isFollowUpMode}
        />

        {/* Mobile Reveal Modal (opens when clicking a history announcement on mobile) */}
        <MobileRevealModal
          show={showMobileReveal}
          onClose={() => setShowMobileReveal(false)}
          cardsHistory={cardsHistory}
          index={mobileRevealIndex}
          onPrev={(newIndex) => setMobileRevealIndex(newIndex)}
          onNext={(newIndex) => setMobileRevealIndex(newIndex)}
          onGoToResponse={(idx) => {
            // Navigate to that history entry in chat and close modal
            onHistoryIndexChange?.(idx);
            onViewCard?.(idx);
            setShowMobileReveal(false);
            // Scroll to that card's announcement in chat if available
            setTimeout(() => {
              const cardName = cardsHistory[idx]?.name;
              const ref = cardAnnouncementRefs.current.get(cardName);
              if (ref) ref.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 100);
          }}
        />

        <div className="mt-auto flex-shrink-0 w-full pt-3">
          <Input
            // ref={inputRef}
            placeholder="Ex. How can I align my career with my true calling?"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onSubmit={() => {
              const trimmed = userInput.trim();
              if (!trimmed || isStreaming || isFollowUpMode) return;

              if (cardsHistory.length === 0) {
                // Initial question for new thread
                setMessages((prev) => [
                  ...prev,
                  { type: "user", content: trimmed },
                  {
                    type: "bot",
                    content: "Awesome! before we proceed, focus on your question and draw a card",
                  },
                ]);
                setUserInput("");
                setFollowUpQuestions([]);
                // User has now provided the initial question — allow drawing
                setAwaitingInitialQuestion(false);
              } else {
                // Follow-up question
                handleFollowUpQuestion(trimmed);
              }
            }}
            buttonText="Ask"
            maxWidth=""
            disabled={isStreaming || isFollowUpMode || cardsHistory.length === 0}
            disableMovingBorder={isStreaming || isFollowUpMode || cardsHistory.length === 0}
          />
        </div>
      </div>
    </div>
  );
};

export default CardSelectionScreen;
