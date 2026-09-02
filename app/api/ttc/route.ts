import { NextRequest } from "next/server";

type Direction = "south" | "north" | "east" | "west";

type RouteContext = {
  params: Promise<{
    direction: string;
  }>;
};

const TTC_URLS: Record<Direction, string | undefined> = {
  south: process.env.TTC_SOUTH_URL,
  north: process.env.TTC_NORTH_URL,
  east: process.env.TTC_EAST_URL,
  west: process.env.TTC_WEST_URL,
};

export async function GET(
  request: NextRequest,
  context: RouteContext,
): Promise<Response> {
  try {
    const { direction } = await context.params;

    if (!isDirection(direction)) {
      return Response.json(
        {
          error: `Invalid TTC direction: ${direction}`,
        },
        { status: 400 },
      );
    }

    const ttcUrl = TTC_URLS[direction];

    if (!ttcUrl) {
      console.error(`Missing environment variable for TTC ${direction}`);

      return Response.json(
        {
          error: `TTC ${direction} URL is not configured`,
        },
        { status: 500 },
      );
    }

    console.log(`TTC proxy request [${direction}]:`, ttcUrl);

    // Preserve query parameters, if there are any.
    const url = new URL(ttcUrl);

    request.nextUrl.searchParams.forEach((value, key) => {
      url.searchParams.set(key, value);
    });

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const body = await response.text();

    if (!response.ok) {
      console.error(
        `TTC API error [${direction}]: ${response.status} ${response.statusText}`,
        url.toString(),
        body,
      );

      return new Response(body || `TTC API returned ${response.status}`, {
        status: response.status,
        headers: {
          "Content-Type": response.headers.get("Content-Type") ?? "text/plain",
        },
      });
    }

    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TTC proxy error:", error);

    return Response.json(
      {
        error: "Failed to fetch TTC data",
      },
      { status: 500 },
    );
  }
}

function isDirection(value: string): value is Direction {
  return (
    value === "south" ||
    value === "north" ||
    value === "east" ||
    value === "west"
  );
}
