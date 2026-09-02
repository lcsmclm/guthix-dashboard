"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// 1. Define the routes and their corresponding number keys
const ROUTES = {
  "1": "/",
  "2": "/saradomin",
  "3": "/zamorak",
};

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter(); // Next.js router tool to change pages programmatically

  // 2. Listen for keyboard inputs
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if the pressed key is '1', '2', or '3'
      if (event.key in ROUTES) {
        const targetPath = ROUTES[event.key as keyof typeof ROUTES];
        router.push(targetPath); // Switches the page smoothly
      }
    };

    // Attach the event listener to the window
    window.addEventListener("keydown", handleKeyDown);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  return (
    <nav className="navbar flex flex-col fixed right-0 top-50 bg-background opacity-0 hover:opacity-100">
      <Link
        href="/"
        className={`${pathname === "/" ? "font-bold border" : ""} + "p-3 px-3 text-cetner"`}
      >
        1
      </Link>
      <Link
        href="/saradomin"
        className={`${pathname === "/saradomin" ? "font-bold border" : ""} + "p-3 px-3 text-cetner"`}
      >
        2
      </Link>
      <Link
        href="/zamorak"
        className={`${pathname === "/zamorak" ? "font-bold border" : ""} + "p-3 px-3 text-cetner"`}
      >
        3
      </Link>
    </nav>
  );
}
