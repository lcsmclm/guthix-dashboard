import { NextResponse } from "next/server";

const PIHOLE_URL = process.env.NEXT_PUBLIC_PIHOLE_IP;
const APP_PASSWORD = process.env.NEXT_PUBLIC_PIHOLE_APP_PASS;

// Cache the SID in the Next.js server process
let piHoleSid: string | null = null;

async function authenticate() {
  if (!APP_PASSWORD) {
    throw new Error("PIHOLE_APP_PASS is not configured");
  }

  console.log("Authenticating with Pi-hole...");

  const response = await fetch(`${PIHOLE_URL}/api/auth`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      password: APP_PASSWORD,
    }),
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok || !data.session?.valid) {
    throw new Error(
      data.session?.message ||
        data.error?.message ||
        `Pi-hole authentication failed (${response.status})`,
    );
  }

  piHoleSid = data.session.sid;

  console.log("Pi-hole authentication successful");

  return piHoleSid;
}

async function getStats(sid: string) {
  return fetch(`${PIHOLE_URL}/api/stats/summary`, {
    method: "GET",
    headers: {
      Accept: "application/json",

      // Pi-hole v6 SID header
      "X-FTL-SID": sid,
    },
    cache: "no-store",
  });
}

export async function GET() {
  try {
    if (!APP_PASSWORD) {
      return NextResponse.json(
        {
          error: "Server missing PIHOLE_APP_PASS configuration",
        },
        { status: 500 },
      );
    }

    // -----------------------------------------
    // 1. Get an existing SID or authenticate
    // -----------------------------------------

    if (!piHoleSid) {
      await authenticate();
    }

    // -----------------------------------------
    // 2. Get stats using cached SID
    // -----------------------------------------

    let statsResponse = await getStats(piHoleSid!);

    // -----------------------------------------
    // 3. If SID expired, authenticate again
    // -----------------------------------------

    if (statsResponse.status === 401) {
      console.log("Pi-hole SID expired. Re-authenticating...");

      piHoleSid = null;

      await authenticate();

      statsResponse = await getStats(piHoleSid!);
    }

    // -----------------------------------------
    // 4. Handle errors
    // -----------------------------------------

    if (!statsResponse.ok) {
      const errorData = await statsResponse.json().catch(() => null);

      return NextResponse.json(
        {
          error:
            errorData?.error?.message ||
            `Pi-hole stats request failed (${statsResponse.status})`,
        },
        {
          status: statsResponse.status,
        },
      );
    }

    // -----------------------------------------
    // 5. Return stats
    // -----------------------------------------

    const statsData = await statsResponse.json();

    return NextResponse.json(statsData);
  } catch (error) {
    console.error("Pi-hole API error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal server error connecting to Pi-hole",
      },
      { status: 500 },
    );
  }
}
