"use client";

import { m } from "framer-motion";
import { Sparkles, Shirt, CloudSun } from "lucide-react";

/**
 * Editorial monochrome panel displayed on the left side of auth pages on desktop.
 * Styled in SABLE Ink (#101010) with Bone (#EFEDE8) typography and 0px geometry.
 */
export function AuthVisualPanel() {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#101010] text-[#EFEDE8] flex flex-col justify-between p-10 xl:p-14">
      {/* Top Editorial Index Bar */}
      <div className="flex items-center justify-between border-b border-[rgba(239,237,232,0.14)] pb-5 relative z-10">
        <span className="sable-lbl text-[#8A8781]">INDEX 01 // CURATION</span>
        <span className="sable-lbl text-[#8A8781]">MONOCHROME EDITION</span>
      </div>

      {/* Central Brand Identity & Architectural Cards */}
      <div className="relative z-10 w-full max-w-md mx-auto my-auto py-12">
        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mb-10"
        >
          <div className="w-14 h-14 rounded-none bg-[#EFEDE8] text-[#101010] flex items-center justify-center mb-8">
            <Sparkles className="w-6 h-6" />
          </div>

          <p className="sable-lbl text-[#8A8781] mb-3">
            INTELLIGENT WARDROBE ARCHITECTURE
          </p>
          <h2 className="text-4xl xl:text-5xl font-extrabold uppercase tracking-[-0.03em] leading-[1.02] text-[#EFEDE8] mb-4">
            YOUR AI STYLIST.
            <br />
            <span className="text-[#8A8781]">REIMAGINED.</span>
          </h2>
          <p className="text-[#DCD9D3]/80 text-[15px] max-w-sm leading-relaxed">
            Smart outfit recommendations powered by your personal wardrobe, silhouette preferences, and real-time weather.
          </p>
        </m.div>

        {/* Monochrome Spec Grid */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="grid grid-cols-2 gap-px bg-[rgba(239,237,232,0.14)] border border-[rgba(239,237,232,0.14)]"
        >
          <div className="bg-[#101010] p-5">
            <div className="flex items-center justify-between mb-4">
              <Shirt className="w-5 h-5 text-[#EFEDE8]" />
              <span className="sable-lbl text-[#8A8781]">01</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#EFEDE8] mb-1">
              CAPSULE INDEX
            </p>
            <p className="text-xs text-[#8A8781] leading-relaxed">
              Structured garment cataloging &amp; pairing logic.
            </p>
          </div>

          <div className="bg-[#101010] p-5">
            <div className="flex items-center justify-between mb-4">
              <CloudSun className="w-5 h-5 text-[#EFEDE8]" />
              <span className="sable-lbl text-[#8A8781]">02</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#EFEDE8] mb-1">
              CLIMATE SYNC
            </p>
            <p className="text-xs text-[#8A8781] leading-relaxed">
              Daily layering calibrated to local conditions.
            </p>
          </div>
        </m.div>
      </div>

      {/* Bottom Editorial Footer */}
      <div className="flex items-center justify-between border-t border-[rgba(239,237,232,0.14)] pt-5 relative z-10">
        <span className="sable-lbl text-[#8A8781]">WARDROBE AI SYSTEM</span>
        <span className="sable-lbl text-[#EFEDE8]/70">V.02 // SABLE</span>
      </div>
    </div>
  );
}
