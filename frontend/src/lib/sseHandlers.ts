export interface SSEChunkData {
  delta: string;
}

export interface SSEAskRequest {
  question: string;
  usersCard: {
    name: string;
    meaning_up: string;
    meaning_rev: string;
  };
  cardDirection: "up" | "rev";
  session_id: string;
}

export interface SSECallbacks {
  onChunk?: (delta: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (error: Error) => void;
  onConnected?: () => void;
}

export interface SSEOptions {
  authToken?: string | null;
}

// export function askTarotSSE(
//   request: SSEAskRequest,
//   callbacks: SSECallbacks = {}
// ): () => void {
//   const { onChunk, onComplete, onError, onConnected } = callbacks;

//   const params = new URLSearchParams({
//     question: request.question,
//     cardDirection: request.cardDirection,
//     session_id: request.session_id,
//     usersCard: JSON.stringify(request.usersCard),
//   });

//   // This hits YOUR Next.js proxy, not the real backend directly
//   const url = `/api/tarot/ask-sse?${params.toString()}`;

//   let fullText = "";
//   const es = new EventSource(url);

//   es.onopen = () => {
//     console.log("SSE connected via proxy");
//     onConnected?.();
//   };

//   es.addEventListener("chunk", (e: MessageEvent) => {
//     try {
//       const data = JSON.parse(e.data);
//       console.log("datatatata",data)
//       if (data.delta) {
//         fullText += data.delta;
//         onChunk?.(data.delta);
//       }
//     } catch (err) {
//       console.warn("Invalid chunk:", e.data);
//     }
//   });

//   es.addEventListener("done", () => {
//     onComplete?.(fullText);
//     es.close();
//   });

//   es.onmessage = (event) => {
//   if (event.data === '[DONE]' || event.data === 'done') {
//     onComplete?.(fullText);
//     es.close();
//     return;
//   }

//   try {
//     const data = JSON.parse(event.data);
//     console.log("datatattataa",data)
//     if (data.delta) {
//       fullText += data.delta;
//       onChunk?.(data.delta);
//     }
//   } catch (e) {
//     console.warn('Non-JSON SSE message:', event.data);
//   }
// };

//   es.onerror = () => {
//     console.error("SSE error");
//     onError?.(new Error("Connection failed"));
//     // es.close();
//   };

//   return () => {
//     es.close();
//     console.log("SSE manually closed");
//   };
// }
export function askTarotSSE(
  request: SSEAskRequest,
  callbacks: SSECallbacks = {},
  options: SSEOptions = {}
): () => void {
  const { onChunk, onComplete, onError, onConnected } = callbacks;
  const { authToken } = options;

  const params = new URLSearchParams({
    question: request.question,
    cardDirection: request.cardDirection,
    session_id: request.session_id,
    usersCard: JSON.stringify(request.usersCard),
  });

  // Include auth token in URL for authenticated users (EventSource doesn't support custom headers)
  if (authToken) {
    params.set("auth_token", authToken);
  }

  const url = `/api/tarot/ask-sse?${params.toString()}`;
  let fullText = "";

  const es = new EventSource(url);

  es.onopen = () => {
    onConnected?.();
  };

  es.onerror = (event) => {
    // Only treat as real error if connection is truly dead
    if (es.readyState === EventSource.CLOSED) {
      onError?.(new Error("Connection lost"));
      onComplete?.(fullText);
    }
  };

  // Listen to raw messages (most reliable)
  es.onmessage = (event: MessageEvent) => {
    const data = event.data;

    if (!data || data === "[DONE]" || data.trim() === "done") {
      onComplete?.(fullText);
      es.close();
      return;
    }

    try {
      const parsed = JSON.parse(data);

      // Handle your custom status message
      if (parsed.status === "started") {
        // console.log("Tarot reading started");
        return;
      }

      if (parsed.delta) {
        fullText += parsed.delta;
        onChunk?.(parsed.delta);
      }
    } catch (e) {
      // Sometimes backend sends plain text or malformed JSON at the end
      console.warn("Could not parse SSE data:", data);
    }
  };

  // Optional: listen for named events (if you ever send event: chunk or event: done)
  es.addEventListener("chunk", (e: MessageEvent) => {
    try {
      const parsed = JSON.parse(e.data);
      if (parsed.delta) {
        fullText += parsed.delta;
        onChunk?.(parsed.delta);
      }
    } catch {}
  });

  es.addEventListener("done", () => {
    onComplete?.(fullText);
    es.close();
  });

  return () => {
    if (es.readyState !== EventSource.CLOSED) {
      es.close();
    }
    console.log("SSE aborted by user");
  };
}
