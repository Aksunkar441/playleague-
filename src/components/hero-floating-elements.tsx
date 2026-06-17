import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { Shield, Sparkles, MapPin, Users, Calendar } from "lucide-react";

// ======= CARD 1: DRAFT SCOUTING REPORT (Top-Left) =======
export function LiveScoutingCard() {
  return (
    <>
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#ccff00] animate-pulse" />
          <span className="text-[9px] font-mono tracking-[0.2em] text-white/40 uppercase">ЖИВОЙ СКАУТИНГ</span>
        </div>
        <Sparkles className="w-3.5 h-3.5 text-[#ccff00]" />
      </div>
      <h4 className="font-fifa text-xl leading-tight mb-2 italic text-[#ccff00] uppercase font-black">Драфт Восток</h4>
      <div className="space-y-2 mt-4 text-[11px] font-sans text-white/70">
        <div className="flex justify-between items-center py-1 border-b border-white/5">
          <span className="flex items-center gap-1.5"><Users className="w-3 h-3 text-[#3a5f3a]" /> К. Дженкинс</span>
          <span className="font-bold text-[#ccff00]">ФРВ (OVR 89)</span>
        </div>
        <div className="flex justify-between items-center py-1 border-b border-white/5">
          <span className="flex items-center gap-1.5"><Users className="w-3 h-3 text-[#3a5f3a]" /> М. Питерс</span>
          <span className="font-bold text-white/60">ВРТ (OVR 78)</span>
        </div>
        <div className="flex justify-between items-center py-1">
          <span className="flex items-center gap-1.5"><Users className="w-3 h-3 text-[#3a5f3a]" /> Дж. Ли</span>
          <span className="font-bold text-[#ccff00]">ЦПП (OVR 84)</span>
        </div>
      </div>
    </>
  );
}

