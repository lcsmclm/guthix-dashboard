import { NextRequest, NextResponse } from "next/server";

type Direction = "south" | "north" | "east" | "west";

type TrainData = {
  nextTrains: string;
  directionText: string;
};

type BusData = {
  destinationSign: string;
  nextBusMinutes: string | number;
};

const TTC_URLS: Record<Direction, string | undefined> = {
  south: process.env.NEXT_PUBLIC_SOUTH_TTC_URL,
  north: process.env.NEXT_PUBLIC_NORTH_TTC_URL,
  east: process.env.NEXT_PUBLIC_EAST_TTC_URL,
  west: process.env.NEXT_PUBLIC_WEST_TTC_URL,
};

function isDirection(value: string | null): value is Direction {
  return (
    value === "south" ||
    value === "north" ||
    value === "east" ||
    value === "west"
  );
}

function isTrainData(value: unknown): value is TrainData {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "nextTrains" in value &&
    "directionText" in value &&
    typeof value.nextTrains === "string" &&
    typeof value.directionText === "string"
  );
}

function isBusData(value: unknown): value is BusData {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "destinationSign" in value &&
    "nextBusMinutes" in value &&
    typeof value.destinationSign === "string" &&
    (typeof value.nextBusMinutes === "string" ||
      typeof value.nextBusMinutes === "number")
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

  try {
    const response = await fetch(ttcUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${ttcUrl}`);
    }

    const data: unknown = await response.json();

    /*
     * North/South = train endpoint
     * East/West = bus endpoint
     */
    if (direction === "north" || direction === "south") {
      if (!Array.isArray(data) || data.length === 0) {
        return NextResponse.json(null);
      }

      const train = data[0];

      if (!isTrainData(train)) {
        console.error(`Invalid train response for ${direction}`, data);

        return NextResponse.json(null);
      }

      return NextResponse.json({
        nextTrains: train.nextTrains,
        directionText: train.directionText,
      });
    }

    // East/West = bus endpoint
    if (!Array.isArray(data)) {
      return NextResponse.json([]);
    }

    return NextResponse.json(data.filter(isBusData));
  } catch (error) {
    console.error(`TTC ${direction} fetch error:`, error);

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch TTC data",
      },
      { status: 502 },
    );
  }
}
