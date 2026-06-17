import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [cursorText, setCursorText] = useState("");

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let xp = mouseX;
    let yp = mouseY; // ring position
    let isVisible = false;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Un-hide the cursor elements once the mouse moves
      if (!isVisible) {
        isVisible = true;
        // Snap ring immediately onto the cursor on first motion to prevent sliding-in from top-left
        xp = mouseX;
        yp = mouseY;
        gsap.set(dot, { x: mouseX, y: mouseY, xPercent: -50, yPercent: -50 });
        gsap.set(ring, { x: mouseX, y: mouseY, xPercent: -50, yPercent: -50 });
        gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: "auto" });
      }

      // Exact dot matches coordinate immediately
      gsap.to(dot, {
        x: mouseX,
        y: mouseY,
        xPercent: -50,
        yPercent: -50,
        duration: 0.08,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    // Elastic ring tracking with speed stretch (Direct GSAP tick)
    const ticker = gsap.ticker.add(() => {
      // Interpolate ring position
      const dt = 1 - Math.pow(1 - 0.16, gsap.ticker.deltaRatio());
      xp += (mouseX - xp) * dt;
      yp += (mouseY - yp) * dt;

      // Calculate vector displacement for velocity-based stretching
      const dx = mouseX - xp;
      const dy = mouseY - yp;
      const vel = Math.min(Math.sqrt(dx * dx + dy * dy) * 1.5, 120);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      // Skew ring based on motion velocity
      const scaleX = 1 + vel * 0.0075;
      const scaleY = 1 - vel * 0.005;

      gsap.set(ring, {
        x: xp,
        y: yp,
        xPercent: -50,
        yPercent: -50,
        rotation: angle,
        scaleX: scaleX,
        scaleY: scaleY,
      });

      // Align text near cursor ring if rendered
      const textLabel = textRef.current;
      if (textLabel) {
        gsap.set(textLabel, {
          x: xp,
          y: yp,
          xPercent: -50,
          yPercent: -50,
        });
      }
    });

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Check if current or parent elements request a cursor text badge
      const hoverWithText = target.closest("[data-cursor-text]") as HTMLElement;
      if (hoverWithText) {
        const textValue = hoverWithText.getAttribute("data-cursor-text") || "";
        setCursorText(textValue);
        dot.classList.add("cursor-hide"); // hide center dot
        ring.classList.add("cursor-expand-badge");
      } else {
        const standardHover = target.closest("a, button, [data-cursor-hover]");
        if (standardHover) {
          dot.classList.add("hovering");
          ring.classList.add("hovering");
        }
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const hoverWithText = target.closest("[data-cursor-text]");
      if (hoverWithText) {
        setCursorText("");
        dot.classList.remove("cursor-hide");
        ring.classList.remove("cursor-expand-badge");
      } else {
        const standardHover = target.closest("a, button, [data-cursor-hover]");
        if (standardHover) {
          dot.classList.remove("hovering");
          ring.classList.remove("hovering");
        }
      }
    };

    const onMouseDown = () => {
      gsap.to(ring, { scale: 0.75, borderWidth: "2px", duration: 0.12, ease: "power2.out" });
      gsap.to(dot, { scale: 0.5, duration: 0.12, ease: "power2.out" });
    };

    const onMouseUp = () => {
      gsap.to(ring, { 
        scale: 1, 
        borderWidth: ring.classList.contains("cursor-expand-badge") || ring.classList.contains("hovering") ? "1.5px" : "1px",
        duration: 0.3, 
        ease: "back.out(1.8)" 
      });
      gsap.to(dot, { 
        scale: 1, 
        duration: 0.3,
        ease: "back.out(1.8)"
      });
    };

    // Hide on scroll start to prevent flickering
    const onScroll = () => {
      if (isVisible) {
        isVisible = false;
        gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: "auto" });
      }
    };

    const onMouseLeaveWindow = () => {
      if (isVisible) {
        isVisible = false;
        gsap.to([dot, ring], { opacity: 0, duration: 0.25, overwrite: "auto" });
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onMouseOver);
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("scroll", onScroll);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeaveWindow);

    // Initial silent hide
    gsap.set([dot, ring], { opacity: 0, xPercent: -50, yPercent: -50 });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeaveWindow);
      gsap.ticker.remove(ticker);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="cursor-dot hidden md:block"
        style={{ willChange: "transform" }}
      />
      <div
        ref={ringRef}
        className="cursor-ring-stretchy hidden md:block"
        style={{ transformOrigin: "center center", willChange: "transform" }}
      />
      {cursorText && (
        <div
          ref={textRef}
          className="cursor-text-badge hidden md:flex items-center justify-center font-mono text-[9px] font-bold text-[#ccff00] leading-none uppercase select-none pointer-events-none fixed z-[999999] -translate-x-1/2 -translate-y-1/2"
          style={{ willChange: "transform" }}
        >
          {cursorText}
        </div>
      )}
    </>
  );
}
