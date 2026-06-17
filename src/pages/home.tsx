import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { Navbar } from "@/components/navbar";
import { AnimatedText } from "@/components/animated-text";
import { ImageReveal } from "@/components/image-reveal";
import { LineReveal } from "@/components/line-reveal";
import { Marquee } from "@/components/marquee";
import { ArrowRight, MapPin, Users, BarChart3, Play, ChevronDown, Mail, Database, Copy, Download, Trash2, X, Loader2, Sparkles, Check, Lock, LogOut } from "lucide-react";
import { DemoSection } from "@/components/demo-section";
import { Preloader } from "@/components/preloader";
import { InteractiveCanvas } from "@/components/interactive-canvas";
import { HeroFloatingElements } from "@/components/hero-floating-elements";
import { PackOpening } from "@/components/pack-opening";

gsap.registerPlugin(ScrollTrigger);

// Scroll-to-top on mount
export default function Home() {
  const [loading, setLoading] = useState(true);

  // Email capture states
  const [emailInput, setEmailInput] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Admin / Database viewer states
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [emailsList, setEmailsList] = useState<{ email: string; createdAt: string }[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Admin Verification states
  const [adminPassword, setAdminPassword] = useState(() => {
    return sessionStorage.getItem("admin_password") || "";
  });
  const [isAuthorized, setIsAuthorized] = useState(() => {
    return sessionStorage.getItem("admin_authorized") === "true";
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const formSectionRef = useRef<HTMLDivElement>(null);

  // Auto-open Admin database viewer if ?admin=true or #admin is set in URL query/hash path
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "true" || window.location.hash === "#admin") {
        setAdminPanelOpen(true);
        if (sessionStorage.getItem("admin_authorized") === "true") {
          fetchEmails();
        }
      }
    }
  }, []);



  const scrollToForm = (e: React.MouseEvent) => {
    e.preventDefault();
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Strict email format validation via regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput || !emailRegex.test(emailInput.trim())) {
      setFormError("Пожалуйста, введите корректный адрес электронной почты");
      setFormSuccess(null);
      return;
    }

    setFormLoading(true);
    setFormError(null);
    setFormSuccess(null);

    const emailToRegister = emailInput.trim();
    const googleSheetsUrl = "https://script.google.com/macros/s/AKfycbxnW2ug38OR6DqZggO5tII7-H46R9y9mAKTFpj0P0L286RTtEJX5SdEpg3Bn7oPndwxoA/exec";

    try {
      // 1. Send the email directly to our server-side API (which safely inserts it to Supabase's subscribers table)
      const res = await fetch("/api/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: emailToRegister }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Не удалось сохранить email");
      }

      // 2. Also execute secondary Google Sheets backup under no-cors mode in parallel/background
      try {
        await fetch(googleSheetsUrl, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email: emailToRegister })
        });
      } catch (sheetError) {
        console.warn("Google Sheets backup destination issue:", sheetError);
      }

      setFormSuccess("Спасибо! Мы свяжемся с вами");
      setEmailInput("");
    } catch (err: any) {
      setFormError(err.message || "Ошибка соединения при отправке формы");
    } finally {
      setFormLoading(false);
    }
  };

  const fetchEmails = async (pwdOverride?: string) => {
    const pwd = pwdOverride || adminPassword;
    if (!pwd) {
      setIsAuthorized(false);
      return;
    }

    setAdminLoading(true);
    setAdminError(null);
    try {
      const res = await fetch("/api/emails", {
        headers: {
          "Authorization": `Bearer ${pwd}`
        }
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setIsAuthorized(false);
          sessionStorage.removeItem("admin_authorized");
          throw new Error("Неверный пароль доступа или сессия истекла");
        }
        throw new Error(data.error);
      }
      setEmailsList(data.emails || []);
      setIsAuthorized(true);
    } catch (err: any) {
      setAdminError(err.message || "Не удалось загрузить базу данных emails");
    } finally {
      setAdminLoading(false);
    }
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminPassword) {
      setAuthError("Пароль не может быть пустым");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Неверный пароль");
      }
      setIsAuthorized(true);
      sessionStorage.setItem("admin_password", adminPassword);
      sessionStorage.setItem("admin_authorized", "true");
      fetchEmails(adminPassword);
    } catch (err: any) {
      setAuthError(err.message || "Неверный пароль");
      setIsAuthorized(false);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = () => {
    setIsAuthorized(false);
    setAdminPassword("");
    setEmailsList([]);
    sessionStorage.removeItem("admin_password");
    sessionStorage.removeItem("admin_authorized");
  };

  const clearAllEmails = async () => {
    if (!confirm("Вы уверены, что хотите БЕЗВОЗВРАТНО ОЧИСТИТЬ всю базу данных emails участников?")) {
      return;
    }
    setAdminLoading(true);
    try {
      const res = await fetch("/api/emails/clear", { 
        method: "POST",
        headers: {
          "Authorization": `Bearer ${adminPassword}`
        }
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      setEmailsList([]);
    } catch (err: any) {
      setAdminError(err.message || "Не удалось очистить базу данных");
    } finally {
      setAdminLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const exportToCSV = () => {
    if (emailsList.length === 0) return;
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Email,Created At\n"
      + emailsList.map(e => `"${e.email}","${e.createdAt}"`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `playleague_emails_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const heroRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading) return;

    window.scrollTo(0, 0);

    // Stats counter animation
    const statItems = statsRef.current?.querySelectorAll(".stat-number");
    if (statItems) {
      statItems.forEach((item) => {
        const target = parseInt(item.getAttribute("data-target") || "0", 10);
        gsap.to(item, {
          innerText: target,
          duration: 2.5,
          ease: "power2.out",
          snap: { innerText: 1 },
          scrollTrigger: {
            trigger: item,
            start: "top 90%",
          },
        });
      });
    }

    // Parallax for hero image
    const heroImg = heroRef.current?.querySelector(".hero-bg-img");
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: 20,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (
          t.vars.trigger === heroRef.current ||
          t.vars.trigger === statsRef.current
        ) {
          t.kill();
        }
      });
    };
  }, [loading]);

  // Hero entrance animation runs once preloader finishes loading
  useEffect(() => {
    if (loading) return;

    // Refresh ScrollTrigger to recalculate trigger positions after DOM has settled from preloader
    const refreshTimer1 = setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 250);

    const refreshTimer2 = setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 1500);

    // Reset scroll indicator
    const heroTl = gsap.timeline({ delay: 0.2 });
    heroTl
      .from(".hero-title-line", {
        y: 120,
        opacity: 0,
        duration: 1.25,
        stagger: 0.18,
        ease: "power4.out",
      })
      .from(".hero-subtitle", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power4.out",
      }, "-=0.6")
      .from(".hero-cta", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power4.out",
      }, "-=0.5")
      .from(".hero-scroll", {
        opacity: 0,
        duration: 1,
        ease: "power2.out",
      }, "-=0.3");

    // Scroll indicator bounce
    gsap.to(".hero-scroll", {
      y: 12,
      duration: 1.5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });

    return () => {
      clearTimeout(refreshTimer1);
      clearTimeout(refreshTimer2);
    };
  }, [loading]);

  return (
    <>
      <Preloader onComplete={() => setLoading(false)} />
      <div className="min-h-screen bg-[#f2f0ec] text-[#1a1a1a] grain-overlay">
        <Navbar />

        <main>
          {/* ============ HERO ============ */}
          <section
            ref={heroRef}
            className="relative min-h-[100dvh] flex flex-col items-center justify-center overflow-hidden pt-24 pb-20 lg:pb-12 px-6 md:px-12"
          >
            {/* Background subtle texture */}
            <div className="absolute inset-0 bg-[#f2f0ec]" />
            <div className="absolute inset-0 opacity-[0.03]" style={{
              backgroundImage: "radial-gradient(circle, #1a1a1a 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }} />

            {/* Interactive tactical coordinate canvas behind hero text */}
            <InteractiveCanvas />

            {/* 3D Parallax floating widgets */}
            <HeroFloatingElements />

          {/* Hero image as background */}
          <div className="hero-bg-img absolute inset-0 overflow-hidden">
            <div className="absolute bottom-0 right-0 w-[60%] h-[80%] opacity-[0.08]">
              <div
                className="w-full h-full"
                style={{
                  background: "radial-gradient(ellipse at bottom right, #3a5f3a 0%, transparent 60%)",
                }}
              />
            </div>
          </div>

          <div className="relative z-10 w-full max-w-[1400px] mx-auto flex flex-col items-center text-center">
            {/* Eyebrow */}
            <div className="hero-subtitle mb-6 md:mb-8">
              <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full border border-[#d4d0c8] text-[#666] text-xs font-medium uppercase tracking-[0.2em]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3a5f3a] animate-pulse" />
                Улицы зовут тебя
              </span>
            </div>

            {/* Main Title Container with Max-Width to prevent layering / overlapping with floating side cards */}
            <div className="w-full max-w-[780px] mx-auto px-4 flex flex-col items-center">
              <div className="overflow-hidden">
                <h1 className="hero-title-line text-[clamp(2rem,6vw,3.6rem)] font-fifa uppercase font-black leading-[1.0] tracking-tight text-[#1a1a1a]">
                  Твой город. Твоя лига.
                </h1>
              </div>
              <div className="overflow-hidden mt-3 max-w-[640px] mx-auto">
                <h1 className="hero-title-line hero-tagline-style text-[clamp(1.2rem,3.8vw,2.2rem)] font-fifa uppercase font-black leading-[1.1] tracking-tight text-[#3a5f3a] italic">
                  Играй. Расти. Становись легендой своего района.
                </h1>
              </div>
            </div>

            {/* Subtitle */}
            <div className="hero-subtitle mt-8 md:mt-12 max-w-xl mx-auto">
              <p className="text-lg md:text-xl font-sans font-normal text-[#666] leading-relaxed">
                Где уличный футбол становится настоящим. Организуй игры, собирай статистику, строй репутацию — шаг за шагом, матч за матчем.
              </p>
            </div>

            {/* CTA */}
            <div className="hero-cta mt-10 md:mt-14">
              <button
                onClick={scrollToForm}
                className="group inline-flex items-center gap-3 px-8 py-4 bg-[#3a5f3a] text-white rounded-full font-semibold text-sm uppercase tracking-wider hover:bg-[#2a4f2a] transition-all duration-500 cursor-pointer"
                data-cursor-text="ИГРАТЬ"
                data-testid="button-hero-cta"
              >
                Создать карточку
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </button>
            </div>
          </div>

          {/* Scroll indicator */}
          <div ref={scrollIndicatorRef} className="hero-scroll absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-[#999]">
            <span className="text-[10px] uppercase tracking-[0.3em] font-medium">Листай</span>
            <ChevronDown className="w-4 h-4" />
          </div>
        </section>

        {/* ============ DEMO SECTION ============ */}
        <DemoSection />

        {/* ============ MARQUEE DIVIDER ============ */}
        <div className="py-16 border-y border-[#d4d0c8]">
          <Marquee
            items={["PlayLeague", "Football", "Basketball", "Tennis", "Running", "Volleyball", "Skate", "Street Workout", "Rugby"]}
            speed={40}
          />
        </div>

        {/* ============ THE CONCEPT / CARD SECTION ============ */}
        <section id="concept" className="py-32 md:py-48 px-6 md:px-12">
          <div className="max-w-[1400px] mx-auto">
            {/* Section Header */}
            <div className="mb-20 md:mb-32">
              <AnimatedText
                text="Талант есть у многих."
                tag="h2"
                className="concept-header1 text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#1a1a1a]"
                splitBy="word"
                triggerOnScroll={true}
              />
              <AnimatedText
                text="Шанс — не у всех."
                tag="h2"
                className="concept-header2 text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#3a5f3a] italic"
                splitBy="word"
                triggerOnScroll={true}
                delay={0.2}
              />
            </div>

            <div className="grid lg:grid-cols-2 gap-16 md:gap-24 items-center">
              {/* Left: Card Pack Opening */}
              <div className="flex justify-center lg:justify-start w-full">
                <PackOpening />
              </div>

              {/* Right: Content */}
              <div className="space-y-8">
                <AnimatedText
                  text="Большинство игроков никогда не узнают насколько они хороши на самом деле. Не потому что не хватило таланта. А потому что система никогда не давала честного шанса."
                  tag="p"
                  className="text-xl md:text-2xl font-sans font-medium text-[#1a1a1a] leading-relaxed"
                  splitBy="word"
                  triggerOnScroll={true}
                />

                <LineReveal className="max-w-md" />

                <AnimatedText
                  text="PlayLeague создан для тех кто хочет наконец узнать ответ. Здесь нет академий, нет связей, нет нужных людей. Есть только ты, мяч и честная статистика которая говорит правду."
                  tag="p"
                  className="text-lg md:text-xl font-sans font-normal text-[#444] leading-relaxed"
                  splitBy="word"
                  triggerOnScroll={true}
                  delay={0.1}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============ HOW IT WORKS ============ */}
        <section id="card" className="py-16 md:py-24 lg:py-48 bg-[#1a1a1a] text-[#f2f0ec] overflow-hidden">
          <div className="max-w-[1400px] mx-auto px-6 md:px-12">
            {/* Section Header */}
            <div className="mb-10 md:mb-14 lg:mb-28">
              <AnimatedText
                text="Три шага до твоей карточки"
                tag="h2"
                className="text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#f2f0ec]"
                splitBy="word"
                triggerOnScroll={true}
              />
            </div>

            {/* Steps */}
            <div ref={howItWorksRef} className="grid md:grid-cols-3 gap-6 lg:gap-8">
              {[
                {
                  step: "01",
                  title: "Создай профиль",
                  desc: "Укажи имя, позицию и город. Это твой цифровой паспорт игрока — первый шаг к тому чтобы тебя увидели.",
                },
                {
                  step: "02",
                  title: "Играй и фиксируй",
                  desc: "После каждого матча записывай голы, пасы, результат. Другие игроки подтверждают — всё честно. Каждая игра добавляет что-то к твоей истории.",
                },
                {
                  step: "03",
                  title: "Расти в рейтинге",
                  desc: "Твоя карточка меняется с каждым матчем. Показатели растут, рейтинг обновляется, репутация строится. Без блата. Без случайностей. Только игра.",
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, ease: [0.215, 0.61, 0.355, 1], delay: i * 0.15 }}
                  whileHover={{ y: -6, scale: 1.015 }}
                  className="step-card relative group p-5 sm:p-6 lg:p-10 rounded-2xl bg-[#222]/50 border border-[#333] hover:border-[#3a5f3a] transition-all duration-300 flex flex-col justify-between overflow-hidden"
                >
                  {/* Subtle hover gradient background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#3a5f3a]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative z-10">
                    {/* Step number */}
                    <div className="flex items-center gap-3 mb-4 lg:mb-6">
                      <span className="text-2xl sm:text-3xl lg:text-4xl font-fifa font-black text-[#3a5f3a]/50 leading-none group-hover:text-[#ccff00] transition-colors duration-500">
                        {item.step}
                      </span>
                      <div className="h-px flex-1 bg-gradient-to-r from-[#3a5f3a]/30 to-transparent" />
                    </div>

                    <h3 className="text-base sm:text-lg lg:text-2xl font-fifa font-black uppercase text-[#f2f0ec] mb-2.5 lg:mb-4 leading-tight group-hover:text-white transition-colors duration-300">
                      {item.title}
                    </h3>
                    
                    <p className="text-[#999] leading-relaxed font-sans text-xs lg:text-base opacity-90">
                      {item.desc}
                    </p>
                  </div>

                  {/* Dynamic interactive elements depending on step, scaled for mobile */}
                  {i === 0 && (
                    <div className="relative z-10 mt-4 lg:mt-6 pt-3 lg:pt-4 border-t border-[#333]/50 flex flex-col gap-2 text-[10px] sm:text-xs font-mono text-[#666]">
                      <div className="flex items-center justify-between">
                        <span>ЦИФРОВОЙ ПАСПОРТ:</span>
                        <span className="text-[#aaa]">УЛИЦЫ РФ</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>СТАТУС:</span>
                        <span className="flex items-center gap-1 text-[#ccff00]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#ccff00] animate-pulse" />
                          АКТИВНЫЙ ПРОФИЛЬ
                        </span>
                      </div>
                    </div>
                  )}

                  {i === 1 && (
                    <div className="relative z-10 mt-4 lg:mt-6 pt-3 lg:pt-4 border-t border-[#333]/50 flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono">
                        <span className="text-[#666]">ПОДТВЕРЖДЕНО ДРУЗЬЯМИ:</span>
                        <span className="text-[#ccff00] font-sans font-semibold">100% ЧЕСТНО</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2 overflow-hidden">
                          {["ФРВ", "ЦПП", "ЗАЩ", "ВРТ"].map((p, idx) => (
                            <div key={idx} className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-[#1a1a1a] bg-[#3a5f3a] flex items-center justify-center text-[7px] sm:text-[8px] font-bold text-white uppercase tracking-wider">
                              {p}
                            </div>
                          ))}
                        </div>
                        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-dashed border-[#555] bg-transparent flex items-center justify-center text-[9px] sm:text-[10px] text-[#666] animate-pulse leading-none">
                          +
                        </div>
                      </div>
                    </div>
                  )}

                  {i === 2 && (
                    <div className="relative z-10 mt-4 lg:mt-6 pt-3 lg:pt-4 border-t border-[#333]/50 flex flex-col gap-2">
                      <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono">
                        <span className="text-[#666]">РЕСУРС РЕЙТИНГА:</span>
                        <span className="text-[#ccff00] font-semibold">БЕЗ БЛАТА</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 bg-[#2a2a2a]/30 rounded-lg p-2 border border-[#333]/30 text-[9px] sm:text-[10px] font-mono">
                        <div className="text-[#888]">РЕЙТИНГ: <span className="text-white">+1 OVR</span></div>
                        <div className="text-[#888]">ОПЫТ: <span className="text-[#ccff00]">+250</span></div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ SPORTS SECTION ============ */}
        <section id="sports" className="py-32 md:py-48 px-6 md:px-12">
          <div className="max-w-[1400px] mx-auto">
            {/* Section Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-20 md:mb-32 gap-8">
              <div>
                <AnimatedText
                  text="Любая Игра."
                  tag="h2"
                  className="sports-header1 text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#1a1a1a]"
                  splitBy="word"
                  triggerOnScroll={true}
                />
                <AnimatedText
                  text="Любой Корт."
                  tag="h2"
                  className="sports-header2 text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#3a5f3a] italic"
                  splitBy="word"
                  triggerOnScroll={true}
                  delay={0.15}
                />
              </div>
              <AnimatedText
                text="Футбол и баскетбол на уличных кортах города. Если в это играют во дворах, значит это есть в PlayLeague."
                tag="p"
                className="text-lg font-sans font-normal text-[#666] leading-relaxed max-w-md"
                splitBy="word"
                triggerOnScroll={true}
              />
            </div>

            {/* Sports Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-6 max-w-3xl mx-auto px-4">
              {[
                {
                  name: "Футбол",
                  color: "#3d7a3d",
                  image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop"
                },
                {
                  name: "Баскетбол",
                  color: "#e66a15",
                  image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600&auto=format&fit=crop"
                },
              ].map((sport, i) => (
                <div
                  key={sport.name}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#1a1a1a] md:cursor-none"
                  data-cursor-hover
                >
                  {/* Background Image */}
                  <img
                    src={sport.name === "Футбол" ? "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?q=80&w=600&auto=format&fit=crop" : sport.image}
                    alt={sport.name}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover transition-all duration-700 scale-100 group-hover:scale-105 filter brightness-[0.85] contrast-[1.0] group-hover:brightness-[0.95]"
                  />

                  {/* Hover color tint overlay (subtle mixed reflection) */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-700 pointer-events-none mix-blend-color"
                    style={{ backgroundColor: sport.color }}
                  />

                  {/* High contrast legibility gradient: dark only at the bottom/top, completely clear in the middle */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent pointer-events-none" />

                  {/* Content */}
                  <div className="absolute inset-0 flex flex-col justify-between p-4 xs:p-5 sm:p-6 z-10">
                    <span className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.2em] text-[#ddd] group-hover:text-white/80 transition-colors duration-500">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl font-fifa uppercase font-black tracking-wide text-[#f2f0ec] group-hover:text-[#ccff00] transition-colors duration-500 break-words line-clamp-2 leading-none">
                      {sport.name}
                    </span>
                  </div>
                  {/* Hover arrow */}
                  <div className="absolute top-4 right-4 xs:top-5 xs:right-5 sm:top-6 sm:right-6 w-6 h-6 sm:w-8 sm:h-8 rounded-full border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:border-white/50 transition-all duration-500">
                    <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#f2f0ec] group-hover:text-[#ccff00] transition-colors duration-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ MARQUEE DIVIDER 2 ============ */}
        <div className="py-16 border-y border-[#d4d0c8] bg-[#1a1a1a]">
          <Marquee
            items={["Каждый игрок", "Каждый мяч", "Каждый корт", "Каждая мечта", "Каждая лига", "Каждый удар"]}
            speed={35}
          />
        </div>

        {/* ============ COMMUNITY / STATS ============ */}
        <section id="community" ref={statsRef} className="py-32 md:py-48 px-6 md:px-12">
          <div className="max-w-[1400px] mx-auto">
            {/* Section Header */}
            <div className="mb-20 md:mb-32 text-center">
              <AnimatedText
                text="Наше Движение"
                tag="h2"
                className="community-header text-[clamp(2.5rem,8vw,7rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#1a1a1a]"
                splitBy="word"
                triggerOnScroll={true}
              />
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-3 gap-12 md:gap-16">
              {[
                { val: 14029, suffix: "", label: "Активных атлетов" },
                { val: 850, suffix: "+", label: "Проводящихся лиг" },
                { val: 240, suffix: "К", label: "Сыгранных матчей" },
              ].map((stat, i) => (
                <div key={i} className="text-center group">
                  <div className="text-[clamp(3rem,8vw,6rem)] font-fifa font-black text-[#1a1a1a] leading-none">
                    <span className="stat-number" data-target={stat.val}>0</span>
                    <span className="text-[#3a5f3a]">{stat.suffix}</span>
                  </div>
                  <div className="h-px w-16 bg-[#d4d0c8] mx-auto my-6 group-hover:w-24 group-hover:bg-[#3a5f3a] transition-all duration-500" />
                  <div className="text-sm font-medium uppercase tracking-[0.2em] text-[#666]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ EDITORIAL IMAGE + TEXT ============ */}
        <section className="py-0 px-0">
          <div className="grid lg:grid-cols-2">
            <div className="relative min-h-[450px] sm:min-h-[500px] lg:min-h-[700px] flex items-center justify-center p-6 sm:p-10 lg:p-12 overflow-hidden bg-[#2a4a2a]">
              <div className="text-[#f2f0ec] max-w-md">
                <AnimatedText
                  text="Лучшие моменты на поле заслуживают того чтобы их помнили."
                  tag="h2"
                  className="section7-header text-[clamp(2rem,5vw,4rem)] font-fifa uppercase font-black leading-[1.1] tracking-tight text-[#f2f0ec]"
                  splitBy="line"
                  triggerOnScroll={true}
                />
                <div className="mt-6 md:mt-8">
                  <p className="text-sm sm:text-base md:text-lg font-sans font-normal text-[#aaa] leading-relaxed">
                    Есть игры которые остаются с тобой навсегда. Тот гол. Тот матч. Те люди рядом.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative min-h-[450px] sm:min-h-[500px] lg:min-h-[700px] flex items-center justify-center p-6 sm:p-10 lg:p-12 overflow-hidden bg-[#e8e4dc]">
              <div className="max-w-md">
                <p className="text-sm sm:text-base md:text-lg font-sans font-normal text-[#666] leading-relaxed mb-6 md:mb-8">
                  PlayLeague сохраняет всё это — статистику, историю, имена тех с кем играл. Чтобы через десять лет ты мог открыть карточку и вспомнить с чего всё начиналось.
                </p>
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center gap-3 px-6 sm:px-8 py-3.5 sm:py-4 bg-[#3a5f3a] text-white rounded-full font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-[#2a4f2a] transition-all duration-500 cursor-pointer"
                  data-cursor-hover
                  data-testid="button-learn-more"
                >
                  Создать карточку
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ============ CTA / JOIN ============ */}
        <section id="join" ref={formSectionRef} className="py-24 md:py-36 px-6 md:px-12 bg-[#161616] text-[#f2f0ec] border-t border-white/5 relative overflow-hidden">
          {/* Subtle field markings for atmospheric flair */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#3a5f3a]/5 to-transparent pointer-events-none" />

          <div className="max-w-[720px] mx-auto text-center relative z-10">
            <AnimatedText
              text="Готов узнать"
              tag="h2"
              className="text-[clamp(1.8rem,5.5vw,4.2rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#f2f0ec]"
              splitBy="word"
              triggerOnScroll={true}
            />
            <AnimatedText
              text="на что ты способен?"
              tag="h2"
              className="join-header2 text-[clamp(1.8rem,5.5vw,4.2rem)] font-fifa uppercase font-black leading-[0.95] tracking-tight text-[#3a5f3a] italic"
              splitBy="word"
              triggerOnScroll={true}
              delay={0.15}
            />

            <AnimatedText
              text="Присоединяйся к бете. Создай карточку. Начни строить свою историю — прямо сейчас, с первой игры."
              tag="p"
              className="mt-6 md:mt-8 text-lg md:text-xl font-sans font-normal text-[#888] leading-relaxed max-w-2xl mx-auto"
              splitBy="word"
              triggerOnScroll={true}
              delay={0.3}
            />

            {/* Custom Google Sheets Subscription Form */}
            <div className="mt-12 max-w-lg mx-auto bg-[#1a1a1a]/85 border border-white/10 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#3a5f3a] to-transparent pointer-events-none" />
              
              <form onSubmit={handleEmailSubmit} className="relative z-10 space-y-4">
                <div className="relative group/form">
                  <div className="flex flex-col sm:flex-row gap-3 p-1.5 bg-[#222] rounded-xl sm:rounded-full border border-white/10 focus-within:border-[#3a5f3a]/80 transition-all duration-300 shadow-xl">
                    <div className="flex-1 flex items-center gap-3 px-4 py-2 sm:py-0">
                      <Mail className="w-5 h-5 text-gray-500 group-focus-within/form:text-[#3a5f3a] transition-colors" />
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder="Введите ваш email для беты"
                        disabled={formLoading}
                        required
                        className="w-full bg-transparent border-none text-white placeholder-gray-500 focus:outline-none text-sm xs:text-base font-sans"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={formLoading}
                      className="px-8 py-3.5 sm:py-3 bg-[#3a5f3a] hover:bg-[#4a7f4a] active:scale-[0.98] text-white font-semibold text-xs sm:text-sm uppercase tracking-wider rounded-lg sm:rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                      data-cursor-hover
                    >
                      {formLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Отправка...</span>
                        </span>
                      ) : (
                        <>
                          Вступить
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {/* Status feedback */}
              {formSuccess && (
                <div className="mt-4 p-4 rounded-xl bg-[#324d32]/30 border border-[#3a5f3a]/40 text-emerald-400 text-sm font-semibold flex items-center gap-3 animate-fade-in relative z-10 text-left">
                  <Check className="w-5 h-5 flex-shrink-0 text-emerald-400 bg-emerald-950/50 p-1 rounded-full" />
                  <span>{formSuccess}</span>
                </div>
              )}
              {formError && (
                <div className="mt-4 p-4 rounded-xl bg-red-950/20 border border-red-500/30 text-red-400 text-sm font-medium flex items-center gap-3 animate-fade-in relative z-10 text-left">
                  <X className="w-5 h-5 flex-shrink-0 text-red-400 bg-red-950/50 p-1 rounded-full" />
                  <span>{formError}</span>
                </div>
              )}

              <p className="mt-6 text-[10px] sm:text-xs text-[#555] uppercase tracking-[0.25em] font-semibold relative z-10">
                Бесплатно. Для всех. Навсегда.
              </p>
            </div>
          </div>
        </section>

        {/* ============ FOOTER ============ */}
        <footer className="py-16 px-6 md:px-12 border-t border-[#d4d0c8] bg-[#f2f0ec]">
          <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#3a5f3a] flex items-center justify-center">
                <span className="text-white font-serif text-sm font-bold">P</span>
              </div>
              <span className="text-lg font-semibold tracking-tight text-[#1a1a1a] uppercase">
                PlayLeague
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 text-sm text-[#999]">
              <a href="#" className="hover:text-[#1a1a1a] transition-colors duration-300" data-cursor-hover>Конфиденциальность</a>
              <a href="#" className="hover:text-[#1a1a1a] transition-colors duration-300" data-cursor-hover>Условия</a>
              <a href="#" className="hover:text-[#1a1a1a] transition-colors duration-300" data-cursor-hover>Контакты</a>
            </div>
             <p 
              onClick={() => { setAdminPanelOpen(true); fetchEmails(); }}
              className="text-xs text-[#999] hover:text-[#3a5f3a] uppercase tracking-[0.2em] transition-colors duration-300 cursor-pointer"
              title="Панель администратора"
              data-cursor-hover
            >
              &copy; 2025 PlayLeague
            </p>
          </div>
        </footer>

        {/* ============ ADMIN EMAIL LIST MODAL ============ */}
        {adminPanelOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setAdminPanelOpen(false)}
            />

            {/* Modal Body */}
            <div className="relative bg-white text-[#1a1a1a] rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl border border-gray-100 overflow-hidden animate-fade-in z-10 font-sans">
              
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#3a5f3a]/10 flex items-center justify-center text-[#3a5f3a]">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tight">
                      Список раннего доступа
                    </h3>
                    <p className="text-xs text-gray-500 font-medium">
                      {isAuthorized ? `Всего зарегистрировано: ${emailsList.length} пользователей` : "Подтвердите доступ"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isAuthorized && (
                    <button 
                      onClick={handleAdminLogout}
                      title="Заблокировать базу"
                      className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                  <button 
                    onClick={() => setAdminPanelOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-white">
                {!isAuthorized ? (
                  <form onSubmit={handleVerifyPassword} className="max-w-md mx-auto py-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-gray-900 uppercase tracking-tight mb-2">
                      Доступ ограничен
                    </h3>
                    <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                      Для просмотра сохраненных email-адресов участников введите пароль администратора. Рекомендуем настроить `ADMIN_PASSWORD` в настройках секретов AI Studio.
                    </p>
                    
                    <div className="space-y-4 text-left">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 pl-1">
                          Пароль администратора
                        </label>
                        <input
                          type="password"
                          value={adminPassword}
                          onChange={(e) => {
                            setAdminPassword(e.target.value);
                            setAuthError(null);
                          }}
                          placeholder="Пароль доступа (по умолчанию: playleague2025)"
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#3a5f3a]/30 focus:border-[#3a5f3a] transition-all font-mono"
                          required
                        />
                      </div>

                      {authError && (
                        <p className="text-xs text-red-500 font-semibold bg-red-50 border border-red-100 px-3 py-2 rounded-lg flex items-center gap-2">
                          <X className="w-4 h-4" />
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authLoading}
                        className="w-full py-3.5 bg-[#3a5f3a] hover:bg-[#4a7f4a] active:scale-[0.98] text-white font-semibold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {authLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            Подтвердить пароль
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : adminLoading ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <Loader2 className="w-8 h-8 text-[#3a5f3a] animate-spin" />
                    <span className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
                      Загрузка базы данных...
                    </span>
                  </div>
                ) : adminError ? (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm flex items-center gap-2">
                    <X className="w-5 h-5 flex-shrink-0" />
                    <span>{adminError}</span>
                  </div>
                ) : emailsList.length === 0 ? (
                  <div className="text-center py-16 border-2 border-dashed border-gray-100 rounded-xl">
                    <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-900 font-bold mb-1 uppercase text-sm tracking-wide">
                      База данных пуста
                    </p>
                    <p className="text-xs text-gray-500">
                      Здесь появятся emails зрителей, когда они оставят заявку на бета-тест.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Actions Panel */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                        Список адресов электронной почты
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={exportToCSV}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Экспорт CSV
                        </button>
                        <button
                          onClick={clearAllEmails}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Очистить базу
                        </button>
                      </div>
                    </div>

                    {/* Table / List */}
                    <div className="max-h-[40vh] overflow-y-auto divide-y divide-gray-50 border border-gray-100 rounded-xl bg-[#fafafa]">
                      {emailsList.map((record, index) => (
                        <div key={index} className="px-4 py-3.5 flex items-center justify-between hover:bg-white transition-colors group">
                          <div className="flex flex-col">
                            <span className="font-semibold text-gray-950 text-sm group-hover:text-[#3a5f3a] transition-colors font-mono">
                              {record.email}
                            </span>
                            <span className="text-[10px] text-gray-400 mt-1">
                              Дата регистрации: {new Date(record.createdAt).toLocaleString("ru-RU")}
                            </span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(record.email, index)}
                            className="p-1 px-2.5 rounded-lg border border-gray-100 hover:border-gray-300 bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-900 text-xs font-medium flex items-center gap-1 hover:shadow-sm transition-all"
                            title="Копировать в буфер"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                <span className="text-emerald-600 text-[10px]">Копирован!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span className="text-[10px]">Копировать</span>
                              </>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>База сохраняется на сервере в реальном времени.</span>
                <span className="font-medium text-[#3a5f3a] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> PlayLeague Beta Dashboard
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
    </>
  );
}