// ======= CARD 2: PITCH LOCATION WIDGET (Bottom-Left) =======
export function ActivePitchCard() {
  return (
    <>
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[#3a5f3a]/10 flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4 text-[#3a5f3a]" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[8px] font-mono uppercase tracking-widest text-[#999] block mb-0.5">АКТИВНЫЙ КОРТ</span>
          <h4 className="font-fifa text-xl text-[#1a1a1a] uppercase font-black leading-tight mb-1 truncate">Арена Хакни</h4>
          <span className="text-[10px] text-[#666] flex items-center gap-1 mt-1 font-sans">
            <Calendar className="w-3.5 h-3.5 text-[#3a5f3a]" /> Воскресенье 17:30
          </span>
        </div>
      </div>
      <div className="mt-3.5 h-[3px] bg-[#3a5f3a]/10 rounded-full overflow-hidden">
        <div className="h-full bg-[#3a5f3a] w-[75%]" />
      </div>
      <div className="flex justify-between items-center mt-3 text-[10px] text-[#999] font-sans">
        <span>Формат 5 на 5</span>
        <span className="text-[#3a5f3a] font-bold">8 Участников</span>
      </div>
    </>
  );
}

// ======= CARD 3: ELITE PLAYERS ATHLETE TROPHY BADGE (Top-Right) =======
export function VerifiedEliteCard() {
  return (
    <>
      <div className="flex justify-between items-start mb-4">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ccff00] to-[#5a8f5a] p-[1px] shrink-0">
          <div className="w-full h-full rounded-2xl bg-[#0d160d] flex items-center justify-center">
            <Shield className="w-4 h-4 text-[#ccff00]" />
          </div>
        </div>
        <div className="px-2.5 py-0.5 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/20 text-[8px] font-mono text-[#ccff00] uppercase tracking-wider">
          ЗОЛОТОЙ РАНГ
        </div>
      </div>
      <h3 className="font-fifa text-lg xs:text-xl tracking-wide leading-tight italic text-white mb-2 uppercase font-black break-words">Верифицированная Элита</h3>
      <p className="text-[11px] leading-relaxed text-white/50 font-sans">
        Твой общий рейтинг OVR входит в топ-5% лучших активных спортсменов на городских площадках в этом сезоне.
      </p>
    </>
  );
}

// ======= PARALLAX ABSOLUTE WIDGETS (DESKTOP MODE) =======
export function HeroFloatingElements() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Springs for silky smooth lag interpolation
  const springX = useSpring(x, { stiffness: 60, damping: 20 });
  const springY = useSpring(y, { stiffness: 60, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse positions between -0.5 and 0.5
      const normX = e.clientX / window.innerWidth - 0.5;
      const normY = e.clientY / window.innerHeight - 0.5;
      x.set(normX);
      y.set(normY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [x, y]);

  // Different translation factors for true multi-layered parallax
  const x1 = useTransform(springX, [-0.5, 0.5], [-35, 35]);
  const y1 = useTransform(springY, [-0.5, 0.5], [-35, 35]);

  const x2 = useTransform(springX, [-0.5, 0.5], [45, -45]);
  const y2 = useTransform(springY, [-0.5, 0.5], [45, -45]);

  const x3 = useTransform(springX, [-0.5, 0.5], [-20, 20]);
  const y3 = useTransform(springY, [-0.5, 0.5], [20, -20]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden hidden lg:block">
      {/* CARD 1: DRAFT SCOUTING REPORT (Top-Left) */}
      <motion.div
        style={{ x: x1, y: y1 }}
        transition={{ type: "spring", stiffness: 100 }}
        className="absolute top-[20%] left-[4%] xl:left-[6%] w-[260px] bg-[#1a1a1a]/95 text-white/90 p-5 rounded-2xl border border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.4)] backdrop-blur-md pointer-events-auto md:cursor-none select-none"
        data-cursor-text="ТЯНИ ДРАФТ"
        whileHover={{ scale: 1.05, rotate: -2, zIndex: 30 }}
      >
        <LiveScoutingCard />
      </motion.div>

      {/* CARD 2: PITCH LOCATION WIDGET (Bottom-Left) */}
      <motion.div
        style={{ x: x2, y: y2 }}
        className="absolute bottom-[22%] left-[4%] xl:left-[8%] w-[240px] bg-[#fdfcfb] text-[#1a1a1a] p-5 rounded-2xl border border-[#e4e0d7] shadow-[0_30px_60px_rgba(58,95,58,0.1)] pointer-events-auto md:cursor-none select-none"
        data-cursor-text="ИССЛЕДУЙ"
        whileHover={{ scale: 1.05, rotate: 2, zIndex: 30 }}
      >
        <ActivePitchCard />
      </motion.div>

      {/* CARD 3: ELITE PLAYERS ATHLETE TROPHY BADGE (Top-Right) */}
      <motion.div
        style={{ x: x3, y: y3 }}
        className="absolute top-[18%] right-[4%] xl:right-[5%] w-[230px] bg-gradient-to-br from-[#1c2e1c] to-[#0d160d] text-[#f2f0ec] p-5 rounded-2xl border border-[#3a5f3a]/30 shadow-[0_30px_60px_rgba(0,0,0,0.5)] pointer-events-auto md:cursor-none select-none"
        data-cursor-text="ЗОЛОТОЙ РАНГ"
        whileHover={{ scale: 1.05, rotate: 1, zIndex: 30 }}
      >
        <VerifiedEliteCard />
      </motion.div>
    </div>
  );
}

// ======= FLOW-BASED ADAPTIVE LIVE ACTIVITY HUB (MOBILE & TABLET MODE) =======
export function HeroLiveHub() {
  return (
    <div className="w-full mt-16 lg:hidden max-w-[1000px] mx-auto px-4 relative z-20">
      {/* Live Hub Eyebrow */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </div>
          <span className="text-[10px] tracking-[0.25em] font-mono text-[#3a5f3a] font-black uppercase">ИНФО-ХАБ АРЕНЫ</span>
        </div>
        <div className="text-[9px] tracking-wider font-mono text-[#666] uppercase font-semibold">
          ЛИСТАЙ ДЛЯ ПРОСМОТРА • Активно сейчас
        </div>
      </div>

      {/* Cards Scroll Container (Mobile-scrollable with native momentum, Tablet-grid layout) */}
      <div className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto md:overflow-x-visible pb-6 md:pb-0 scrollbar-none snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
        
        {/* Card 1 */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.05 }}
          whileTap={{ scale: 0.98 }}
          className="w-[260px] xs:w-[280px] md:w-auto shrink-0 snap-center bg-[#1a1a1a] text-[#f2f0ec] p-5 rounded-2xl border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.25)] select-none cursor-pointer"
        >
          <LiveScoutingCard />
        </motion.div>

        {/* Card 2 */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          whileTap={{ scale: 0.98 }}
          className="w-[260px] xs:w-[280px] md:w-auto shrink-0 snap-center bg-[#fdfcfb] text-[#1a1a1a] p-5 rounded-2xl border border-[#e4e0d7] shadow-[0_15px_35px_rgba(58,95,58,0.06)] select-none cursor-pointer"
        >
          <ActivePitchCard />
        </motion.div>

        {/* Card 3 */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          whileTap={{ scale: 0.98 }}
          className="w-[260px] xs:w-[280px] md:w-auto shrink-0 snap-center bg-gradient-to-br from-[#1c2e1c] to-[#0d160d] text-[#f2f0ec] p-5 rounded-2xl border border-[#3a5f3a]/30 shadow-[0_15px_35px_rgba(0,0,0,0.3)] select-none cursor-pointer"
        >
          <VerifiedEliteCard />
        </motion.div>

      </div>
    </div>
  );
}
