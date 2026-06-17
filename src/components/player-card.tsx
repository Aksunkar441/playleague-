import { useRef } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { Shield, Zap, TrendingUp, Award } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";

interface PlayerCardProps {
  ovr?: number;
  name?: string;
  position?: string;
  role?: string;
  stats?: {
    pace: number;
    dribble: number;
    shooting: number;
    defending: number;
    passing: number;
    physical: number;
  };
}

export function PlayerCard({
  ovr = 89,
  name = "К. Дженкинс",
  position = "ST",
  role = "Элитный нападающий",
  stats = {
    pace: 92,
    dribble: 88,
    shooting: 86,
    defending: 45,
    passing: 81,
    physical: 78,
  }
}: PlayerCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-80 h-[460px] rounded-3xl md:cursor-none group"
      data-testid="player-card"
      data-cursor-hover
    >
      {/* Outer glow border */}
      <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-[#3a5f3a] via-[#5a8f5a] to-[#3a5f3a] opacity-60 blur-md group-hover:opacity-100 transition-opacity duration-700" />

      {/* Inner border */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#3a5f3a]/80 via-[#4a7f4a]/40 to-[#2a4f2a]/80 p-[2px]">
        <div
          className="relative w-full h-full rounded-3xl overflow-hidden flex flex-col items-center p-6"
          style={{
            transform: "translateZ(30px)",
            background: "linear-gradient(145deg, #1a3a1a 0%, #0f2f0f 50%, #1a3a1a 100%)",
          }}
        >
          {/* Background pattern */}
          <div className="absolute inset-0 opacity-5">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, #5a8f5a 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
          </div>

          {/* Watermark shield */}
          <div className="absolute top-4 right-4 opacity-10 pointer-events-none">
            <Shield className="w-32 h-32 text-[#5a8f5a]" />
          </div>

          {/* Top header */}
          <div className="w-full flex justify-between items-start mb-2 z-10">
            <div className="flex flex-col items-center">
              <span className="text-4xl font-sans font-black text-[#ccff00] leading-none" style={{ fontFamily: "var(--app-font-fifa)", fontStyle: "italic" }}>
                <AnimatedNumber value={ovr} />
              </span>
              <span className="text-[10px] font-bold text-[#5a8f5a] uppercase tracking-widest">OVR</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 rounded-full bg-[#ccff00] flex items-center justify-center">
                <Zap className="w-4 h-4 text-[#1a1a1a]" fill="currentColor" />
              </div>
              <span className="text-xs font-bold tracking-widest text-[#8a9f8a]">{position}</span>
            </div>
          </div>

          {/* Card ribbon */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12 bg-gradient-to-b from-[#ccff00] to-transparent" />

          {/* Player name area */}
          <div className="text-center mt-2 z-10">
            <h3 className="text-2xl font-black text-white tracking-wider uppercase italic" style={{ fontFamily: "var(--app-font-fifa)" }}>
              {name}
            </h3>
            <p className="text-[10px] text-[#5a8f5a] uppercase tracking-[0.3em] mt-1">{role}</p>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-[#3a5f3a] to-transparent my-3 z-10" />

          {/* Stats Grid */}
          <div className="w-full grid grid-cols-2 gap-x-8 gap-y-2 z-10">
            <Stat label="СКО" value={stats.pace} color="#ccff00" />
            <Stat label="ДРБ" value={stats.dribble} color="#ccff00" />
            <Stat label="УДР" value={stats.shooting} color="#ccff00" />
            <Stat label="ЗЩТ" value={stats.defending} color={stats.defending > 60 ? "#ccff00" : "#8a9f8a"} />
            <Stat label="ПРД" value={stats.passing} color="#ccff00" />
            <Stat label="ФИЗ" value={stats.physical} color="#ccff00" />
          </div>

          {/* Bottom badges */}
          <div className="w-full flex justify-center gap-3 mt-4 z-10">
            <Badge icon={<TrendingUp className="w-3 h-3" />} text="В тренде" />
            <Badge icon={<Award className="w-3 h-3" />} text="Золото" />
            <Badge icon={<Zap className="w-3 h-3" />} text="Молния" />
          </div>

          {/* Shine overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.03] to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-20" />

          {/* Bottom glow line */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#ccff00] to-transparent opacity-30 group-hover:opacity-60 transition-opacity duration-700" />
        </div>
      </div>
    </motion.div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-bold text-[#5a8f5a] uppercase tracking-widest">{label}</span>
      <div className="flex items-center gap-2">
        <div className="w-16 h-1 rounded-full bg-[#2a4f2a] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${value}%`, backgroundColor: color }}
          />
        </div>
        <span className="text-sm font-black text-[#e8e8e8] w-7 text-right">
          <AnimatedNumber value={value} />
        </span>
      </div>
    </div>
  );
}

function Badge({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2a4f2a] border border-[#3a5f3a]/50">
      <span className="text-[#ccff00]">{icon}</span>
      <span className="text-[10px] font-bold text-[#8a9f8a] uppercase tracking-wider">{text}</span>
    </div>
  );
}
