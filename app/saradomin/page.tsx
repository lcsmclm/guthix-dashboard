import TTCWatch from "../../components/TTCWatch";
import GoogleCalendar from "../../components/Calendar";
import { Metadata } from "next";

import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Saradomin",
};

export default function saradomin() {
  return (
    <div className="flex flex-col flex-1 p-6">
      <div className="pointer-events-none fixed w-full h-full top-0 left-0 border border-2 z-1"></div>
      <main className="font-mono">
        {/* <TTCWatch /> */}
        {/* <span className="border-b w-full block border-dashed border-stone my-3" /> */}
        <GoogleCalendar />
        <Navbar />
      </main>
    </div>
  );
}
