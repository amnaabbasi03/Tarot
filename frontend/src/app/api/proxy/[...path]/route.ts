export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://34.56.230.207:3000";

export async function OPTIONS(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return proxy(req, resolvedParams.path);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return proxy(req, resolvedParams.path);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return proxy(req, resolvedParams.path);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const resolvedParams = await params;
  return proxy(req, resolvedParams.path);
}

async function proxy(req: NextRequest, path: string[]) {
  // Build the full path without stripping anything
  const pathString = path.join("/");
  const url = `${BACKEND_URL}${BACKEND_URL.endsWith("/") ? "" : "/"}${pathString}${req.nextUrl.search}`;

  console.log("🔵 Proxy Debug:", {
    originalPath: path,
    pathString,
    url,
    method: req.method,
    BACKEND_URL,
    ENV_VALUE: process.env.NEXT_PUBLIC_API_BASE_URL,
  });

  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    // Skip hop-by-hop headers
    if (!["connection", "keep-alive", "transfer-encoding", "upgrade"].includes(key.toLowerCase())) {
      headers[key] = value;
    }
  });
  headers["host"] = ""; // prevent host mismatch
  headers["ngrok-skip-browser-warning"] = "true"; // skip ngrok browser warning if present

  // Attach Bearer token if not already present in headers
  if (!headers["authorization"]) {
    const token = req.cookies.get("auth_session")?.value;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  try {
    const response = await fetch(url, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.text(),
    });

    // console.log("🟢 Backend response status:", response.status);
    const data = await response.text();

    // console.log("📨 Backend Response Details:", {
    //   status: response.status,
    //   statusText: response.statusText,
    //   contentType: response.headers.get("content-type"),
    //   dataLength: data.length,
    //   data: data.substring(0, 500), // First 500 chars
    // });

    // // Log full data if it's JSON error
    // if (response.status >= 400) {
    //   console.log("⚠️ Backend Error Response (Full):", data);
    // }

    return new NextResponse(data, {
      status: response.status,
      headers: {
        ...Object.fromEntries(response.headers),
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("🔴 Proxy fetch error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request", details: String(error) },
      { status: 502 }
    );
  }
}
