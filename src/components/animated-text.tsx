import { useEffect, useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedTextProps {
  text: string;
  className?: string;
  tag?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  stagger?: number;
  duration?: number;
  triggerOnScroll?: boolean;
  splitBy?: "word" | "char" | "line";
}

export function AnimatedText({
  text,
  className = "",
  tag = "h2",
  delay = 0,
  stagger = 0.03,
  duration = 1.2,
  triggerOnScroll = true,
  splitBy = "word",
}: AnimatedTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const split = () => {
    if (splitBy === "word") {
      return text.split(" ").map((word, i) => (
        <span
          key={i}
          className="inline-block overflow-hidden"
          style={{ marginRight: "0.25em" }}
        >
          <span className="reveal-char inline-block">{word}</span>
        </span>
      ));
    }
    if (splitBy === "char") {
      return text.split("").map((char, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <span className="reveal-char inline-block" style={{ whiteSpace: char === " " ? "pre" : "normal" }}>
            {char === " " ? "\u00A0" : char}
          </span>
        </span>
      ));
    }
    return text.split("\n").map((line, i) => (
      <span key={i} className="block overflow-hidden">
        <span className="reveal-char inline-block">{line || "\u00A0"}</span>
      </span>
    ));
  };

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll(".reveal-char");
      // Reset first so text is visible if animation already played
      gsap.set(chars, { y: "0%" });

      if (triggerOnScroll) {
        tlRef.current = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none none",
          },
          delay,
        });
        tlRef.current.from(chars, {
          y: "100%",
          duration,
          stagger,
          ease: "power4.out",
        });
      } else {
        gsap.from(chars, {
          y: "100%",
          duration,
          stagger,
          delay,
          ease: "power4.out",
        });
      }
    }, el);

    return () => {
      ctx.revert();
    };
  }, [delay, stagger, duration, triggerOnScroll]);

  const Tag = tag;

  return (
    <div ref={containerRef} className={className}>
      <Tag className="inline">
        {split()}
      </Tag>
    </div>
  );
}
