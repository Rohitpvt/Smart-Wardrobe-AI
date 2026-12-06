"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { AuthVisualPanel } from "@/components/auth/auth-visual-panel";
import { SmartWardrobeLogo } from "@/components/branding/smart-wardrobe-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#EFEDE8] text-[#101010] font-sans overflow-x-clip">
      {/* Left Visual Panel — hidden on mobile, shown on lg+ */}
      <div className="hidden lg:flex lg:w-1/2 relative border-r border-[rgba(16,16,16,0.14)]">
        <AuthVisualPanel />
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-1/2 flex flex-col min-h-screen relative bg-[#EFEDE8]">
        {/* Top bar with logo + hairline divider */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[rgba(16,16,16,0.14)] relative z-20">
          <Link href="/" className="inline-block hover:opacity-80 transition-opacity">
            <SmartWardrobeLogo variant="full" />
          </Link>
          <span className="sable-lbl text-[#8A8781] hidden sm:inline-block">
            SABLE // ACCESS
          </span>
        </div>

        {/* Mobile-only compact visual banner */}
        <div className="lg:hidden px-4 sm:px-6 py-5 sm:py-6 border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]">
          <p className="sable-lbl text-[#8A8781] mb-2">PERSONAL STYLE SYSTEM</p>
          <h2 className="text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-1">
            WARDROBE AI
          </h2>
          <p className="text-[#4A4741] text-sm">
            Your AI-Powered Personal Styling Intelligence Platform
          </p>
        </div>

        {/* Form container — centered vertically */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 relative z-10">
          <div className="w-full max-w-[480px]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
