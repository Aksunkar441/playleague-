import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Zap, RotateCcw, ShieldAlert, Award } from "lucide-react";
import { PlayerCard } from "./player-card";

export function PackOpening() {
  // States: 'closed', 'opening' (explosion of light), 'revealed'
  const [packState, setPackState] = useState<"closed" | "opening" | "revealed">("closed");

  const startOpening = () => {
    if (packState !== "closed") return;
    setPackState("opening");
    
    // Stage 3 transition: reveal the player card after light explosion completes
    setTimeout(() => {
      setPackState("revealed");
    }, 1000); // 1.0s delay for light explosion duration
  };

  const resetPack = () => {
    setPackState("closed");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] w-full max-w-sm mx-auto relative px-4">
      <AnimatePresence mode="wait">
        {packState === "closed" && (
          <motion.div
            key="closed-pack"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.15, filter: "blur(12px)", opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="relative flex flex-col items-center"
          >
            {/* Ambient Background Aura */}
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#3a5f3a]/30 via-[#ccff00]/10 to-[#5a8f5a]/30 blur-2xl opacity-60 animate-pulse pointer-events-none" />

            {/* Vibrating Pack Card Container */}
            <motion.div
              animate={{ 
                x: [-1, 1, -1.5, 1.5, -1, 1, 0],
                y: [1, -1, 1.5, -1.5, 1, -1, 0],
                rotate: [-0.5, 0.5, -0.2, 0.2, -0.5, 0.5, 0]
              }}
              transition={{
                repeat: Infinity,
                duration: 0.15,
                repeatType: "mirror",
                ease: "linear"
              }}
              onClick={startOpening}
              className="relative w-72 h-[410px] bg-gradient-to-b from-[#152e15] to-[#040804] rounded-3xl p-[3px] shadow-[0_30px_70px_rgba(0,0,0,0.8)] border border-[#3a5f3a]/40 cursor-pointer group overflow-hidden select-none"
            >
              {/* Gold light streaks inside pack */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#ccff00]/5 via-transparent to-[#5a8f5a]/10 pointer-events-none" />
              
              {/* Dynamic rotating sheen */}
              <div className="absolute -inset-[100%] bg-gradient-to-r from-transparent via-[#ccff00]/10 to-transparent rotate-45 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out pointer-events-none" />

              <div className="relative w-full h-full rounded-[calc(1.5rem-2px)] bg-gradient-to-b from-[#0e240e] via-[#050e05] to-[#010301] p-6 flex flex-col justify-between items-center z-10">
                {/* Pack Top Brand Header */}
                <div className="w-full flex justify-between items-center">
                  <span className="text-[10px] font-mono tracking-[0.25em] text-[#ccff00] font-black uppercase">PLAY LEAGUE</span>
                  <Award className="w-4 h-4 text-[#ccff00] animate-pulse" />
                </div>

                {/* Pack Center Core Visual */}
                <div className="flex flex-col items-center text-center my-6 relative">
                  {/* Glowing background circle */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-gradient-to-tr from-[#ccff00] to-[#3a5f3a] rounded-full opacity-10 blur-xl group-hover:scale-125 transition-transform duration-500" />
                  
                  {/* Shield graphic placeholder */}
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#3a5f3a]/40 to-[#ccff00]/30 p-[1px] mb-3 group-hover:rotate-12 transition-transform duration-500">
                    <div className="w-full h-full rounded-2xl bg-[#091509] flex items-center justify-center">
                      <Zap className="w-8 h-8 text-[#ccff00] drop-shadow-[0_0_10px_#ccff00]" />
                    </div>
                  </div>
                  
                  <h3 className="font-fifa text-2xl font-black text-white uppercase italic tracking-wide group-hover:scale-105 transition-transform duration-300">
                    GOLD PACK
                  </h3>
                  <p className="text-[10px] text-[#5a8f5a] font-bold uppercase tracking-widest mt-1">Особый НАБОР</p>
                </div>

                {/* Pack Footer Action */}
                <div className="w-full flex flex-col items-center gap-2 mt-auto">
                  <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#ccff00]/40 to-transparent" />
                  <span className="text-[9px] font-mono tracking-widest text-[#ccff00] font-bold uppercase group-hover:scale-105 transition-all duration-300">
                    Нажми для открытия
                  </span>
                </div>
              </div>

              {/* Shine corners */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#ccff00] m-3 opacity-60" />
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#ccff00] m-3 opacity-60" />
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#ccff00] m-3 opacity-60" />
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#ccff00] m-3 opacity-60" />
            </motion.div>
          </motion.div>
        )}

        {packState === "opening" && (
          <motion.div
            key="opening-flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none"
          >
            {/* Absolute Full Screen & Local Blast Overlay */}
            <motion.div
              initial={{ scale: 0.1, filter: "blur(40px)", opacity: 0.8 }}
              animate={{ 
                scale: [0.8, 2.5, 3.5], 
                filter: ["blur(10px)", "blur(40px)", "blur(120px)"], 
                opacity: [1, 1, 0] 
              }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="absolute w-64 h-64 bg-radial-gradient from-[#ccff00] via-white to-transparent rounded-full z-50 pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(230,255,100,1) 0%, rgba(204,255,0,0.8) 40%, rgba(58,95,58,0) 80%)"
              }}
            />

            {/* Golden particles blowing out */}
            {[...Array(12)].map((_, i) => {
              const angle = (i * 360) / 12;
              const rad = (angle * Math.PI) / 180;
              const dist = 140 + Math.random() * 80;
              const tx = Math.cos(rad) * dist;
              const ty = Math.sin(rad) * dist;
              return (
                <motion.div
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{ x: tx, y: ty, scale: [1, 1.5, 0], opacity: [1, 0.8, 0] }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                  className="absolute w-2 h-2 rounded-full bg-[#ccff00] shadow-[0_0_8px_#ccff00]"
                />
              );
            })}
          </motion.div>
        )}

        {packState === "revealed" && (
          <motion.div
            key="revealed-card"
            initial={{ scale: 0.2, rotateY: 540, opacity: 0 }}
            animate={{ scale: 1, rotateY: 0, opacity: 1 }}
            transition={{ 
              scale: { duration: 0.85, ease: [0.34, 1.56, 0.64, 1] },
              rotateY: { duration: 0.95, ease: "easeOut" },
              opacity: { duration: 0.4 }
            }}
            style={{ perspective: 1200 }}
            className="flex flex-col items-center"
          >
            {/* Magical backing aura */}
            <div className="absolute -inset-10 rounded-[50px] bg-gradient-to-tr from-[#ccff00]/40 via-transparent to-[#3a5f3a]/50 blur-3xl opacity-60 pointer-events-none z-0" />

            {/* Glowing sparkle particles floating behind the newly revealed card */}
            <div className="absolute -inset-2 opacity-50 pointer-events-none">
              <Sparkles className="w-12 h-12 text-[#ccff00] absolute top-10 left-4 animate-bounce" />
              <Sparkles className="w-8 h-8 text-[#ccff00] absolute bottom-12 right-6 animate-pulse" />
            </div>

            {/* The Actual PlayerCard with 3D Mouse Tilt Enabled */}
            <div className="relative z-10">
              <PlayerCard />
            </div>

            {/* Action Bar Beneath Revealed Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.4 }}
              className="mt-6 flex items-center gap-3 z-20"
            >
              <button
                onClick={resetPack}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1a1a1a] text-white hover:text-[#ccff00] hover:bg-[#222] border border-white/10 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Запаковать обратно
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
