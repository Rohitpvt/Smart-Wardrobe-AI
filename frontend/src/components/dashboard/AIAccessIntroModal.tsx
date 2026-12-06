"use client";

import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { KeyRound, X, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function AIAccessIntroModal() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { data: user } = useCurrentUser();

  useEffect(() => {
    // Only show if user is logged in and hasn't dismissed it
    if (user && user.ai_access_intro_dismissed === false) {
      setIsOpen(true);
    }
  }, [user]);

  const handleDismiss = async () => {
    setLoading(true);
    try {
      await api.patch("/users/profile", {
        ai_access_intro_dismissed: true,
      });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    } catch (e) {
      console.error("Failed to update preferences", e);
    } finally {
      setIsOpen(false);
      setLoading(false);
    }
  };

  const handleAddKey = () => {
    handleDismiss();
    router.push("/settings/ai-access");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#101010]/40 backdrop-blur-sm"
          />
          <m.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-[#EFEDE8] border border-[#101010] rounded-none"
          >
            {/* Header */}
            <div className="relative p-4 sm:p-6 text-center border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]">
              <div className="mx-auto w-12 h-12 bg-[#101010] text-[#EFEDE8] rounded-none flex items-center justify-center mb-4">
                <KeyRound className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-extrabold uppercase tracking-[0.14em] text-[#101010]">AI Access Setup</h2>
            </div>

            {/* Content */}
            <div className="p-4 sm:p-6">
              <p className="text-sm text-[#4A4741] leading-relaxed mb-6">
                Smart Wardrobe AI uses Gemini AI to generate outfits, analyze clothing, and power your AI Stylist.
                <br /><br />
                To use AI features, connect your Gemini API key. Your key will be encrypted and used only for your own AI requests.
              </p>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={handleAddKey}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none transition-colors flex items-center justify-center gap-2 group disabled:opacity-50"
                >
                  Add Gemini Key
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    handleDismiss();
                    window.open("https://aistudio.google.com/app/apikey", "_blank");
                  }}
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#E4E1DC] hover:bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] text-[#101010] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none transition-colors disabled:opacity-50"
                >
                  Learn how to get a key
                </button>
                
                <button
                  onClick={handleDismiss}
                  disabled={loading}
                  className="w-full py-3 px-4 text-[#4A4741] hover:text-[#101010] text-[11px] font-medium uppercase tracking-[0.18em] transition-colors disabled:opacity-50"
                >
                  Maybe later
                </button>
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
