import { useState, useRef, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Bell, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function HeaderNotificationDropdown() {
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
        aria-label="Open notifications"
        aria-expanded={isOpen}
        className={cn(
          "relative p-2.5 rounded-none border transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010]",
          isOpen
            ? "bg-[#DCD9D3] text-[#101010] border-[#101010]"
            : "text-[#4A4741] hover:text-[#101010] bg-[#E4E1DC] border-[rgba(16,16,16,0.14)] hover:border-[#101010]"
        )}
      >
        <Bell className="w-4 h-4" />
        <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#101010] rounded-none" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-2rem)] bg-[#EFEDE8] border border-[#101010] rounded-none overflow-hidden z-50 origin-top-right"
          >
            <div className="p-4 border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#101010]">Notifications</h3>
              <span className="text-[10px] text-[#EFEDE8] bg-[#101010] px-2 py-0.5 rounded-none font-medium uppercase tracking-[0.16em]">0 New</span>
            </div>
            
            <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none flex items-center justify-center mb-4">
                <CheckCircle2 className="w-5 h-5 text-[#101010]" />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#101010] mb-1">No new notifications</h4>
              <p className="text-xs text-[#4A4741] leading-relaxed max-w-[220px]">
                You're all caught up. Important wardrobe and AI updates will appear here.
              </p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
