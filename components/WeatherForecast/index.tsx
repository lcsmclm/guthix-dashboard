"use client";

import { useEffect, useState } from "react";

// ============================================================
// CONFIG
// ============================================================

const LOCATION = "Toronto";
const COUNTRY_CODE = "CA";
const TIMEZONE = "America/Toronto";

const WEATHER_REFRESH_MS = 10 * 60 * 1000;

// ============================================================
// ICONS
// ============================================================

const ICONS = {
  clear: "☀️",
  mostlyClear: "🌤️",
  partlyCloudy: "⛅",
  cloudy: "☁️",
  fog: "🌫️",
  drizzle: "🌦️",
  rain: "🌧️",
  freezingRain: "🌧️",
  snow: "❄️",
  snowShowers: "🌨️",
  thunderstorm: "⛈️",

  high: "↑",
  low: "↓",
  unavailable: "⚠️",
} as const;

// ============================================================
// WEATHER CONDITIONS
// ============================================================

const WEATHER_CONDITIONS: Record<
  number,
  {
    label: string;
    icon: string;
  }
> = {
  0: {
    label: "Clear",
    icon: ICONS.clear,
  },
  1: {
    label: "Mostly Clear",
    icon: ICONS.mostlyClear,
  },
  2: {
    label: "Partly Cloudy",
    icon: ICONS.partlyCloudy,
  },
  3: {
    label: "Cloudy",
    icon: ICONS.cloudy,
  },
  45: {
    label: "Foggy",
    icon: ICONS.fog,
  },
  48: {
    label: "Foggy",
    icon: ICONS.fog,
  },
  51: {
    label: "Light Drizzle",
    icon: ICONS.drizzle,
  },
  53: {
    label: "Drizzle",
    icon: ICONS.drizzle,
  },
  55: {
    label: "Heavy Drizzle",
    icon: ICONS.drizzle,
  },
  56: {
    label: "Freezing Drizzle",
    icon: ICONS.freezingRain,
  },
  57: {
    label: "Freezing Drizzle",
    icon: ICONS.freezingRain,
  },
  61: {
    label: "Light Rain",
    icon: ICONS.rain,
  },
  63: {
    label: "Rain",
    icon: ICONS.rain,
  },
  65: {
    label: "Heavy Rain",
    icon: ICONS.rain,
  },
  66: {
    label: "Freezing Rain",
    icon: ICONS.freezingRain,
  },
  67: {
    label: "Freezing Rain",
    icon: ICONS.freezingRain,
  },
  71: {
    label: "Light Snow",
    icon: ICONS.snow,
  },
  73: {
    label: "Snow",
    icon: ICONS.snow,
  },
  75: {
    label: "Heavy Snow",
    icon: ICONS.snow,
  },
  77: {
    label: "Snow",
    icon: ICONS.snow,
  },
  80: {
    label: "Light Showers",
    icon: ICONS.rain,
  },
  81: {
    label: "Showers",
    icon: ICONS.rain,
  },
  82: {
    label: "Heavy Showers",
    icon: ICONS.rain,
  },
  85: {
    label: "Snow Showers",
    icon: ICONS.snowShowers,
  },
  86: {
    label: "Heavy Snow Showers",
    icon: ICONS.snowShowers,
  },
  95: {
    label: "Thunderstorms",
    icon: ICONS.thunderstorm,
  },
  96: {
    label: "Thunderstorms",
    icon: ICONS.thunderstorm,
  },
  99: {
    label: "Thunderstorms",
    icon: ICONS.thunderstorm,
  },
};

// ============================================================
// TYPES
// ============================================================

type Coordinates = {
  latitude: number;
  longitude: number;
};

type WeatherCondition = {
  label: string;
  icon: string;
};

type MoonPhase = {
  name: string;
  icon: string;
};

type Forecast = {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  uv_index_max: number[];
};

type WeatherResponse = {
  current: {
    temperature_2m: number;
    weather_code: number;
    uv_index: number;
  };
  daily: Forecast;
};

type AirQualityResponse = {
  current: {
    us_aqi: number;
  };
};

type ForecastDay = {
  date: string;
  dayName: string;
  high: number;
  low: number;
  condition: WeatherCondition;
};

type WeatherState = {
  current: WeatherResponse["current"];
  daily: WeatherResponse["daily"];
  airQuality: number;
  forecast: ForecastDay[];
  lastUpdated: Date;
};

// ============================================================
// WEATHER HELPERS
// ============================================================

function getWeatherCondition(code: number): WeatherCondition {
  return (
    WEATHER_CONDITIONS[code] ?? {
      label: "Unknown",
      icon: ICONS.unavailable,
    }
  );
}

function celsiusToFahrenheit(celsius: number): number {
  return Math.round((celsius * 9) / 5 + 32);
}

function getAirQualityScale(aqi: number): number {
  return Math.min(10, Math.max(1, Math.ceil(aqi / 50)));
}

function getDayName(date: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    weekday: "long",
    timeZone: TIMEZONE,
  }).format(new Date(`${date}T12:00:00`));
}

// ============================================================
// MOON PHASE
// ============================================================

