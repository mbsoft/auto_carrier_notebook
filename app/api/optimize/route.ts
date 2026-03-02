import { NextRequest, NextResponse } from "next/server";

const NEXTBILLION_API_URL = "https://api.nextbillion.io/optimization/v2";

export async function POST(request: NextRequest) {
  const apiKey = process.env.NEXTBILLION_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    console.log("[optimize] Request body:", JSON.stringify(body, null, 2));

    const response = await fetch(`${NEXTBILLION_API_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    console.log("[optimize] Response status:", response.status);
    console.log("[optimize] Response body:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error("[optimize] Upstream error:", response.status, data);
      return NextResponse.json(
        { error: data.message || "Optimization request failed" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Optimization POST error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
