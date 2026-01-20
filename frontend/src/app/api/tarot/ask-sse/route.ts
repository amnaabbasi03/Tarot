import { NextRequest } from "next/server";

// Shared logic for handling the proxy request
async function handleProxyRequest(body: any, request: NextRequest) {
  const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://34.56.230.207:3000/";

  // Check for auth token - first from query params (for EventSource), then from cookies
  const searchParams = request.nextUrl?.searchParams;
  let token: string | null = searchParams?.get("auth_token") || null;

  if (!token) {
    // Fallback to cookies for backward compatibility
    const cookieStore = request.cookies;
    token = cookieStore.get("auth_session")?.value || null;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  };

  // Use different endpoints based on authentication status
  let endpoint = `${apiUrl}api/tarot-ask/stream`; // Default for unauthenticated users

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
    endpoint = `${apiUrl}api/tarot-ai/stream`; // Use authenticated endpoint
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok || !response.body) {
    return new Response(JSON.stringify({ error: "API error" }), {
      status: 500,
    });
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  return new Response(
    new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const parts = buffer.split("\n\n");
            buffer = parts.pop() || "";

            for (const part of parts) {
              if (part.trim()) {
                controller.enqueue(encoder.encode(part + "\n\n"));
              }
            }
          }

          // ←←← THIS IS THE IMPORTANT PART ←←←
          if (buffer.trim()) {
            controller.enqueue(encoder.encode(buffer + "\n\n"));
          }

          // Tell the browser: "stream is really finished"
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          // or even cleaner:
          // controller.enqueue(encoder.encode('event: done\ndata: {"status":"complete"}\n\n'));

          controller.close();
        } catch (err) {
          console.error("Stream processing error:", err);
          controller.error(err);
        }
      },

      cancel() {
        reader.releaseLock();
      },
    }),
    {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no", // important for Vercel/Netlify
      },
    }
  );
}

function handleError(error: any) {
  return new Response(
    JSON.stringify({
      error: "Internal server error",
      details: error instanceof Error ? error.message : "Unknown error",
    }),
    {
      status: 500,
      headers: { "Content-Type": "application/json" },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    // Parse the incoming request body
    const body = await request.json();
    return handleProxyRequest(body, request);
  } catch (error) {
    console.error("Proxy POST error:", error);
    return handleError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    // Parse query parameters for EventSource
    const searchParams = request.nextUrl.searchParams;

    // Reconstruct the body from query params
    const question = searchParams.get("question") || "";
    const cardDirection = searchParams.get("cardDirection") || "up";
    const sessionId = searchParams.get("session_id") || "";

    let usersCard = { name: "", meaning_up: "", meaning_rev: "" };
    try {
      const cardData = searchParams.get("usersCard");
      if (cardData) {
        usersCard = JSON.parse(cardData);
      }
    } catch (e) {
      console.error("Failed to parse usersCard param", e);
    }

    const body = {
      question,
      usersCard,
      cardDirection,
      session_id: sessionId,
    };

    return handleProxyRequest(body, request);
  } catch (error) {
    console.error("Proxy GET error:", error);
    return handleError(error);
  }
}