function getMoonPhase(date = new Date()): MoonPhase {
  // Reference new moon:
  // December 26, 2019 at 05:13 UTC
  const knownNewMoon = new Date("2019-12-26T05:13:00Z").getTime();

  const MS_PER_DAY = 86_400_000;

  // Average synodic month.
  const LUNAR_CYCLE = 29.530588853;

  const daysElapsed = (date.getTime() - knownNewMoon) / MS_PER_DAY;

  let cyclePosition = (daysElapsed / LUNAR_CYCLE) % 1;

  if (cyclePosition < 0) {
    cyclePosition += 1;
  }

  if (cyclePosition < 0.03 || cyclePosition >= 0.97) {
    return {
      name: "New Moon",
      icon: "○",
    };
  }

  if (cyclePosition < 0.22) {
    return {
      name: "Waxing Crescent",
      icon: "◐",
    };
  }

  if (cyclePosition < 0.28) {
    return {
      name: "First Quarter",
      icon: "◑",
    };
  }

  if (cyclePosition < 0.47) {
    return {
      name: "Waxing Gibbous",
      icon: "◑",
    };
  }

  if (cyclePosition < 0.53) {
    return {
      name: "Full Moon",
      icon: "●",
    };
  }

  if (cyclePosition < 0.72) {
    return {
      name: "Waning Gibbous",
      icon: "◑",
    };
  }

  if (cyclePosition < 0.78) {
    return {
      name: "Third Quarter",
      icon: "◐",
    };
  }

  return {
    name: "Waning Crescent",
    icon: "☾",
  };
}

// ============================================================
// API
// ============================================================

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

async function getCoordinates(signal: AbortSignal): Promise<Coordinates> {
  const params = new URLSearchParams({
    name: LOCATION,
    count: "1",
    language: "en",
    format: "json",
    countryCode: COUNTRY_CODE,
  });

  const data = await fetchJson<{
    results?: Array<{
      latitude: number;
      longitude: number;
    }>;
  }>(`https://geocoding-api.open-meteo.com/v1/search?${params}`, signal);

  const location = data.results?.[0];

  if (!location) {
    throw new Error(`Location "${LOCATION}" was not found.`);
  }

  return {
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

async function getWeather(
  coordinates: Coordinates,
  signal: AbortSignal,
): Promise<WeatherResponse> {
  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: "temperature_2m,weather_code,uv_index",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    temperature_unit: "celsius",
    timezone: TIMEZONE,
    forecast_days: "7",
  });

  return fetchJson<WeatherResponse>(
    `https://api.open-meteo.com/v1/forecast?${params}`,
    signal,
  );
}

