import Clock from "../components/Clock";
import Quotes from "../components/Quotes";
import PiHoleStats from "../components/PiHoleStats";
import WeatherForecast from "../components/WeatherForecast";
import TTCWatch from "@/components/TTCWatch";
import Calendar from "@/components/Calendar";
import { Metadata } from "next";

import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Guthix",
};

export default function Home() {
  return (
    <div className="flex flex-col flex-1 p-4">
      <div className="pointer-events-none fixed w-full h-full top-0 left-0 border border-2 z-1"></div>
      <main className="flex flex-col gap-4">
        <div className="flex gap-4 pl-6 pt-6">
          <div className="flex-grow grow-1 max-w-[700px] flex-grow-1">
            <div className="flex justify-between gap-6 w-full">
              <div className="shrink-0">
                <Clock></Clock>
              </div>
              {/* <div className="border p-4 border-dashed px-6 flex items-center">
                <PiHoleStats />
                <Quotes /> 
              </div> */}
            </div>

            <div className="flex flex-col mt-4 gap-2">
              <WeatherForecast />
            </div>
          </div>
          <span className="border-l flex-grow-0 w-1 flex-shrink-1 h-auto block border-dashed border-stone " />
          <div className="max-w-[380px]">
            <TTCWatch />
          </div>
        </div>
        <span className="border-b w-full block border-dashed border-stone" />
        <Calendar />
        <Navbar />
      </main>
    </div>
  );
}
