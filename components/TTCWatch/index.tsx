"use client";

import { Fragment, useEffect, useState } from "react";
import TimerLoader from "../TimerLoader";

type Direction = "south" | "north" | "east" | "west";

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

type TTCData = {
  south: TrainData | null;
  north: TrainData | null;
  east: BusData[] | null;
  west: BusData[] | null;
};

const DIRECTIONS: Direction[] = ["south", "north", "east", "west"];

const EMPTY_DATA: TTCData = {
  south: null,
  north: null,
  east: null,
  west: null,
};

async function getTTCData(direction: Direction) {
  const response = await fetch(`/api/ttc?direction=${direction}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`TTC ${direction} request failed: ${response.status}`);
  }

  return response.json();
}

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
          className={`border-t border-dashed border-stone p-1 text-xs ${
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
    <section className="relative flex w-full flex-col justify-between border border-dashed p-4 pb-6">
      <h2 className="mb-4 flex min-h-[44px] gap-2 px-1 text-sm font-bold text-secondary">
        {title}

        {showTimer && (
          <TimerLoader
            key={timerKey}
            time={60000}
            size={14}
            strokeWidth={2}
            className="absolute right-0 top-0 m-2 shrink-0 text-primary"
          />
        )}
      </h2>

      <ScheduleList times={times} />
    </section>
  );
}

export default function TTCWatch(): React.JSX.Element {
  const [data, setData] = useState<TTCData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshCountdown, setRefreshCountdown] = useState(60);
  const [timerKey, setTimerKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function updateSchedules() {
      const results = await Promise.allSettled(
        DIRECTIONS.map(async (direction) => ({
          direction,
          data: await getTTCData(direction),
        })),
      );

      if (cancelled) {
        return;
      }

      const nextData: TTCData = { ...data };

      for (const result of results) {
        if (result.status === "fulfilled") {
          nextData[result.value.direction] = result.value.data;
        } else {
          console.error("TTC schedule update failed:", result.reason);
        }
      }

      setData(nextData);
      setLoading(false);
      setRefreshCountdown(60);
      setTimerKey((key) => key + 1);
    }

    updateSchedules();

    const countdown = setInterval(() => {
      setRefreshCountdown((current) => {
        if (current <= 1) {
          updateSchedules();
          return 60;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(countdown);
    };
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  const sections: ScheduleSectionProps[] = [
    {
      title: data.north?.directionText ?? "North",
      times: data.north?.nextTrains?.split(",") ?? [],
      showTimer: true,
      timerKey,
    },
    {
      title: data.south?.directionText ?? "South",
      times: data.south?.nextTrains?.split(",") ?? [],
    },
    {
      title: data.east?.[0]?.destinationSign ?? "East",
      times: data.east?.map((bus) => bus.nextBusMinutes) ?? [],
    },
    {
      title: data.west?.[0]?.destinationSign ?? "West",
      times: data.west?.map((bus) => bus.nextBusMinutes) ?? [],
    },
  ];

  return (
    <div className="transit-schedule">
      <div className="grid-cols-2 grid gap-4 ">
        {sections.map((section, index) => (
          <Fragment key={`${section.title}-${index}`}>
            {/* {index === 2 && (
              <span className="block border-r  flex-basis-half border-dashed border-stone" />
            )} */}

            <ScheduleSection {...section} />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
