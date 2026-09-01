"use client";
import { useCallback, useEffect, useState } from "react";

const southUrl = process.env.NEXT_PUBLIC_SOUTH_TTC_URL as string;
const northUrl = process.env.NEXT_PUBLIC_NORTH_TTC_URL as string;
const eastBusUrl = process.env.NEXT_PUBLIC_EAST_TTC_URL as string;
const westBusUrl = process.env.NEXT_PUBLIC_WEST_TTC_URL as string;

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

/* -------------------------------------------------------------------------- */
/* API helpers                                                                */
/* -------------------------------------------------------------------------- */

async function getTrainData(url: string): Promise<TrainData | null> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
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
  } catch (error: unknown) {
    console.error("Train fetch error:", error);
    return null;
  }
}

async function getBusData(url: string): Promise<BusData[] | null> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      return null;
    }

    return data.filter((bus): bus is BusData => {
      if (typeof bus !== "object" || bus === null) {
        return false;
      }

      if (!("destinationSign" in bus) || !("nextBusMinutes" in bus)) {
        return false;
      }

      const typedBus = bus as {
        destinationSign: unknown;
        nextBusMinutes: unknown;
      };

      return (
        typeof typedBus.destinationSign === "string" &&
        (typeof typedBus.nextBusMinutes === "string" ||
          typeof typedBus.nextBusMinutes === "number")
      );
    });
  } catch (error: unknown) {
    console.error("Bus fetch error:", error);
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Schedule                                                                   */
/* -------------------------------------------------------------------------- */

function formatScheduleTime(time: ScheduleTime): string {
  const normalizedTime = String(time);

  if (normalizedTime === "D") {
    return "Delayed";
  }

  if (normalizedTime === "0") {
    return "Arriving Now";
  }

  return `${normalizedTime} minutes`;
}

type ScheduleListProps = {
  times: ScheduleTime[];
};

function ScheduleList({ times }: ScheduleListProps): React.JSX.Element {
  return (
    <ul>
      {times.map((time, index) => {
        const normalizedTime = String(time);

        const isSpecial = normalizedTime === "D" || normalizedTime === "0";

        return (
          <li
            key={`${normalizedTime}-${index}`}
            className={isSpecial ? "schedule-label" : undefined}
          >
            {formatScheduleTime(time)}
          </li>
        );
      })}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

export default function TransitSchedule(): React.JSX.Element {
  const [southTrain, setSouthTrain] = useState<TrainData | null>(null);

  const [northTrain, setNorthTrain] = useState<TrainData | null>(null);

  const [eastBus, setEastBus] = useState<BusData[] | null>(null);

  const [westBus, setWestBus] = useState<BusData[] | null>(null);

  const [loading, setLoading] = useState<boolean>(true);

  // Countdown until the next refresh
  const [refreshCountdown, setRefreshCountdown] = useState<number>(60);

  /* ------------------------------------------------------------------------ */
  /* Fetch schedules                                                          */
  /* ------------------------------------------------------------------------ */

  const updateSchedules = useCallback(async (): Promise<void> => {
    try {
      const [southTrainData, northTrainData, eastBusData, westBusData] =
        await Promise.all([
          getTrainData(southUrl),
          getTrainData(northUrl),
          getBusData(eastBusUrl),
          getBusData(westBusUrl),
        ]);

      setSouthTrain(southTrainData);
      setNorthTrain(northTrainData);

      setEastBus(eastBusData);
      setWestBus(westBusData);

      // Reset the countdown ONLY after the refresh finishes.
      setRefreshCountdown(60);
    } catch (error: unknown) {
      console.error("Schedule update error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Initial fetch + refresh timer                                            */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    // Fetch immediately when component mounts.
    updateSchedules();

    // Countdown every second.
    const countdownInterval: ReturnType<typeof setInterval> = setInterval(
      () => {
        setRefreshCountdown((current) => {
          if (current <= 1) {
            return 0;
          }

          return current - 1;
        });
      },
      1000,
    );

    return () => {
      clearInterval(countdownInterval);
    };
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
  /* Schedule data                                                            */
  /* ------------------------------------------------------------------------ */

  const southTimes: ScheduleTime[] = southTrain?.nextTrains
    ? southTrain.nextTrains.split(",")
    : [];

  const northTimes: ScheduleTime[] = northTrain?.nextTrains
    ? northTrain.nextTrains.split(",")
    : [];

  const eastTimes: ScheduleTime[] =
    eastBus?.map((bus: BusData): ScheduleTime => bus.nextBusMinutes) ?? [];

  const westTimes: ScheduleTime[] =
    westBus?.map((bus: BusData): ScheduleTime => bus.nextBusMinutes) ?? [];

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                  */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return <div>Loading...</div>;
  }

  /* ------------------------------------------------------------------------ */
  /* UI                                                                       */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="transit-schedule">
      {/* South Train */}
      <section>
        <h2 className="station-south-title">
          {southTrain?.directionText ?? "South"}
        </h2>

        <div className="station-south-times">
          <ScheduleList times={southTimes} />
        </div>
      </section>

      {/* North Train */}
      <section>
        <h2 className="station-north-title">
          {northTrain?.directionText ?? "North"}
        </h2>

        <div className="station-north-times">
          <ScheduleList times={northTimes} />
        </div>
      </section>

      {/* East Bus */}
      <section>
        <h2 className="station-east-title">
          {eastBus?.[0]?.destinationSign ?? "East"}
        </h2>

        <div className="station-east-times">
          <ScheduleList times={eastTimes} />
        </div>
      </section>

      {/* West Bus */}
      <section>
        <h2 className="station-west-title">
          {westBus?.[0]?.destinationSign ?? "West"}
        </h2>

        <div className="station-west-times">
          <ScheduleList times={westTimes} />
        </div>
      </section>

      {/* Refresh countdown */}
      <small>Refreshing in... {refreshCountdown}</small>
    </div>
  );
}
