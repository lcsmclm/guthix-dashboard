import Image from "next/image";
import Clock from "./components/Clock";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 p-4">
      <main className="font-mono">
        <Clock></Clock>
      </main>
    </div>
  );
}
