"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { ErrorBoundary } from "@/components/error/ErrorBoundary";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useQueryClient } from "@tanstack/react-query";
import { useClerk } from "@clerk/nextjs";
import { toast } from "sonner";
import { m, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Shirt, 
  UploadCloud, 
  Wand2, 
  Settings2, 
  LogOut, 
  Search, 
  Bell, 
  User, 
  CloudSun, 
  Menu, 
  X,
  ChevronRight,
  Command,
  MessageSquare,
  Brain,
  Sparkles,
  CalendarDays,
  Telescope,
  ShoppingBag,
  History
} from "lucide-react";

import { AmbientGlow } from "@/components/ui/AmbientGlow";
import { SmartWardrobeLogo } from "@/components/branding/smart-wardrobe-logo";
import AIAccessIntroModal from "@/components/dashboard/AIAccessIntroModal";
import { HeaderProfileDropdown } from "@/components/dashboard/HeaderProfileDropdown";
import { HeaderNotificationDropdown } from "@/components/dashboard/HeaderNotificationDropdown";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    setIsMobileNavOpen(false);
    setIsSearchOpen(false);
  }, [pathname]);
  const { data: user } = useCurrentUser();
  const profileData = user ? { first_name: user.first_name, last_name: user.last_name } : null;

  const navLinks = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/wardrobe", label: "Wardrobe", icon: Shirt },
    { href: "/wardrobe/upload", label: "Upload", icon: UploadCloud },
    { href: "/recommendations", label: "Recommendations", icon: Wand2 },
    { href: "/outfit-history", label: "Outfit History", icon: History },
    { href: "/intelligence", label: "Intelligence", icon: Brain },
    { href: "/daily-stylist", label: "Daily Stylist", icon: CalendarDays },
    { href: "/predictive-stylist", label: "Predictive Stylist", icon: Telescope },
    { href: "/shopping-intelligence", label: "Shopping Intelligence", icon: ShoppingBag },
    { href: "/style-memory", label: "Style Memory", icon: Sparkles },
    { href: "/stylist", label: "AI Stylist", icon: MessageSquare },
    { href: "/settings", label: "Settings", icon: Settings2 },
  ];

  const handleLogout = async () => {
    try {
      await signOut(() => router.replace("/sign-in"));
    } catch (e) {
      console.error("Logout failed", e);
    } finally {
      queryClient.clear();
    }
  };

  const currentRouteName = navLinks.find(link => pathname === link.href || (link.href !== "/dashboard" && link.href !== "/wardrobe" && pathname.startsWith(link.href)))?.label || "Workspace";

  return (
    <AuthGuard>
      <AIAccessIntroModal />
      <div className="flex flex-col h-screen bg-[#EFEDE8] text-[#101010] font-sans overflow-hidden selection:bg-[#101010] selection:text-[#EFEDE8]">

        {/* ═══ TOP INK STATUS BAR ═══ */}
        <div className="w-full h-7 shrink-0 bg-[#101010] text-[#EFEDE8] px-4 sm:px-6 md:px-10 flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[0.22em] z-30">
          <span className="truncate">WARDROBE AI · SABLE SYSTEM</span>
          <span className="hidden sm:inline shrink-0">{currentRouteName} · LIVE SYNC</span>
        </div>

        <div className="flex flex-1 min-h-0 overflow-hidden relative">

        {/* ═══ SECTION 6: AMBIENT VISUAL SYSTEM ═══ */}
        <AmbientGlow />

        {/* ═══ SECTION 1: SABLE SIDEBAR (DESKTOP) ═══ */}
        <aside className="hidden lg:flex flex-col w-[264px] h-full border-r border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] relative z-20">
          
          {/* Brand Area */}
          <div className="p-6 pb-5 border-b border-[rgba(16,16,16,0.14)]">
            <SmartWardrobeLogo variant="full" />
          </div>

          {/* Navigation Intelligence */}
          <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto custom-scrollbar">
            <div className="px-3 mb-3 text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em]">Main Menu</div>
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/dashboard" && link.href !== "/wardrobe" && pathname.startsWith(link.href));
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-none text-[11px] font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010] ${
                    isActive
                      ? "bg-[#101010] text-[#EFEDE8]"
                      : "text-[#4A4741] hover:text-[#101010] hover:bg-[#E4E1DC]"
                  }`}
                  aria-label={link.label}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Profile / Logout */}
          <div className="p-4 mt-auto border-t border-[rgba(16,16,16,0.14)] bg-[#EFEDE8]">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-3.5 py-2.5 rounded-none text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A4741] hover:bg-[#101010] hover:text-[#EFEDE8] border border-[rgba(16,16,16,0.14)] transition-colors group"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ═══ MOBILE NAVIGATION (DRAWER) ═══ */}
        <AnimatePresence>
          {isMobileNavOpen && (
            <>
              <m.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="fixed inset-0 bg-[#101010]/40 backdrop-blur-sm z-40 lg:hidden"
                onClick={() => setIsMobileNavOpen(false)}
              />
              <m.aside 
                id="mobile-drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Mobile Navigation"
                initial={{ x: "-100%" }} 
                animate={{ x: 0 }} 
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 w-[280px] h-full bg-[#EFEDE8] border-r border-[rgba(16,16,16,0.14)] z-50 flex flex-col lg:hidden"
              >
                <div className="p-6 flex items-center justify-between border-b border-[rgba(16,16,16,0.14)]">
                  <SmartWardrobeLogo variant="compact" />
                  <button onClick={() => setIsMobileNavOpen(false)} aria-label="Close mobile menu" className="p-2 text-[#101010] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                  {navLinks.map((link) => {
                    const isActive = pathname === link.href || (link.href !== "/dashboard" && link.href !== "/wardrobe" && pathname.startsWith(link.href));
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileNavOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-none text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
                          isActive
                            ? "bg-[#101010] text-[#EFEDE8]"
                            : "text-[#4A4741] hover:bg-[#E4E1DC] hover:text-[#101010]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {link.label}
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-[rgba(16,16,16,0.14)]">
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-none text-[11px] font-medium uppercase tracking-[0.16em] text-[#101010] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </m.aside>
            </>
          )}
        </AnimatePresence>

        {/* ═══ MAIN CONTENT AREA ═══ */}
        <div className="flex-1 flex flex-col h-full relative z-10 overflow-hidden">
          
          {/* ═══ SECTION 2: GLOBAL HEADER ═══ */}
          <header className="h-16 sm:h-20 shrink-0 border-b border-[rgba(16,16,16,0.14)] bg-[#EFEDE8]/90 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 lg:px-8 z-20 sticky top-0">
            
            {/* Mobile Toggle & Breadcrumbs */}
            <div className="flex items-center gap-4">
              <button 
                className="lg:hidden p-2 text-[#101010] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] rounded-none transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]"
                onClick={() => setIsMobileNavOpen(true)}
                aria-label="Toggle mobile menu"
                aria-expanded={isMobileNavOpen}
                aria-controls="mobile-drawer"
              >
                <Menu className="w-5 h-5" />
              </button>
              
              <div className="hidden md:flex items-center gap-2 text-[11px] uppercase tracking-[0.16em]">
                <span className="text-[#8A8781]">Workspace</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#8A8781]" />
                <span className="text-[#101010] font-semibold">{currentRouteName}</span>
              </div>
            </div>

            {/* Global Actions */}
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4">
              
              {/* Global Search Trigger */}
              <button 
                onClick={() => setIsSearchOpen(true)}
                aria-label="Open search command palette"
                aria-expanded={isSearchOpen}
                className="hidden md:flex items-center gap-3 px-4 py-2 bg-[#E4E1DC] hover:bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] rounded-none text-[11px] uppercase tracking-[0.16em] text-[#4A4741] transition-colors group w-56 lg:w-64 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]"
              >
                <Search className="w-3.5 h-3.5 text-[#101010]" />
                <span>Search...</span>
                <div className="ml-auto flex items-center gap-1 text-[10px] bg-[#EFEDE8] text-[#101010] px-1.5 py-0.5 rounded-none border border-[rgba(16,16,16,0.14)]">
                  <Command className="w-3 h-3" /> K
                </div>
              </button>
              
              <button onClick={() => setIsSearchOpen(true)} aria-label="Open search command palette" aria-expanded={isSearchOpen} className="md:hidden p-2.5 text-[#101010] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]">
                <Search className="w-4 h-4" />
              </button>

              <div className="h-6 w-px bg-[rgba(16,16,16,0.14)] hidden md:block" />

              {/* Weather Summary Badge */}
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none text-[10px] uppercase tracking-[0.18em] font-medium text-[#101010]">
                <CloudSun className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live Sync</span>
              </div>

              {/* Notifications */}
              <HeaderNotificationDropdown />

              {/* Profile Dropdown */}
              <HeaderProfileDropdown profileData={profileData} onLogout={handleLogout} />

            </div>
          </header>

          {/* ═══ SECTION 7: PAGE TRANSITION SYSTEM ═══ */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto custom-scrollbar relative p-4 sm:p-6 lg:p-8 bg-[#EFEDE8]">
            <ErrorBoundary context="DashboardLayout">
              <AnimatePresence mode="wait">
                <m.div
                  key={pathname}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="max-w-7xl mx-auto min-h-full"
                >
                  {children}
                </m.div>
              </AnimatePresence>
            </ErrorBoundary>
          </main>

        </div>
        </div>
        
        {/* ═══ SECTION 4: GLOBAL SEARCH EXPERIENCE (Spotlight Overlay) ═══ */}
        <AnimatePresence>
          {isSearchOpen && (
            <>
              <m.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-[#101010]/40 backdrop-blur-sm z-[100]"
                onClick={() => setIsSearchOpen(false)}
              />
              <m.div 
                role="dialog"
                aria-modal="true"
                aria-label="Command Palette"
                initial={{ opacity: 0, scale: 0.95, y: -20 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }} 
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.2 }}
                className="fixed top-[15%] left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-2xl max-h-[80vh] overflow-y-auto bg-[#EFEDE8] border border-[#101010] rounded-none z-[101]"
              >
                <div className="flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]">
                  <Search className="w-5 h-5 text-[#101010] shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search your wardrobe, outfits, or settings..." 
                    className="flex-1 min-w-0 bg-transparent border-none text-[#101010] text-sm focus:outline-none focus:ring-0 placeholder:text-[#8A8781]"
                    autoFocus
                  />
                  <div className="hidden sm:block shrink-0 text-[10px] font-medium text-[#4A4741] bg-[#EFEDE8] px-2 py-1 rounded-none border border-[rgba(16,16,16,0.14)] uppercase tracking-[0.18em]">
                    Esc to close
                  </div>
                </div>
                <div className="p-6 sm:p-12 text-center bg-[#EFEDE8]">
                  <div className="w-14 h-14 bg-[#E4E1DC] rounded-none mx-auto flex items-center justify-center mb-4 border border-[rgba(16,16,16,0.14)]">
                    <Search className="w-6 h-6 text-[#101010]" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#101010] mb-1">Global Search</h3>
                  <p className="text-xs text-[#4A4741]">Search logic will be connected in a future production phase.</p>
                </div>
              </m.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </AuthGuard>
  );
}
