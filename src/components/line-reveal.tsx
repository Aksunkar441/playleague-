import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface LineRevealProps {
  className?: string;
  color?: string;
}

export function LineReveal({ className = "", color = "#d4d0c8" }: LineRevealProps) {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;

    const ctx = gsap.context(() => {
      gsap.to(line, {
        scaleX: 1,
        duration: 1.5,
        ease: "power4.inOut",
        scrollTrigger: {
          trigger: line,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    }, line);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={lineRef}
      className={`h-px origin-left ${className}`}
      style={{ backgroundColor: color, transform: "scaleX(0)" }}
    />
  );
}
