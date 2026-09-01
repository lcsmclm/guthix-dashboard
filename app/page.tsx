import Clock from "./components/Clock";
import Quotes from "./components/Quotes";
import TTCWatch from "./components/TTCWatch";
import GoogleCalendar from "./components/Calendar";
import WeatherForecast from "./components/WeatherForecast";
import PiHoleStats from "./components/PiHoleStats";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 p-4">
      <main className="font-mono">
        <Clock></Clock>
        <Quotes />
        <TTCWatch />
        <PiHoleStats />
        <WeatherForecast />
        <GoogleCalendar />
      </main>
    </div>
  );
}