async function getAirQuality(
  coordinates: Coordinates,
  signal: AbortSignal,
): Promise<AirQualityResponse> {
  const params = new URLSearchParams({
    latitude: String(coordinates.latitude),
    longitude: String(coordinates.longitude),
    current: "us_aqi",
    timezone: TIMEZONE,
  });

  return fetchJson<AirQualityResponse>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`,
    signal,
  );
}

// ============================================================
// FORECAST
// ============================================================

function buildForecast(daily: Forecast): ForecastDay[] {
  return daily.time.slice(1).map((date, index) => {
    const sourceIndex = index + 1;

    return {
      date,

      dayName: getDayName(date),

      high: Math.round(daily.temperature_2m_max[sourceIndex]),

      low: Math.round(daily.temperature_2m_min[sourceIndex]),

      condition: getWeatherCondition(daily.weather_code[sourceIndex]),
    };
  });
}

// ============================================================
// COMPONENT
// ============================================================

export default function WeatherForecast() {
  const [weather, setWeather] = useState<WeatherState | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    let coordinates: Coordinates | null = null;

    let refreshInFlight = false;

    async function loadWeather(isInitialLoad = false) {
      if (refreshInFlight) {
        console.log("[Weather] Refresh already in progress. Skipping.");

        return;
      }

      refreshInFlight = true;

      if (isInitialLoad) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      try {
        if (!coordinates) {
          coordinates = await getCoordinates(controller.signal);
        }

        const [weatherData, airQualityData] = await Promise.all([
          getWeather(coordinates, controller.signal),
          getAirQuality(coordinates, controller.signal),
        ]);

        if (controller.signal.aborted) {
          return;
        }

        const nextWeather: WeatherState = {
          current: weatherData.current,

          daily: weatherData.daily,

          airQuality: getAirQualityScale(airQualityData.current.us_aqi),

          forecast: buildForecast(weatherData.daily),

          lastUpdated: new Date(),
        };

        setWeather(nextWeather);
        setError(null);

        console.log("[Weather] Refresh successful.");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        console.error("[Weather] Refresh failed:", err);

        setError("Unable to refresh weather.");
      } finally {
        refreshInFlight = false;

        if (!controller.signal.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadWeather(true);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        console.log("[Weather] Tab visible. Refreshing...");

        loadWeather();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        loadWeather();
      }
    }, WEATHER_REFRESH_MS);

    return () => {
      controller.abort();

      window.clearInterval(interval);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // ==========================================================
  // DERIVED VALUES
  // ==========================================================

  const current = weather?.current;

  const condition = current ? getWeatherCondition(current.weather_code) : null;

  const temperatureC =
    current !== undefined ? Math.round(current.temperature_2m) : null;

  const temperatureF =
    temperatureC !== null ? celsiusToFahrenheit(temperatureC) : null;

  const high =
    weather?.daily.temperature_2m_max?.[0] !== undefined
      ? Math.round(weather.daily.temperature_2m_max[0])
      : null;

  const low =
    weather?.daily.temperature_2m_min?.[0] !== undefined
      ? Math.round(weather.daily.temperature_2m_min[0])
      : null;

  const moonPhase = getMoonPhase();

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="flex flex-1 gap-4">
      {/* ==================================================== */}
      {/* CURRENT WEATHER */}
      {/* ==================================================== */}

      <div className="flex flex-col pr-2">
        {/* Current header */}
        <div className="flex flex-col gap-1">
          {/* Temperature */}
          <p className="text-sm">
            <span className="text-2xl font-bold">
              {temperatureC !== null ? `${temperatureC}°C` : "--"}
            </span>

            {" / "}

            <span>{temperatureF !== null ? `${temperatureF}°F` : "--"}</span>
          </p>

          {/* High / low */}
          <ul className="flex list-none gap-2 p-0 text-sm">
            {high !== null && (
              <li>
                <span aria-hidden="true" className="inline-block">
                  {ICONS.high}
                </span>
                {high}°
              </li>
            )}

            {low !== null && (
              <li>
                <span aria-hidden="true" className="inline-block">
                  {ICONS.low}
                </span>
                {low}°
              </li>
            )}
          </ul>
          {/* Condition */}
          <p className="flex items-center gap-1 text-md font-bold mt-4">
            {loading ? (
              <>
                <span aria-hidden="true" className="inline-block">
                  …
                </span>
                Loading...
              </>
            ) : condition ? (
              <>
                <span aria-hidden="true" className="inline-block mr-2">
                  {condition.icon}
                </span>

                {condition.label}
              </>
            ) : (
              <>
                <span aria-hidden="true" className="inline-block">
                  {ICONS.unavailable}
                </span>
                Weather unavailable
              </>
            )}
          </p>
        </div>

        {/* ================================================== */}
        {/* METRICS */}
        {/* ================================================== */}

        <div className="mt-6 flex flex-col gap-0">
          {/* UV */}
          <hr className="border-b border-0 border-dashed border-stone" />
          <p className="flex items-center justify-between gap-2">
            <span className="text-xs">UV Index:</span>
            <span>
              <span>{current ? current.uv_index : "--"}</span>

              {weather?.daily.uv_index_max?.[0] !== undefined && (
                <span className="text-xs opacity-75">
                  / {weather.daily.uv_index_max[0]}
                </span>
              )}
            </span>
          </p>
          <hr className="border-b border-0 border-dashed border-stone" />
          {/* Air quality */}
          <p className="flex items-center justify-between gap-2">
            <span className="text-xs">Air Quality:</span>

            <span>{weather ? weather.airQuality : "--"}</span>
          </p>
          <hr className="border-b border-0 border-dashed border-stone" />
          {/* Moon */}
          <p className="flex items-center justify-between gap-2 text-xs">
            <span>Moon: {moonPhase.name}</span>

            <span aria-hidden="true" className="text-xl">
              {moonPhase.icon}
            </span>
          </p>
          <hr className="border-b border-0 border-dashed border-stone" />
        </div>
      </div>

      {/* ==================================================== */}
      {/* UPCOMING WEATHER */}
      {/* ==================================================== */}

      <ul className="flex w-full flex-1 list-none flex-col p-0 text-xs border-l border-stone border-dashed py-3 pl-6 justify-center">
        {weather?.forecast.map((day, index) => (
          <li
            key={day.date}
            className={`${index === weather?.forecast.length - 1 ? "border-b" : ""} line-height-1 p-2 block flex justify-between gap-2 border-t border-dashed border-stone mb-0`}
          >
            {/* Day */}
            <p className="flex flex-1 basis-[64px] gap-1 text-xs line-height-1">
              {day.dayName}
            </p>

            {/* High / Low */}
            <p className="flex flex-1 basis-[98px] gap-3 text-xs line-height-1">
              <span className="flex gap-1">
                <span aria-hidden="true">{ICONS.high}</span>
                {day.high}°C
              </span>

              <span className="flex gap-1">
                <span aria-hidden="true">{ICONS.low}</span>
                {day.low}°
              </span>
            </p>

            {/* Condition */}
            <p className="flex flex-1 shrink-0 basis-[98px] gap-1 text-xs">
              <span aria-hidden="true">{day.condition.icon}</span>

              {day.condition.label}
            </p>
          </li>
        ))}
      </ul>

      {/* ==================================================== */}
      {/* ACCESSIBLE STATUS */}
      {/* ==================================================== */}

      <div className="sr-only" aria-live="polite">
        {refreshing ? "Updating weather" : error ? error : ""}
      </div>
    </div>
  );
}
