"use client";

import React, { ElementType } from "react";
import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";

interface KPIStatCardProps {
  label: string;
  value: string | number;
  icon: ElementType;
  colorClass: string;
  bgClass: string;
}

export function KPIStatCard({ label, value, icon: Icon, colorClass: _colorClass, bgClass: _bgClass }: KPIStatCardProps) {
  return (
    <m.div
      variants={fadeUp}
      className="group rounded-none p-5 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors duration-300 min-w-0"
    >
      <div className="flex justify-between items-start mb-4 sm:mb-6">
        <div className="h-10 w-10 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010]">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="font-heading text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-1 truncate">{label}</p>
      <p className="font-heading text-2xl sm:text-3xl font-extrabold text-[#101010] tracking-tight truncate">{value}</p>
    </m.div>
  );
}
