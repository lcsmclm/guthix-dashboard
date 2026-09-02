import PiHoleStats from "../../components/PiHoleStats";
import { Metadata } from "next";

import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Zamorak",
};
export default function Zamorak() {
  return (
    <div className="flex flex-col flex-1 p-4">
      <main className="font-mono">
        <div className="flex gap-4">
          <div className="flex gap-4">
            <PiHoleStats />
          </div>
        </div>
        <Navbar />
      </main>
    </div>
  );
}
