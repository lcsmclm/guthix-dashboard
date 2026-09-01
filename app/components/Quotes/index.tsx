"use client";

import { useEffect, useState } from "react";
import quotes from "../../data/quotes.json";

export default function Quotes() {
  const len = quotes.length;
  const [quote, setQuote] = useState(quotes[50]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuote(quotes[Math.floor(Math.random() * len)]);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col flex-3">
      {quote.quote && <p className="text-xl">"{quote.quote}"</p>}
      {quote.author && <p className="text-md">— {quote.author}</p>}
    </div>
  );
}
