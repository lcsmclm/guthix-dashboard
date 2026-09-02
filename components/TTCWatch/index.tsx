"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import TimerLoader from "../TimerLoader";
const urls = {
  south: process.env.NEXT_PUBLIC_SOUTH_TTC_URL as string,
  north: process.env.NEXT_PUBLIC_NORTH_TTC_URL as string,
  east: process.env.NEXT_PUBLIC_EAST_TTC_URL as string,
  west: process.env.NEXT_PUBLIC_WEST_TTC_URL as string,
};

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type TrainData = {
  nextTrains: string;
  directionText: string;
};

type BusData = {
  destinationSign: string;
  nextBusMinutes: string | number;
};

type ScheduleTime = string | number;

type ScheduleSectionProps = {
  title: string;
  times: ScheduleTime[];
  showTimer?: boolean;
  timerKey?: number;
};

/* -------------------------------------------------------------------------- */
/* API helpers                                                                */
/* -------------------------------------------------------------------------- */

async function getTrainData(url: string): Promise<TrainData | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${url}`);
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      return null;
    }

    const train = data[0];

    if (
      typeof train !== "object" ||
      train === null ||
      !("nextTrains" in train) ||
      !("directionText" in train)
    ) {
      return null;
    }

    const typedTrain = train as {
      nextTrains: unknown;
      directionText: unknown;
    };

    if (
      typeof typedTrain.nextTrains !== "string" ||
      typeof typedTrain.directionText !== "string"
    ) {
      return null;
    }

    return {
      nextTrains: typedTrain.nextTrains,
      directionText: typedTrain.directionText,
    };
  } catch (error) {
    console.error("Train fetch error:", error);
    return null;
  }
}

async function getBusData(url: string): Promise<BusData[] | null> {
  try {
    const response = await fetch(url, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${url}`);
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      return null;
    }

    return data.filter(
      (bus): bus is BusData =>
        typeof bus === "object" &&
        bus !== null &&
        "destinationSign" in bus &&
        "nextBusMinutes" in bus &&
        typeof bus.destinationSign === "string" &&
        (typeof bus.nextBusMinutes === "string" ||
          typeof bus.nextBusMinutes === "number"),
    );
  } catch (error) {
    console.error("Bus fetch error:", error);
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Schedule                                                                   */
/* -------------------------------------------------------------------------- */

function formatScheduleTime(time: ScheduleTime): string {
  const value = String(time);

  if (value === "D") {
    return "Delayed";
  }

  if (value === "0") {
    return "Arriving Now";
  }

  return `${value} minutes`;
}

function ScheduleList({ times }: { times: ScheduleTime[] }) {
  return (
    <ul>
      {times.map((time, index) => (
        <li
          key={`${time}-${index}`}
          className={`border-t border-dashed border-stone text-xs p-1 ${
            index === times.length - 1 ? "border-b" : ""
          }`}
        >
          {formatScheduleTime(time)}
        </li>
      ))}
    </ul>
  );
}

function ScheduleSection({
  title,
  times,
  showTimer = false,
  timerKey = 0,
}: ScheduleSectionProps) {
  return (
    <section className="relative border w-full border-dashed pb-6 p-4 flex flex-col justify-between">
      <h2 className="min-h-[44px] text-secondary font-bold px-1 mb-4 text-sm flex gap-2">
        {title}

        {showTimer && (
          <TimerLoader
            key={timerKey}
            time={60000}
            size={14}
            strokeWidth={2}
            className="text-primary top-0 right-0 m-2 absolute shrink-0"
          />
        )}
      </h2>

      <ScheduleList times={times} />
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

export default function TTCWatch(): React.JSX.Element {
  const [southTrain, setSouthTrain] = useState<TrainData | null>(null);
  const [northTrain, setNorthTrain] = useState<TrainData | null>(null);
  const [eastBus, setEastBus] = useState<BusData[] | null>(null);
  const [westBus, setWestBus] = useState<BusData[] | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshCountdown, setRefreshCountdown] = useState(60);

  // Changes every time the schedule refreshes.
  // This forces TimerLoader to completely restart.
  const [timerKey, setTimerKey] = useState(0);

  /* ------------------------------------------------------------------------ */
  /* Fetch schedules                                                          */
  /* ------------------------------------------------------------------------ */

  const updateSchedules = useCallback(async () => {
    try {
      const [south, north, east, west] = await Promise.all([
        getTrainData(urls.south),
        getTrainData(urls.north),
        getBusData(urls.east),
        getBusData(urls.west),
      ]);

      setSouthTrain(south);
      setNorthTrain(north);
      setEastBus(east);
      setWestBus(west);

      // Reset the countdown.
      setRefreshCountdown(60);

      // Force TimerLoader to remount and restart.
      setTimerKey((key) => key + 1);
    } catch (error) {
      console.error("Schedule update error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Initial fetch + countdown                                                */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    updateSchedules();

    const interval = setInterval(() => {
      setRefreshCountdown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [updateSchedules]);

  /* ------------------------------------------------------------------------ */
  /* Refresh when countdown reaches zero                                      */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (refreshCountdown !== 0) {
      return;
    }

    updateSchedules();
  }, [refreshCountdown, updateSchedules]);

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                  */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return <div>Loading...</div>;
  }

  /* ------------------------------------------------------------------------ */
  /* Schedule sections                                                        */
  /* ------------------------------------------------------------------------ */

  const sections: Omit<ScheduleSectionProps, "showTimer" | "timerKey">[] = [
    {
      title: northTrain?.directionText ?? "North",
      times: northTrain?.nextTrains?.split(",") ?? [],
    },
    {
      title: southTrain?.directionText ?? "South",
      times: southTrain?.nextTrains?.split(",") ?? [],
    },
    {
      title: eastBus?.[0]?.destinationSign ?? "East",
      times: eastBus?.map((bus) => bus.nextBusMinutes) ?? [],
    },
    {
      title: westBus?.[0]?.destinationSign ?? "West",
      times: westBus?.map((bus) => bus.nextBusMinutes) ?? [],
    },
  ];

  /* ------------------------------------------------------------------------ */
  /* UI                                                                       */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="transit-schedule">
      <div className="flex gap-4">
        {sections.map((section, index) => (
          <Fragment key={`${section.title}-${index}`}>
            {index === 2 && (
              <span className="border-r border-dashed border-stone block" />
            )}

            <ScheduleSection
              {...section}
              showTimer={index === 0}
              timerKey={timerKey}
            />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
