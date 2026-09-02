import Clock from "../components/Clock";
import Quotes from "../components/Quotes";
import PiHoleStats from "../components/PiHoleStats";
import WeatherForecast from "../components/WeatherForecast";
import { Metadata } from "next";

import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Guthix",
};

export default function Home() {
  return (
    <div className="flex flex-col flex-1 p-4">
      <div className="pointer-events-none fixed w-full h-full top-0 left-0 border border-2 z-1"></div>
      <main className="font-mono">
        <div className="flex justify-between gap-6 w-auto">
          <div className="shrink-0">
            <Clock></Clock>
          </div>
          <div className="border p-4 border-dashed px-6 flex items-center">
            <PiHoleStats />
            {/* <Quotes /> */}
          </div>
        </div>

        <div className="flex flex-col mt-4 gap-4">
          <WeatherForecast />
        </div>
        <Navbar />
      </main>
    </div>
  );
}
