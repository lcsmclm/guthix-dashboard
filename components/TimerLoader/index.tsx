"use client";

import { useEffect, useState } from "react";

type TimerLoaderProps = {
  time: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
};

export default function TimerLoader({
  time,
  size = 24,
  strokeWidth = 2,
  className = "",
}: TimerLoaderProps) {
  const [running, setRunning] = useState(false);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    // Start at 0%, then trigger the CSS transition.
    setRunning(false);

    const frame = requestAnimationFrame(() => {
      setRunning(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [time]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      style={{ transform: "rotate(-90deg)" }}
    >
      {/* Background */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.15}
        strokeWidth={strokeWidth}
      />

      {/* Progress */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={running ? 0 : circumference}
        style={{
          transition: `stroke-dashoffset ${time}ms linear`,
        }}
      />
    </svg>
  );
}
