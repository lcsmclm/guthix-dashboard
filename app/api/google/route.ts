import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import fs from "fs/promises";
import path from "path";

const SCOPES = ["https://www.googleapis.com/auth/calendar.readonly"];

const TOKEN_FILE = path.join(
  process.cwd(),
  "data",
  "google-refresh-token.json",
);

function oauth() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
}

async function getRefreshToken() {
  try {
    const data = await fs.readFile(TOKEN_FILE, "utf8");
    return JSON.parse(data).refresh_token as string;
  } catch {
    return null;
  }
}

async function saveRefreshToken(token: string) {
  await fs.mkdir(path.dirname(TOKEN_FILE), {
    recursive: true,
  });

  await fs.writeFile(TOKEN_FILE, JSON.stringify({ refresh_token: token }));
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  // --------------------------------------------------
  // OAuth callback
  // --------------------------------------------------

  if (code) {
    const client = oauth();

    try {
      const { tokens } = await client.getToken(code);

      if (!tokens.refresh_token) {
        return new NextResponse(
          "No refresh token returned. Revoke this app in your Google account and connect again.",
          { status: 400 },
        );
      }

      await saveRefreshToken(tokens.refresh_token);

      return NextResponse.redirect(new URL("/saradomin", request.url));
    } catch (error) {
      console.error("Google OAuth error:", error);

      return new NextResponse("Google authorization failed.", { status: 500 });
    }
  }

  // --------------------------------------------------
  // Start OAuth
  // --------------------------------------------------

  const client = oauth();

  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: SCOPES,
  });

  return NextResponse.redirect(url);
}

export async function POST() {
  try {
    const refreshToken = await getRefreshToken();

    if (!refreshToken) {
      return NextResponse.json({ connected: false }, { status: 401 });
    }

    const client = oauth();

    client.setCredentials({
      refresh_token: refreshToken,
    });

    const calendar = google.calendar({
      version: "v3",
      auth: client, //This explicitly tells to use OAuth Refresh Token NOT API Key.
    });

    const calendarResponse = await calendar.calendarList.list({
      maxResults: 250,
    });

    const calendars = calendarResponse.data.items ?? [];

    const timeMin = new Date();
    const timeMax = new Date();

    timeMax.setMonth(timeMax.getMonth() + 2);

    const results = await Promise.all(
      calendars.map(async (cal) => {
        try {
          const response = await calendar.events.list({
            calendarId: cal.id!,
            singleEvents: true,
            orderBy: "startTime",
            timeMin: timeMin.toISOString(),
            timeMax: timeMax.toISOString(),
            maxResults: 20,
          });

          return (response.data.items ?? []).map((event) => ({
            id: event.id!,
            summary: event.summary,
            start: event.start,
            end: event.end,
            calendarId: cal.id!,
            calendarName: cal.summary ?? "Calendar",
            calendarColor: cal.backgroundColor,
          }));
        } catch {
          return [];
        }
      }),
    );

    const events = results
      .flat()
      .sort((a, b) => {
        const aStart = a.start?.dateTime || a.start?.date || "";

        const bStart = b.start?.dateTime || b.start?.date || "";

        return new Date(aStart).getTime() - new Date(bStart).getTime();
      })
      .slice(0, 20);

    return NextResponse.json({
      connected: true,
      calendars,
      events,
    });
  } catch (error) {
    console.error("Calendar API error:", error);

    return NextResponse.json(
      { error: "Calendar request failed." },
      { status: 500 },
    );
  }
}
