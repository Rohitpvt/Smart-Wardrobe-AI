import { useState, useRef, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Key } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Props {
  profileData: { first_name: string; last_name: string } | null;
  onLogout: () => void;
}

export function HeaderProfileDropdown({ profileData, onLogout }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open user menu"
        aria-expanded={isOpen}
        className={cn(
          "w-10 h-10 rounded-none bg-[#E4E1DC] border flex items-center justify-center text-[#101010] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]",
          isOpen ? "border-[#101010] bg-[#DCD9D3]" : "border-[rgba(16,16,16,0.14)] hover:border-[#101010]"
        )}
      >
        {profileData?.first_name ? (
          <span className="font-bold text-xs uppercase tracking-[0.12em]">{profileData.first_name[0]}{profileData.last_name?.[0]}</span>
        ) : (
          <User className="w-4 h-4" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] bg-[#EFEDE8] border border-[#101010] rounded-none overflow-hidden z-50 origin-top-right"
          >
            <div className="p-4 border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#101010] truncate">
                {profileData?.first_name ? `${profileData.first_name} ${profileData.last_name || ""}` : "User Profile"}
              </p>
            </div>
            
            <div className="p-2 space-y-1">
              <Link href="/settings" onClick={() => setIsOpen(false)}>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A4741] hover:text-[#101010] hover:bg-[#E4E1DC] rounded-none transition-colors focus-visible:outline-none focus-visible:bg-[#E4E1DC]">
                  <User className="w-4 h-4" /> Profile
                </button>
              </Link>
              
              <Link href="/settings" onClick={() => setIsOpen(false)}>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A4741] hover:text-[#101010] hover:bg-[#E4E1DC] rounded-none transition-colors focus-visible:outline-none focus-visible:bg-[#E4E1DC]">
                  <Settings className="w-4 h-4" /> Settings
                </button>
              </Link>

              <Link href="/settings/ai-access" onClick={() => setIsOpen(false)}>
                <button className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#101010] hover:bg-[#E4E1DC] rounded-none transition-colors focus-visible:outline-none focus-visible:bg-[#E4E1DC]">
                  <Key className="w-4 h-4" /> AI Access
                </button>
              </Link>
            </div>

            <div className="p-2 border-t border-[rgba(16,16,16,0.14)]">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] rounded-none transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
