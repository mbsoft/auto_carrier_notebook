import { NextRequest, NextResponse } from "next/server";

const NEXTBILLION_GEOCODE_URL = "https://api.nextbillion.io/geocode";

export async function GET(request: NextRequest) {
  const apiKey = process.env.NEXTBILLION_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "API key not configured" },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");
    const at = searchParams.get("at") || "32.77886,-96.80654";

    if (!q) {
      return NextResponse.json(
        { error: "Query parameter 'q' is required" },
        { status: 400 }
      );
    }

    const url = new URL(NEXTBILLION_GEOCODE_URL);
    url.searchParams.set("key", apiKey);
    url.searchParams.set("q", q);
    url.searchParams.set("at", at);
    url.searchParams.set("in", "countryCode:USA");
    url.searchParams.set("limit", "1");

    const response = await fetch(url.toString());
    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error("Geocode error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
