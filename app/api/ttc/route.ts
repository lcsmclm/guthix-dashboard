import { NextRequest, NextResponse } from "next/server";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Direction = "south" | "north" | "east" | "west";

/* -------------------------------------------------------------------------- */
/* Environment                                                                */
/* -------------------------------------------------------------------------- */

const TTC_URLS: Record<Direction, string | undefined> = {
  south: process.env.TTC_SOUTH_URL,
  north: process.env.TTC_NORTH_URL,
  east: process.env.TTC_EAST_URL,
  west: process.env.TTC_WEST_URL,
};

/* -------------------------------------------------------------------------- */
/* GET                                                                        */
/* -------------------------------------------------------------------------- */

export async function GET(request: NextRequest) {
  try {
    /* ---------------------------------------------------------------------- */
    /* 1. Get direction from query string                                     */
    /* ---------------------------------------------------------------------- */

    const direction = request.nextUrl.searchParams.get("direction");

    if (!direction || !isDirection(direction)) {
      return NextResponse.json(
        {
          error:
            "Invalid or missing direction. Expected: south, north, east, or west.",
        },
        { status: 400 },
      );
    }

    /* ---------------------------------------------------------------------- */
    /* 2. Get configured TTC URL                                              */
    /* ---------------------------------------------------------------------- */

    const ttcUrl = TTC_URLS[direction];

    if (!ttcUrl) {
      console.error(`Missing TTC URL configuration for: ${direction}`);

      return NextResponse.json(
        {
          error: `TTC ${direction} URL is not configured`,
        },
        { status: 500 },
      );
    }

    /* ---------------------------------------------------------------------- */
    /* 3. Validate URL                                                        */
    /* ---------------------------------------------------------------------- */

    let url: URL;

    try {
      url = new URL(ttcUrl);
    } catch {
      console.error(`Invalid TTC URL for ${direction}:`, ttcUrl);

      return NextResponse.json(
        {
          error: `Invalid TTC URL configured for ${direction}`,
        },
        { status: 500 },
      );
    }

    /* ---------------------------------------------------------------------- */
    /* 4. Preserve additional query parameters                                */
    /* ---------------------------------------------------------------------- */

    request.nextUrl.searchParams.forEach((value, key) => {
      // Don't forward our internal routing parameter.
      if (key !== "direction") {
        url.searchParams.set(key, value);
      }
    });

    console.log(`TTC proxy request [${direction}]:`, url.toString());

    /* ---------------------------------------------------------------------- */
    /* 5. Request TTC server-side                                             */
    /* ---------------------------------------------------------------------- */

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const body = await response.text();

    /* ---------------------------------------------------------------------- */
    /* 6. Handle TTC errors                                                   */
    /* ---------------------------------------------------------------------- */

    if (!response.ok) {
      console.error(
        `TTC API error [${direction}]: ${response.status} ${response.statusText}`,
        url.toString(),
        body,
      );

      return new NextResponse(body || `TTC API returned ${response.status}`, {
        status: response.status,
        headers: {
          "Content-Type": response.headers.get("Content-Type") ?? "text/plain",
        },
      });
    }

    /* ---------------------------------------------------------------------- */
    /* 7. Return TTC response                                                 */
    /* ---------------------------------------------------------------------- */

    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("TTC API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error connecting to TTC",
      },
      { status: 500 },
    );
  }
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function isDirection(value: string): value is Direction {
  return (
    value === "south" ||
    value === "north" ||
    value === "east" ||
    value === "west"
  );
}
