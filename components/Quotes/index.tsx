"use client";

import { useEffect, useState } from "react";
import quotes from "../../app/data/quotes.json";

export default function Quotes() {
  const len = quotes.length;
  const [quote, setQuote] = useState(quotes[20]);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuote(quotes[Math.floor(Math.random() * len)]);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col flex-5 gap-2">
      {quote.quote && <p className="text-xs">"{quote.quote}"</p>}
      {quote.author && <p className="text-2xs">— {quote.author}</p>}
    </div>
  );
}
