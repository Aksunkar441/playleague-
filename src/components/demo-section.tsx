import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, User, MapPin, Trophy, CreditCard, Coins, Zap, Shield, ArrowUpRight, TrendingUp, Award, Users } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";

const AUTO_ADVANCE_MS = 4000;

/* ============ STEP DATA ============ */
const steps = [
  {
    id: 1,
    num: "01",
    icon: <User className="w-5 h-5" />,
    title: "Создай свой профиль",
    subtitle: "Укажи свое имя, позицию, город и начальные показатели.",
    mockup: ProfileMockup,
  },
  {
    id: 2,
    num: "02",
    icon: <MapPin className="w-5 h-5" />,
    title: "Организуй матч",
    subtitle: "Отметь площадку на карте, выбери дату, формат и отправь приглашения.",
    mockup: MatchFormMockup,
  },
  {
    id: 3,
    num: "03",
    icon: <Trophy className="w-5 h-5" />,
    title: "Играй и отслеживай вживую",
    subtitle: "Счет, время, голы и голевые передачи фиксируются в реальном времени.",
    mockup: ScoreboardMockup,
  },
  {
    id: 4,
    num: "04",
    icon: <CreditCard className="w-5 h-5" />,
    title: "Прокачивай карту",
    subtitle: "Твоя цифровая карта игрока развивается с каждым сыгранным матчем.",
    mockup: CardUpgradeMockup,
  },
  {
    id: 5,
    num: "05",
    icon: <Coins className="w-5 h-5" />,
    title: "Получай реальные награды",
    subtitle: "Бонусы за организацию матчей, вознаграждения за ранг и рефералы.",
    mockup: EarningsMockup,
  },
];

