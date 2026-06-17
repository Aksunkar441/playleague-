import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ImageRevealProps {
  src: string;
  alt: string;
  className?: string;
  aspectRatio?: string;
  parallax?: boolean;
}

export function ImageReveal({ src, alt, className = "", aspectRatio = "16/9", parallax = true }: ImageRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    const overlay = overlayRef.current;
    if (!container || !img || !overlay) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });

      // Reveal overlay slides away
      tl.to(overlay, {
        scaleY: 0,
        transformOrigin: "top",
        duration: 1.2,
        ease: "power4.inOut",
      });

      // Image scales in
      tl.from(
        img,
        {
          scale: 1.4,
          duration: 1.4,
          ease: "power4.out",
        },
        "-=0.8"
      );

      if (parallax) {
        gsap.to(img, {
          yPercent: -15,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, container);

    return () => {
      ctx.revert();
    };
  }, [parallax]);

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden relative ${className}`}
      style={{ aspectRatio }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="w-full h-full object-cover scale-140"
      />
      <div
        ref={overlayRef}
        className="absolute inset-0 bg-[#f2f0ec] z-10"
      />
    </div>
  );
}
