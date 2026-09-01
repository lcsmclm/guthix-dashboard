"use client";

import { useEffect, useState } from "react";
export default function Clock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const time = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const date = now.toLocaleDateString([], {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex flex-col flex-3">
      <p className="text-xl">{date}</p>
      {time && (
        <h1
          className="
            text-[4rem]
            mt-2
            leading-none
            text-[var(--background)]
            [text-shadow:-1px_-1px_0_var(--accent),1px_-1px_0_var(--accent),-1px_1px_0_var(--accent),1px_1px_0_var(--accent)]
            "
        >
          {time}
        </h1>
      )}
    </div>
  );
}