/* ============ MAIN SECTION ============ */
export function DemoSection() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const progressRef = useRef<number | null>(null);

  const startTimer = useCallback(() => {
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min((elapsed / AUTO_ADVANCE_MS) * 100, 100);
      setProgress(pct);
      if (pct < 100) {
        progressRef.current = requestAnimationFrame(tick);
      } else {
        setCurrentStep((prev) => (prev + 1) % steps.length);
      }
    };
    progressRef.current = requestAnimationFrame(tick);
  }, []);

  const stopTimer = useCallback(() => {
    if (progressRef.current) {
      cancelAnimationFrame(progressRef.current);
      progressRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isPaused) {
      setProgress(0);
      startTimer();
    }
    return () => stopTimer();
  }, [currentStep, isPaused, startTimer, stopTimer]);

  const goTo = (idx: number) => {
    stopTimer();
    setProgress(0);
    setCurrentStep(idx);
  };

  const goPrev = () => goTo((currentStep - 1 + steps.length) % steps.length);
  const goNext = () => goTo((currentStep + 1) % steps.length);

  const CurrentMockup = steps[currentStep].mockup;

  return (
    <section
      id="demo"
      className="py-8 md:py-16 lg:py-40 px-6 md:px-12 bg-[#f2f0ec]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="mb-4 md:mb-6 lg:mb-16">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#999] mb-2">
            Путь
          </p>
          <h2 className="text-[clamp(2.5rem,7vw,6rem)] font-fifa uppercase font-normal leading-[0.95] tracking-tight text-[#1a1a1a]">
            Как это работает
          </h2>
        </div>

        {/* Progress line */}
        <div className="mb-4 md:mb-6 lg:mb-10 h-px bg-[#d4d0c8] w-full relative overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-full bg-[#3a5f3a]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Two-column layout */}
        <div className="grid lg:grid-cols-[1fr_1fr] gap-4 md:gap-6 lg:gap-20 items-center">

          {/* LEFT — step list container */}
          <div>
            {/* Desktop step list: hidden on mobile/tablet */}
            <div className="hidden lg:flex flex-col gap-0">
              {steps.map((step, i) => {
                const isActive = i === currentStep;
                const isPast = i < currentStep;
                return (
                  <button
                    key={step.id}
                    onClick={() => goTo(i)}
                    data-cursor-hover
                    className="group text-left w-full focus:outline-none"
                  >
                    <div
                      className={`flex items-start gap-4 py-3 md:py-5 border-b border-[#d4d0c8] transition-all duration-500 ${
                        isActive ? "opacity-100" : "opacity-40 hover:opacity-70"
                      }`}
                    >
                      {/* Step indicator */}
                      <div className="flex flex-col items-center shrink-0 pt-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 text-sm font-bold ${
                            isActive
                              ? "bg-[#3a5f3a] text-white shadow-lg shadow-[#3a5f3a]/30"
                              : isPast
                              ? "bg-[#3a5f3a]/20 text-[#3a5f3a]"
                              : "bg-[#e8e4dc] text-[#999]"
                          }`}
                        >
                          {isPast ? (
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            <span className="text-[10px] font-semibold tracking-wider">{step.num}</span>
                          )}
                        </div>
                        {i < steps.length - 1 && (
                          <div
                            className={`w-px flex-1 mt-2 min-h-[20px] transition-all duration-700 ${
                              isPast ? "bg-[#3a5f3a]/40" : "bg-[#d4d0c8]"
                            }`}
                            style={{ minHeight: 20 }}
                          />
                        )}
                      </div>

                      {/* Text */}
                      <div className="flex-1 min-w-0 pb-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`transition-colors duration-500 ${
                              isActive ? "text-[#3a5f3a]" : "text-[#aaa]"
                            }`}
                          >
                            {step.icon}
                          </span>
                          <h3
                            className={`text-base md:text-lg font-semibold leading-snug transition-colors duration-500 ${
                              isActive ? "text-[#1a1a1a]" : "text-[#555]"
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                        <p
                          className={`text-sm leading-relaxed transition-all duration-500 ${
                            isActive ? "text-[#666] max-h-20 opacity-100" : "text-[#999] max-h-0 overflow-hidden opacity-0"
                          }`}
                        >
                          {step.subtitle}
                        </p>
                        {/* Active step progress bar */}
                        {isActive && (
                          <div className="mt-3 h-0.5 bg-[#d4d0c8] w-full relative overflow-hidden rounded-full font-sans">
                            <motion.div
                              className="absolute top-0 left-0 h-full bg-[#3a5f3a] rounded-full"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Nav controls */}
              <div className="flex items-center gap-3 mt-6">
                <button
                  onClick={goPrev}
                  className="w-10 h-10 rounded-full border border-[#d4d0c8] flex items-center justify-center text-[#666] hover:border-[#3a5f3a] hover:text-[#3a5f3a] transition-all duration-300"
                  data-cursor-hover
                  data-testid="button-demo-prev"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={goNext}
                  className="w-10 h-10 rounded-full border border-[#d4d0c8] flex items-center justify-center text-[#666] hover:border-[#3a5f3a] hover:text-[#3a5f3a] transition-all duration-300"
                  data-cursor-hover
                  data-testid="button-demo-next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5 ml-2">
                  {steps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        i === currentStep ? "bg-[#3a5f3a] w-6" : "bg-[#d4d0c8] w-1.5 hover:bg-[#999]"
                      }`}
                      data-cursor-hover
                      data-testid={`dot-demo-${i}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[#999] ml-auto tabular-nums">
                  {String(currentStep + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Mobile / Tablet step list: visible only on <lg */}
            <div className="flex lg:hidden flex-col gap-3">
              {/* Horizontal tab indicator selectors */}
              <div className="flex items-center justify-between gap-1 border-b border-[#d4d0c8]/70 pb-3">
                {steps.map((step, i) => {
                  const isActive = i === currentStep;
                  const isPast = i < currentStep;
                  return (
                    <button
                      key={step.id}
                      onClick={() => goTo(i)}
                      className="flex flex-col items-center gap-1 flex-1 relative py-1 focus:outline-none"
                      data-cursor-hover
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 text-xs font-bold ${
                          isActive
                            ? "bg-[#3a5f3a] text-white shadow-md shadow-[#3a5f3a]/25"
                            : isPast
                            ? "bg-[#3a5f3a]/15 text-[#3a5f3a]"
                            : "bg-[#e8e4dc] text-[#888]"
                        }`}
                      >
                        {isPast ? (
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          step.num
                        )}
                      </div>
                      <div
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 transition-all duration-300 ${
                          isActive ? "bg-[#3a5f3a] scale-100" : "bg-transparent scale-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Active step details block */}
              <div className="bg-white/40 backdrop-blur-sm rounded-2xl p-4 border border-[#e8w4dc]">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[#3a5f3a]">{steps[currentStep].icon}</span>
                  <h3 className="text-sm font-semibold text-[#1a1a1a]">
                    {steps[currentStep].title}
                  </h3>
                </div>
                <p className="text-xs text-[#666] leading-relaxed">
                  {steps[currentStep].subtitle}
                </p>

                {/* Progress bar overlay */}
                <div className="mt-3.5 h-0.5 bg-[#d4d0c8]/60 w-full relative overflow-hidden rounded-full">
                  <motion.div
                    className="absolute top-0 left-0 h-full bg-[#3a5f3a] rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Navigation controls for Mobile/Tablet */}
              <div className="flex items-center gap-2.5 mt-1">
                <button
                  onClick={goPrev}
                  className="w-9 h-9 rounded-full border border-[#d4d0c8] flex items-center justify-center text-[#666] hover:border-[#3a5f3a] hover:text-[#3a5f3a] active:bg-[#e8e4dc] transition-all duration-200"
                  data-cursor-hover
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={goNext}
                  className="w-9 h-9 rounded-full border border-[#d4d0c8] flex items-center justify-center text-[#666] hover:border-[#3a5f3a] hover:text-[#3a5f3a] active:bg-[#e8e4dc] transition-all duration-200"
                  data-cursor-hover
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1 ml-1.5">
                  {steps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => goTo(i)}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        i === currentStep ? "bg-[#3a5f3a] w-5" : "bg-[#d4d0c8] w-1"
                      }`}
                      data-cursor-hover
                    />
                  ))}
                </div>
                <span className="text-[10px] font-semibold text-[#888] ml-auto tabular-nums">
                  {currentStep + 1} / {steps.length}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT — mockup card */}
          <div className="flex items-center justify-center py-2 lg:py-0 h-[465px] xs:h-[480px] sm:h-[510px] md:h-[520px] lg:h-[530px] w-full max-w-[285px] min-[375px]:max-w-[325px] sm:max-w-[360px] md:max-w-[400px] lg:max-w-[420px] mx-auto shrink-0 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
                className="w-full h-full absolute inset-0 flex items-center justify-center"
              >
                <div className="w-full h-full">
                  <CurrentMockup />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============ PREMIUM CARD WRAPPER ============ */
function PremiumCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative w-full h-full rounded-3xl group"
    >
      {/* Outer glow */}
      <div className="absolute -inset-[2px] rounded-3xl bg-gradient-to-br from-[#3a5f3a] via-[#5a8f5a] to-[#3a5f3a] opacity-50 blur-md group-hover:opacity-90 transition-opacity duration-700 pointer-events-none" />

      {/* Card body */}
      <div className="relative rounded-3xl p-[2px] bg-gradient-to-br from-[#3a5f3a]/80 via-[#4a7f4a]/40 to-[#2a4f2a]/80 h-full">
        <div
          className="relative rounded-[calc(1.5rem-2px)] overflow-hidden p-4 sm:p-5 md:p-6 h-full flex flex-col justify-between"
          style={{
            background: "linear-gradient(145deg, #1a3a1a 0%, #0f2f0f 50%, #1a3a1a 100%)",
          }}
        >
          {/* Pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.04] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(circle, #5a8f5a 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {/* Shield watermark */}
          <div className="absolute top-3 right-3 opacity-[0.08] pointer-events-none">
            <Shield className="w-28 h-28 text-[#5a8f5a]" />
          </div>

          {/* Shine */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/[0.03] to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-20" />

          {/* Bottom glow line */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#ccff00] to-transparent opacity-30 group-hover:opacity-70 transition-opacity duration-700 pointer-events-none" />

          {/* Content */}
          <div className="relative z-10 h-full flex flex-col justify-between">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ MOCKUP: PROFILE ============ */
function ProfileMockup() {
  return (
    <PremiumCard>
      <div className="flex-1 flex flex-col justify-start">
        <div className="flex items-center gap-3 mb-3 md:mb-4">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[#ccff00] to-[#5a8f5a] flex items-center justify-center shadow-lg shadow-[#ccff00]/20 shrink-0">
            <span className="text-[#1a3a1a] text-lg md:text-xl font-fifa font-bold">К</span>
          </div>
          <div>
            <h3 className="text-sm md:text-base font-semibold text-white leading-tight">К. Дженкинс</h3>
            <p className="text-[9px] md:text-[10px] text-[#5a8f5a] uppercase tracking-wider font-bold">Элитный нападающий</p>
          </div>
          <div className="ml-auto flex flex-col items-center gap-0.5 md:gap-1 shrink-0">
            <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#ccff00] flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 md:w-4 md:h-4 text-[#1a3a1a]" fill="currentColor" />
            </div>
            <span className="text-[9px] md:text-[10px] font-bold tracking-widest text-[#8a9f8a]">ФРВ</span>
          </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#3a5f3a] to-transparent mb-3" />

        <div className="space-y-2 md:space-y-2.5">
          <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Город</p>
            <p className="text-xs md:text-sm font-medium text-[#e8e8e8]">Лондон, Великобритания</p>
          </div>
          <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Позиция</p>
            <p className="text-xs md:text-sm font-medium text-[#e8e8e8]">Нападающий (ФРВ)</p>
          </div>
          <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-1">Основные показатели</p>
            <div className="flex gap-1.5 md:gap-2 flex-wrap">
              {["СКО 82", "УДР 76", "ДРБ 80"].map(s => (
                <div key={s} className="px-2 md:px-2.5 py-0.5 md:py-1 rounded-full bg-[#ccff00]/10 text-[8px] md:text-[9px] font-bold text-[#ccff00] uppercase tracking-wider">{s}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button className="w-full mt-3 md:mt-4 py-2 md:py-2.5 bg-gradient-to-r from-[#3a5f3a] to-[#5a8f5a] text-white rounded-xl font-semibold text-xs md:text-sm tracking-wider transition-all duration-500 shrink-0">
        Создать профиль
      </button>
    </PremiumCard>
  );
}

/* ============ MOCKUP: MATCH FORM ============ */
function MatchFormMockup() {
  return (
    <PremiumCard>
      <div className="flex-1 flex flex-col justify-start">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <div>
            <h3 className="text-sm md:text-base font-semibold text-white leading-tight">Создать матч</h3>
            <p className="text-[9px] md:text-[10px] text-[#5a8f5a] uppercase tracking-wider font-bold">Запланируй свою следующую игру</p>
          </div>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#ccff00]/10 flex items-center justify-center text-[#ccff00] shrink-0">
            <MapPin className="w-4 h-4 md:w-5 md:h-5" />
          </div>
        </div>

        <div className="space-y-2 md:space-y-2.5">
          <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Площадка</p>
            <p className="text-xs md:text-sm font-medium text-[#e8e8e8]">Хакни Марши, Поле 3</p>
            <div className="flex items-center gap-1 mt-0.5 text-[#ccff00]">
              <MapPin className="w-3 h-3" />
              <span className="text-[8px] md:text-[9px] font-bold">Восточный Лондон, 1.2 км</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
              <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Дата</p>
              <p className="text-xs md:text-sm font-medium text-[#e8e8e8]">Суб, 14 июня</p>
            </div>
            <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
              <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Формат</p>
              <p className="text-xs md:text-sm font-medium text-[#e8e8e8]">5 на 5</p>
            </div>
          </div>

          <div className="p-2 md:p-2.5 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-1">Участники</p>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1.5 md:-space-x-2">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-gradient-to-br from-[#3a5f3a] to-[#5a8f5a] border-2 border-[#1a3a1a] flex items-center justify-center text-[7px] md:text-[8px] text-white font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
                <div className="w-6 h-6 md:w-7 md:h-7 rounded-full bg-[#3a5f3a]/30 border-2 border-[#1a3a1a] flex items-center justify-center text-[7px] md:text-[8px] text-[#ccff00] font-bold">+2</div>
              </div>
              <span className="text-2xs md:text-xs text-[#8a9f8a] font-bold">6 / 10</span>
            </div>
          </div>
        </div>
      </div>

      <button className="w-full mt-3 md:mt-4 py-2 md:py-2.5 bg-gradient-to-r from-[#3a5f3a] to-[#5a8f5a] text-white rounded-xl font-semibold text-xs md:text-sm tracking-wider transition-all duration-500 shrink-0">
        Опубликовать матч
      </button>
    </PremiumCard>
  );
}

/* ============ MOCKUP: SCOREBOARD ============ */
function ScoreboardMockup() {
  return (
    <PremiumCard>
      <div className="flex-1 flex flex-col justify-start">
        <div className="flex items-center justify-between mb-2 md:mb-3">
          <div className="flex items-center gap-1.5 md:gap-2">
            <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[9px] md:text-[10px] text-white font-medium tracking-wider uppercase">Матч Live</span>
          </div>
          <span className="text-[9px] md:text-[10px] text-[#ccff00] font-bold tracking-wider font-mono">88:32</span>
        </div>

        <div className="flex items-center justify-between py-1.5 md:py-2.5 mb-3">
          <div className="text-center flex-1">
            <div className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-[#3a5f3a] to-[#5a8f5a] mx-auto mb-1 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[#3a5f3a]/30">A</div>
            <p className="text-[8px] md:text-[9px] text-[#8a9f8a] tracking-wider font-bold uppercase">Команда А</p>
          </div>
          <div className="px-2 md:px-3">
            <div className="text-2xl md:text-3xl font-fifa font-bold text-white tracking-tight">3 <span className="text-[#ccff00]">:</span> 2</div>
          </div>
          <div className="text-center flex-1">
            <div className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-[#8B4513] to-[#a0522d] mx-auto mb-1 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-[#8B4513]/30">Б</div>
            <p className="text-[8px] md:text-[9px] text-[#8a9f8a] tracking-wider font-bold uppercase">Команда Б</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 mb-3">
          {[["Голы", "2", "#ccff00"], ["Передачи", "1", "#ccff00"], ["Касания", "47", "white"]].map(([label, val, color]) => (
            <div key={label} className="bg-[#1a3a1a]/60 rounded-xl p-2 text-center border border-[#3a5f3a]/20">
              <p className="text-[7.5px] md:text-[8.5px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">{label}</p>
              <p className="text-sm md:text-base font-bold" style={{ color }}>{val}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1.5 mt-3 pt-2.5 border-t border-[#3a5f3a]/20 shrink-0">
        {[["87:12", "Гол — К. Дженкинс"], ["72:05", "Пас — К. Дженкинс"]].map(([time, event]) => (
          <div key={time} className="flex items-center gap-2 text-[10.5px] md:text-xs">
            <span className="text-[#5a8f5a] font-mono font-bold text-[8.5px] md:text-[9.5px]">{time}</span>
            <span className="w-1 md:w-1.2 h-1 md:h-1.2 rounded-full bg-[#ccff00] shrink-0" />
            <span className="text-[#aaa] truncate">{event}</span>
          </div>
        ))}
      </div>
    </PremiumCard>
  );
}

/* ============ MOCKUP: CARD UPGRADE ============ */
function CardUpgradeMockup() {
  const [pace, setPace] = useState(78);
  const [shooting, setShooting] = useState(72);
  const [dribbling, setDribbling] = useState(75);
  const [passing, setPassing] = useState(70);

  const calculateOvr = () => {
    return Math.round((pace + shooting + dribbling + passing) / 4);
  };

  const currentOvr = calculateOvr();

  const statList = [
    { label: "СКО (Скорость)", value: pace, setter: setPace },
    { label: "УДР (Удары)", value: shooting, setter: setShooting },
    { label: "ДРБ (Дриблинг)", value: dribbling, setter: setDribbling },
    { label: "ПРД (Передачи)", value: passing, setter: setPassing },
  ];

  return (
    <PremiumCard>
      <div className="flex-1 flex flex-col justify-start">
        <div className="flex items-center justify-between mb-2 md:mb-3">
          <div className="text-center">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5">Базовый</p>
            <div className="text-lg md:text-xl font-bold text-[#666] font-fifa italic">73 OVR</div>
          </div>
          <div className="flex items-center justify-center w-7 h-7 md:w-9 h-9 rounded-full bg-[#ccff00]/10">
            <ArrowUpRight className="w-3.5 h-3.5 md:w-4.5 h-4.5 text-[#ccff00] animate-bounce" />
          </div>
          <div className="text-center">
            <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-widest font-bold mb-0.5 font-black">Новый Рейтинг</p>
            <div className="text-lg md:text-xl font-black text-[#ccff00] font-fifa italic text-right">
              <AnimatedNumber value={currentOvr} /> OVR
            </div>
          </div>
        </div>

        <div className="w-full h-px bg-gradient-to-r from-transparent via-[#3a5f3a] to-transparent mb-2" />

        {/* Interactive sliders */}
        <div className="space-y-2 md:space-y-2.5">
          {statList.map((stat) => (
            <div key={stat.label} className="group/stat">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-[8.5px] md:text-[9.5px] text-[#a0c0a0] uppercase tracking-widest font-bold group-hover/stat:text-[#ccff00] transition-colors duration-300">
                  {stat.label}
                </span>
                <span className="text-[10px] md:text-xs font-black text-[#ccff00] tabular-nums bg-[#ccff00]/10 px-1.5 py-0.5 rounded-full border border-[#ccff00]/20">
                  <AnimatedNumber value={stat.value} />
                </span>
              </div>
              
              {/* Range slider */}
              <div className="flex items-center">
                <input
                  type="range"
                  min="40"
                  max="99"
                  value={stat.value}
                  onChange={(e) => stat.setter(parseInt(e.target.value, 10))}
                  className="w-full h-1 bg-[#142d14] rounded-full appearance-none cursor-pointer accent-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]/40 transition-all"
                  style={{
                    background: `linear-gradient(to right, #ccff00 0%, #ccff00 ${((stat.value - 40) / 59) * 100}%, #142d14 ${((stat.value - 40) / 59) * 100}%, #142d14 100%)`
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-1.5 mt-3 pt-2.5 border-t border-[#3a5f3a]/20 shrink-0">
        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30">
          <TrendingUp className="w-2.5 h-2.5 text-[#ccff00]" />
          <span className="text-[8px] font-bold text-[#ccff00] uppercase tracking-wider">Калькулятор OVR</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-[#3a5f3a]/20 border border-[#3a5f3a]/30">
          <Award className="w-2.5 h-2.5 text-[#5a8f5a]" />
          <span className="text-[8px] font-bold text-[#5a8f5a] uppercase tracking-wider">Прогресс Карты</span>
        </div>
      </div>
    </PremiumCard>
  );
}

/* ============ MOCKUP: EARNINGS ============ */
function EarningsMockup() {
  return (
    <PremiumCard>
      <div className="flex-1 flex flex-col justify-start">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm md:text-base font-semibold text-white leading-tight">Твои награды</h3>
            <p className="text-[9px] md:text-[10px] text-[#5a8f5a] uppercase tracking-wider font-bold">В этом месяце</p>
          </div>
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#ccff00]/10 flex items-center justify-center text-[#ccff00]">
            <Coins className="w-4 h-4 md:w-5 md:h-5" />
          </div>
        </div>

        <div className="space-y-1.5 md:space-y-2">
          {[
            { icon: <Coins className="w-3.5 h-3.5" />, iconBg: "#ccff00", label: "Комиссия за матч", sub: "За организацию матча", val: "$12.50", valColor: "#ccff00" },
            { icon: <CreditCard className="w-3.5 h-3.5" />, iconBg: "#c4a35a", label: "Ранговый бонус", sub: "Награда золотого ранга", val: "$25.00", valColor: "#c4a35a" },
            { icon: <Users className="w-3.5 h-3.5" />, iconBg: "#a0522d", label: "Реферальные бонусы", sub: "Присоединилось 3 друга", val: "$15.00", valColor: "#a0522d" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 md:gap-3 p-2 rounded-xl bg-[#1a3a1a]/60 border border-[#3a5f3a]/20">
              <div className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: `${item.iconBg}15`, color: item.iconBg }}>
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#e8e8e8] leading-tight truncate">{item.label}</p>
                <p className="text-[8px] md:text-[9px] text-[#5a8f5a] uppercase tracking-wider font-bold mt-0.5">{item.sub}</p>
              </div>
              <span className="text-xs md:text-sm font-bold shrink-0" style={{ color: item.valColor }}>{item.val}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-2 border-t border-[#3a5f3a]/20 flex items-center justify-between shrink-0">
        <span className="text-xs md:text-sm font-medium text-[#8a9f8a]">Итого</span>
        <span className="text-lg md:text-xl font-bold text-[#ccff00]">$52.50</span>
      </div>
    </PremiumCard>
  );
}
