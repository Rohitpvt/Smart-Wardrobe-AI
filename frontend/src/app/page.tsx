"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useCurrentUser } from "@/hooks/use-current-user";
import { m } from "framer-motion";
import { useCountUp } from "@/lib/animations";

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const count = useCountUp(value);
  return (
    <>
      {count}
      {suffix}
    </>
  );
}

const TICKER_ITEMS = [
  "Wardrobe Intelligence",
  "Daily AI Stylist",
  "Style Memory Engine",
  "Bring Your Own Key",
];

export default function LandingPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { data: user, isLoading } = useCurrentUser(isLoaded && Boolean(isSignedIn));
  const isAuthenticated = !isLoaded
    ? null
    : !isSignedIn
      ? false
      : isLoading
        ? null
        : Boolean(user);

  return (
    <div className="min-h-screen bg-[#EFEDE8] text-[#101010] font-sans selection:bg-[#101010] selection:text-[#EFEDE8] overflow-x-clip">
      {/* ── ANNOUNCEMENT BAR ── */}
      <div className="sable-ann bg-[#101010] text-[#EFEDE8] overflow-hidden" aria-hidden="true">
        <div className="flex w-max">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="sable-ticker py-[9px] text-[10px] font-medium leading-none tracking-[0.2em] uppercase"
            >
              {TICKER_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center gap-[52px]">
                  <span>{item}</span>
                  <i className="not-italic opacity-50">/</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── STICKY NAVIGATION ── */}
      <nav className="sticky top-0 z-50 bg-[#EFEDE8]/90 backdrop-blur-[10px] border-b border-[rgba(16,16,16,0.14)]">
        <div className="max-w-[1440px] mx-auto px-[clamp(18px,3.4vw,44px)] h-20 sm:h-24 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
          <ul className="hidden md:flex gap-[26px] list-none">
            {[
              { label: "Intelligence", href: "#cats" },
              { label: "Stylist", href: "#season" },
              { label: "System", href: "#svc" },
              { label: "Atelier", href: "#atelier" },
            ].map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="text-[11px] font-medium leading-none tracking-[0.16em] uppercase relative py-1.5 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-px after:bg-[#101010] after:scale-x-0 after:origin-right hover:after:scale-x-100 hover:after:origin-left after:transition-transform after:duration-300"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="md:hidden" />

          <Link
            href="/"
            className="font-extrabold text-[16px] sm:text-[20px] md:text-[26px] tracking-[0.2em] sm:tracking-[0.26em] pl-[0.2em] sm:pl-[0.26em] text-center uppercase whitespace-nowrap"
          >
            WARDROBE AI
          </Link>

          <div className="flex gap-3 sm:gap-5 justify-end items-center text-[11px] font-medium leading-none tracking-[0.14em] uppercase">
            {isAuthenticated === null ? (
              <div className="h-8 w-20 sm:w-24 bg-[#E4E1DC] animate-pulse" />
            ) : isAuthenticated ? (
              <Link href="/dashboard" className="sable-btn !py-2.5 sm:!py-3 !px-4 sm:!px-6">
                <span>Dashboard</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden sm:inline-block opacity-70 hover:opacity-100 transition-opacity"
                >
                  Sign In
                </Link>
                <Link href="/sign-up" className="sable-btn !py-2.5 sm:!py-3 !px-4 sm:!px-6">
                  <span>Enter</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── 1 · HERO ── */}
      <header className="relative min-h-[calc(100svh-130px)] flex flex-col justify-center overflow-hidden py-[clamp(20px,4vh,48px)]">
        <div className="max-w-[1440px] mx-auto px-[clamp(18px,3.4vw,44px)] relative w-full">
          {/* Top-left editorial label */}
          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1] }}
            className="md:absolute md:left-[clamp(18px,3.4vw,44px)] md:top-[clamp(6px,2vh,22px)] z-10 mb-6 md:mb-0"
          >
            <p className="text-[12px] font-medium leading-[1.9] tracking-[0.24em] uppercase">
              A closet
              <br />
              that thinks
              <br />
              with you.
            </p>
            <div className="w-[52px] h-px bg-[#101010] mt-3" />
          </m.div>

          {/* Hero Stage: Oversized wordmark behind editorial cutout */}
          <div className="relative w-full grid place-items-center min-h-[min(56vh,540px)]">
            <div
              className="absolute inset-0 grid place-items-center pointer-events-none select-none z-[1]"
              aria-hidden="true"
            >
              <b className="font-extrabold text-[clamp(44px,16vw,260px)] tracking-[-0.02em] leading-[0.8] whitespace-nowrap text-[#101010] uppercase">
                WARDROBE
              </b>
            </div>
            <m.img
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.1, ease: [0.19, 1, 0.22, 1] }}
              src="https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/model.png"
              alt="Monochrome editorial silhouette styled with Wardrobe AI"
              className="relative z-[2] h-[min(58vh,560px)] w-auto object-contain drop-shadow-[0_26px_46px_rgba(16,16,16,0.22)]"
            />
          </div>

          {/* Bottom-right collection label */}
          <m.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.19, 1, 0.22, 1] }}
            className="md:absolute md:right-[clamp(18px,3.4vw,44px)] md:bottom-[clamp(48px,8vh,82px)] z-10 md:text-right mt-6 md:mt-0"
          >
            <p className="text-[11px] font-medium leading-[1.9] tracking-[0.24em] uppercase">
              Personal AI
              <br />
              Edition
              <br />
              2026
            </p>
          </m.div>

          {/* Hero Actions */}
          <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.19, 1, 0.22, 1] }}
            className="relative z-10 flex gap-[18px] items-center mt-[clamp(14px,3vh,30px)] flex-wrap"
          >
            {isAuthenticated ? (
              <Link href="/dashboard" className="sable-btn">
                <span>Open Wardrobe</span>
              </Link>
            ) : (
              <Link href="/sign-up" className="sable-btn">
                <span>Curate Your Closet</span>
              </Link>
            )}
            <a href="#season" className="sable-btn-line">
              Explore Intelligence
            </a>
          </m.div>
        </div>
      </header>

      {/* ── 2 · CATEGORIES / PILLARS (INK) ── */}
      <section id="cats" className="bg-[#101010] text-[#EFEDE8] py-[clamp(28px,5vh,54px)]">
        <div className="max-w-[1440px] mx-auto px-[clamp(18px,3.4vw,44px)] grid grid-cols-1 md:grid-cols-3 gap-[clamp(18px,3vw,48px)]">
          {[
            {
              title: "Digital Closet",
              desc: "Catalog garments with automated color, fabric, and season tagging.",
              cta: "Explore wardrobe",
              href: isAuthenticated ? "/wardrobe" : "/sign-up",
              img: "https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/cat-men.webp",
            },
            {
              title: "Daily Stylist",
              desc: "Context-aware outfits scored for local weather, occasion, and rotation.",
              cta: "Launch stylist",
              href: isAuthenticated ? "/daily-stylist" : "/sign-up",
              img: "https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/cat-women.webp",
            },
            {
              title: "Style Memory",
              desc: "Feedback-driven taste learning that adapts to every look you wear.",
              cta: "View intelligence",
              href: isAuthenticated ? "/intelligence" : "/sign-up",
              img: "https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/cat-tailoring.webp",
            },
          ].map((pillar) => (
            <Link
              key={pillar.title}
              href={pillar.href}
              className="group grid grid-cols-[auto_1fr] gap-[clamp(14px,1.8vw,26px)] items-center py-1.5"
            >
              <div className="w-[clamp(78px,7vw,104px)] aspect-[3/4] overflow-hidden bg-[#1B1B1B] shrink-0">
                <img
                  src={pillar.img}
                  alt={pillar.title}
                  loading="lazy"
                  className="w-full h-full object-cover grayscale contrast-[1.06] transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.3,1)] group-hover:scale-[1.09]"
                />
              </div>
              <div>
                <h3 className="font-bold text-[clamp(16px,1.5vw,20px)] tracking-[0.04em] uppercase mb-1.5">
                  {pillar.title}
                </h3>
                <p className="text-[12.5px] text-[#EFEDE8]/60 mb-2.5 max-w-[24ch]">
                  {pillar.desc}
                </p>
                <span className="text-[10.5px] font-medium leading-none tracking-[0.18em] uppercase inline-flex items-center gap-2">
                  {pillar.cta}
                  <i className="not-italic inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                    →
                  </i>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3 · SEASON / DAILY BRIEF SPLIT (SAND) ── */}
      <section id="season" className="bg-[#DCD9D3] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center min-h-[min(76vh,640px)]">
          <div className="py-[clamp(34px,6vh,72px)] px-[clamp(20px,4vw,60px)]">
            <div className="sable-lbl text-[#54514C] mb-4">Daily Curation</div>
            <h2 className="font-extrabold text-[clamp(40px,6.4vw,88px)] leading-[0.9] tracking-[-0.03em] uppercase text-[#101010]">
              Dressed
              <br />
              with intent
            </h2>
            <p className="mt-4 max-w-[34ch] text-[#4A4741] text-[14.5px] leading-[1.6]">
              Every piece in your closet, cross-referenced against today&apos;s forecast, your wear
              rotation, and your personal style DNA—so nothing sits unworn.
            </p>
            <div className="mt-[clamp(20px,3.4vh,34px)]">
              <Link href={isAuthenticated ? "/recommendations" : "/sign-up"} className="sable-btn">
                <span>Generate Today&apos;s Look</span>
              </Link>
            </div>
          </div>
          <div className="relative self-stretch min-h-[280px] md:min-h-0 order-first md:order-last overflow-hidden">
            <img
              src="https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/season.webp"
              alt="Monochrome editorial portrait"
              loading="lazy"
              className="w-full h-full object-cover object-[center_28%] grayscale contrast-[1.05]"
            />
          </div>
        </div>
      </section>

      {/* ── 4 · SERVICE / SYSTEM ROW ── */}
      <section id="svc" className="border-t border-b border-[rgba(16,16,16,0.14)]">
        <div className="max-w-[1440px] mx-auto px-[clamp(18px,3.4vw,44px)] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-[clamp(14px,2.6vw,36px)] py-[clamp(22px,3.4vh,34px)]">
          {[
            {
              title: "BYOK Gemini",
              desc: "Your encrypted API key, your quota—zero platform lock-in.",
            },
            {
              title: "Weather-Aware",
              desc: "Live temperature, rain, and seasonal readiness scoring.",
            },
            {
              title: "Cost Per Wear",
              desc: "Track rotation health and unlock outfits before buying.",
            },
            {
              title: "Clerk Secured",
              desc: "Isolated user closets with verified session tokens.",
            },
          ].map((svc) => (
            <div key={svc.title}>
              <h4 className="font-bold text-[12px] tracking-[0.14em] uppercase mb-1.5">
                {svc.title}
              </h4>
              <p className="text-[12.5px] text-[#8A8781]">{svc.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 5 · ATELIER / INTELLIGENCE METRICS (INK) ── */}
      <section id="atelier" className="bg-[#101010] text-[#EFEDE8]">
        <div className="grid grid-cols-1 md:grid-cols-[1.05fr_0.95fr] items-stretch">
          <div className="overflow-hidden">
            <img
              src="https://cdn.jsdelivr.net/gh/VanhDc/aura-assets@sable-v2/sable/img/atelier.webp"
              alt="Monochrome tailoring studio"
              loading="lazy"
              className="w-full h-full object-cover min-h-[min(62vh,520px)] grayscale contrast-[1.08]"
            />
          </div>
          <div className="py-[clamp(34px,6vh,80px)] px-[clamp(20px,4vw,64px)] self-center">
            <div className="sable-lbl text-[#EFEDE8]/50 mb-4">Wardrobe Architecture</div>
            <h2 className="font-extrabold text-[clamp(30px,4.4vw,60px)] leading-[0.94] tracking-[-0.03em] uppercase mb-4">
              Built for
              <br />
              precision
            </h2>
            <p className="text-[#EFEDE8]/62 max-w-[34ch] text-[14px] leading-[1.6]">
              From predictive closet gap analysis to real-time conversational styling, every
              recommendation is explainable and grounded in your real garments.
            </p>
            <div className="mt-8 flex gap-[clamp(20px,4vw,52px)] flex-wrap border-t border-[rgba(239,237,232,0.16)] pt-[22px]">
              <div>
                <b className="block font-extrabold text-[clamp(28px,3.4vw,44px)] tabular-nums leading-none mb-1.5">
                  <AnimatedCounter value={100} suffix="%" />
                </b>
                <span className="text-[9.5px] tracking-[0.18em] uppercase text-[#EFEDE8]/50">
                  Private BYOK Keys
                </span>
              </div>
              <div>
                <b className="block font-extrabold text-[clamp(28px,3.4vw,44px)] tabular-nums leading-none mb-1.5">
                  <AnimatedCounter value={5} />
                </b>
                <span className="text-[9.5px] tracking-[0.18em] uppercase text-[#EFEDE8]/50">
                  Scoring Dimensions
                </span>
              </div>
              <div>
                <b className="block font-extrabold text-[clamp(28px,3.4vw,44px)] tabular-nums leading-none mb-1.5">
                  <AnimatedCounter value={24} suffix="/7" />
                </b>
                <span className="text-[9.5px] tracking-[0.18em] uppercase text-[#EFEDE8]/50">
                  AI Stylist Access
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6 · CALL TO ACTION ── */}
      <section className="py-[clamp(46px,8vh,100px)] text-center px-[clamp(18px,3.4vw,44px)]">
        <div className="sable-lbl text-[#8A8781] mb-4">Begin</div>
        <h2 className="font-extrabold text-[clamp(30px,4.6vw,64px)] leading-[0.94] tracking-[-0.03em] uppercase mb-3.5">
          Enter your closet
        </h2>
        <p className="text-[#8A8781] max-w-[40ch] mx-auto mb-7 text-[14px]">
          Upload your essentials, connect your Gemini key, and let Wardrobe AI curate your daily
          rotation.
        </p>
        <div className="flex items-center justify-center gap-5 flex-wrap">
          <Link href={isAuthenticated ? "/dashboard" : "/sign-up"} className="sable-btn">
            <span>{isAuthenticated ? "Go to Dashboard" : "Create Account"}</span>
          </Link>
          {!isAuthenticated && (
            <Link href="/sign-in" className="sable-btn-line">
              Sign In
            </Link>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-[rgba(16,16,16,0.14)] pt-[clamp(40px,6vh,72px)] pb-8">
        <div className="max-w-[1440px] mx-auto px-[clamp(18px,3.4vw,44px)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-[clamp(20px,3vw,44px)] mb-11">
            <div className="col-span-1 sm:col-span-2 md:col-span-1">
              <div className="font-extrabold text-[22px] sm:text-[26px] tracking-[0.24em] uppercase mb-3">
                WARDROBE AI
              </div>
              <address className="not-italic text-[13px] leading-[1.9] text-[#8A8781]">
                Considered Monochrome Wardrobe Intelligence.
                <br />
                Personal Closet · AI Stylist · Style Memory
              </address>
            </div>
            <div>
              <h4 className="font-bold text-[11px] tracking-[0.2em] uppercase mb-4">Platform</h4>
              <Link href="/wardrobe" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Wardrobe
              </Link>
              <Link href="/daily-stylist" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Daily Stylist
              </Link>
              <Link href="/intelligence" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Intelligence
              </Link>
            </div>
            <div>
              <h4 className="font-bold text-[11px] tracking-[0.2em] uppercase mb-4">Tools</h4>
              <Link href="/stylist" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                AI Chat
              </Link>
              <Link href="/shopping-intelligence" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Shopping Check
              </Link>
              <Link href="/settings/ai-access" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                BYOK Access
              </Link>
            </div>
            <div>
              <h4 className="font-bold text-[11px] tracking-[0.2em] uppercase mb-4">Account</h4>
              <Link href="/sign-in" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Sign In
              </Link>
              <Link href="/sign-up" className="block py-1 text-[13.5px] text-[#4A4741] hover:text-[#101010]">
                Create Account
              </Link>
            </div>
          </div>

          <div className="border-t border-[rgba(16,16,16,0.14)] pt-[22px] flex justify-between gap-4 flex-wrap text-[11.5px] text-[#8A8781]">
            <span>&copy; {new Date().getFullYear()} Wardrobe AI. All rights reserved.</span>
            <span>SABLE Visual System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
