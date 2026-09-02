import { NextRequest, NextResponse } from "next/server";

type Direction = "south" | "north" | "east" | "west";

const TTC_URLS: Record<Direction, string | undefined> = {
  south: process.env.TTC_SOUTH_URL,
  north: process.env.TTC_NORTH_URL,
  east: process.env.TTC_EAST_URL,
  west: process.env.TTC_WEST_URL,
};

function isDirection(value: string | null): value is Direction {
  return (
    value === "south" ||
    value === "north" ||
    value === "east" ||
    value === "west"
  );
}

export async function GET(request: NextRequest) {
  const direction = request.nextUrl.searchParams.get("direction");

  if (!isDirection(direction)) {
    return NextResponse.json(
      {
        error:
          "Invalid or missing direction. Expected: south, north, east, or west.",
      },
      { status: 400 },
    );
  }

  const configuredUrl = TTC_URLS[direction];

  if (!configuredUrl) {
    console.error(`Missing TTC URL configuration for "${direction}"`);

    return NextResponse.json(
      { error: `TTC ${direction} URL is not configured` },
      { status: 500 },
    );
  }

  let url: URL;

  try {
    url = new URL(configuredUrl);
  } catch {
    console.error(`Invalid TTC URL configured for "${direction}"`);

    return NextResponse.json(
      { error: `Invalid TTC URL configured for ${direction}` },
      { status: 500 },
    );
  }

  // Forward any query parameters except our internal routing parameter.
  request.nextUrl.searchParams.forEach((value, key) => {
    if (key !== "direction") {
      url.searchParams.set(key, value);
    }
  });

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const body = await response.text();

    if (!response.ok) {
      console.error(`TTC API error [${direction}]: ${response.status}`, body);

      return new NextResponse(body || `TTC API returned ${response.status}`, {
        status: response.status,
        headers: {
          "Content-Type": response.headers.get("Content-Type") ?? "text/plain",
        },
      });
    }

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(`TTC request failed [${direction}]`, error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error connecting to TTC",
      },
      { status: 502 },
    );
  }
}
