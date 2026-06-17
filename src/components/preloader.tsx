import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const loadingPhrases = [
  "CO-ORDINATING COURT",
  "DRAFTING SQUAD",
  "EVALUATING REPUTATION",
  "BOOTING ENGINE",
  "UNLOCKING PLAYLEAGUE"
];

export function Preloader({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const phraseIndex = Math.min(
    Math.floor((progress / 100) * loadingPhrases.length),
    loadingPhrases.length - 1
  );

  useEffect(() => {
    // Elegant progressing tick
    let current = 0;
    const interval = setInterval(() => {
      // Increase with organic velocity
      const increment = Math.floor(Math.random() * 4) + 1;
      current = Math.min(current + increment, 100);
      setProgress(current);

      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsDone(true);
          // Wait for curtain animation before completing
          setTimeout(onComplete, 1200);
        }, 500);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          id="playleague-preloader"
          initial={{ opacity: 1 }}
          exit={{
            clipPath: "polygon(0 0, 100% 0, 100% 0, 0 0)",
            transition: { duration: 1, ease: [0.76, 0, 0.24, 1] }
          }}
          className="fixed inset-0 z-[99999] flex flex-col justify-between bg-[#131513] text-[#f2f0ec] p-8 md:p-16 overflow-hidden select-none"
        >
          {/* Noise / Grain Overlay inside Preloader */}
          <div className="absolute inset-0 bg-transparent opacity-[0.035] pointer-events-none" style={{
            backgroundImage: "radial-gradient(circle, #f2f0ec 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }} />

          {/* Top Bar Info */}
          <div className="relative z-10 flex justify-between items-center w-full">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-[#ccff00] flex items-center justify-center">
                <span className="text-[#131513] font-serif text-xs font-bold">P</span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.3em] font-medium text-white/50">
                PLAYLEAGUE CONCEPT VERIFIED
              </span>
            </div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-mono text-[#ccff00]">
              SYS: RECRU-V2.0
            </span>
          </div>

          {/* Center Main Loading Stage */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto">
            <div className="overflow-hidden mb-4">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="block text-[clamp(1rem,3vw,1.5rem)] uppercase tracking-[0.4em] text-[#a1a1a1] font-sans font-medium"
              >
                PREPARING ARENA
              </motion.span>
            </div>

            <div className="h-16 flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={phraseIndex}
                  initial={{ y: 15, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -15, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
                  className="text-lg md:text-xl text-[#3a5f3a] font-serif uppercase tracking-[0.15em] font-normal italic"
                >
                  {loadingPhrases[phraseIndex]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Bar Metrics */}
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-end md:items-center w-full gap-6">
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <div className="text-xs font-mono text-[#a1a1a1] tracking-wide flex items-center gap-2">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ccff00] animate-ping" />
                Durable Cloud Node Connected
              </div>
              <div className="h-[2px] w-48 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#3a5f3a] to-[#ccff00]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Massive editorial percentage indicator */}
            <div className="flex items-baseline font-serif select-none pointer-events-none leading-none">
              <span className="text-[clamp(6rem,16vw,13rem)] font-black tracking-tighter text-[#ccff00] select-none">
                {progress.toString().padStart(3, "0")}
              </span>
              <span className="text-[clamp(2rem,5vw,40px)] font-bold text-[#f2f0ec]/40 ml-1">%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
