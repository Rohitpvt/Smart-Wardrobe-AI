"use client";

import React, { ReactNode } from "react";
import { m, HTMLMotionProps } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface GlassPanelProps extends HTMLMotionProps<"div"> {
  children?: ReactNode;
  interactive?: boolean;
}

export function GlassPanel({ children, className, interactive = false, ...props }: GlassPanelProps) {
  return (
    <m.div
      className={cn(
        "rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] relative overflow-hidden",
        interactive && "hover:border-[#101010] transition-colors duration-300 cursor-pointer group",
        className
      )}
      {...props}
    >
      {children}
    </m.div>
  );
}
