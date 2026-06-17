import { useEffect, useRef } from "react";

interface MarqueeProps {
  items: string[];
  className?: string;
  speed?: number;
  separator?: string;
}

export function Marquee({ items, className = "", speed = 30, separator = "\u00A0\u2014\u00A0" }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const text = items.join(separator);

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div
        ref={trackRef}
        className="inline-flex animate-marquee"
        style={{ animationDuration: `${speed}s` }}
      >
        <span className="inline-flex items-center text-5xl md:text-7xl lg:text-8xl font-serif font-normal text-[#1a1a1a]/10 tracking-tight">
          {text}{separator}
        </span>
        <span className="inline-flex items-center text-5xl md:text-7xl lg:text-8xl font-serif font-normal text-[#1a1a1a]/10 tracking-tight">
          {text}{separator}
        </span>
      </div>
    </div>
  );
}
