import React from "react";
import { cn } from "@/lib/utils";

interface SmartWardrobeLogoProps {
  variant?: "full" | "compact" | "favicon";
  theme?: "light" | "dark";
  className?: string;
}

export function SmartWardrobeLogo({
  variant = "full",
  theme = "light",
  className,
}: SmartWardrobeLogoProps) {
  const isFavicon = variant === "favicon";
  const isCompact = variant === "compact";
  const isFull = variant === "full";
  const isDark = theme === "dark";

  const boxClass = cn(
    "flex-shrink-0 flex items-center justify-center relative overflow-hidden border",
    isDark
      ? "bg-[#EFEDE8] text-[#101010] border-[#EFEDE8]"
      : "bg-[#101010] text-[#EFEDE8] border-[#101010]",
    {
      "w-9 h-9": isFull,
      "w-7 h-7": isCompact,
      "w-full h-full": isFavicon,
    }
  );

  const svgWrapperClass = cn("relative flex items-center justify-center", {
    "w-4 h-4": isFull,
    "w-3.5 h-3.5": isCompact,
    "w-[60%] h-[60%]": isFavicon,
  });

  const Icon = () => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={isFavicon ? "2.6" : "2.1"}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className="w-full h-full"
    >
      <path d="M12 9C7 9.5 2 13.5 2 15.5C2 17 5.5 18 12 18C18.5 18 22 17 22 15.5C22 13.5 17 9.5 12 9Z" />
      <path d="M2 15.5H22" />
      <path d="M12 9V7C12 5.5 13.5 5 13.5 3.5C13.5 2.5 12.8 2 12 2" />
      <circle cx="12" cy="2" r={isFavicon ? "2.2" : "1.4"} fill="currentColor" stroke="none" />
    </svg>
  );

  if (isFavicon) {
    return (
      <div className={boxClass}>
        <div className={svgWrapperClass}>
          <Icon />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={boxClass}>
        <div className={svgWrapperClass}>
          <Icon />
        </div>
      </div>

      {isFull && (
        <div className="flex flex-col justify-center">
          <span
            className={cn(
              "font-extrabold uppercase leading-none text-[18px] tracking-[0.22em] whitespace-nowrap",
              isDark ? "text-[#EFEDE8]" : "text-[#101010]"
            )}
          >
            WARDROBE AI
          </span>
          <span
            className={cn(
              "text-[9px] font-medium mt-1.5 uppercase tracking-[0.22em] leading-none",
              isDark ? "text-[#EFEDE8]/60" : "text-[#8A8781]"
            )}
          >
            Personal Style System
          </span>
        </div>
      )}
    </div>
  );
}
