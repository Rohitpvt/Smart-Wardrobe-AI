"use client";

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface AiQuotaContextProps {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const AiQuotaContext = createContext<AiQuotaContextProps | undefined>(undefined);

export function AiQuotaProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setIsOpen(true);
    };

    window.addEventListener('ai_quota_exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('ai_quota_exceeded', handleQuotaExceeded);
    };
  }, []);

  return (
    <AiQuotaContext.Provider value={{ isOpen, openModal, closeModal }}>
      {children}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101010]/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#EFEDE8] rounded-none p-4 sm:p-6 max-w-md w-full max-h-[90vh] overflow-y-auto border border-[#101010] zoom-in-95 animate-in">
            <h2 className="text-lg font-extrabold uppercase tracking-[0.14em] text-[#101010] mb-2">
              Gemini quota reached
            </h2>
            <p className="text-sm text-[#4A4741] mb-6 leading-relaxed">
              Your Gemini API key has reached its quota or rate limit. Check Google AI Studio or add another key.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  closeModal();
                  router.push('/settings/ai-access');
                }}
                className="flex-1 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.16em] py-3 px-4 rounded-none transition-colors"
              >
                Manage Gemini Key
              </button>
              <button
                onClick={closeModal}
                className="flex-1 bg-[#E4E1DC] hover:bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] text-[#101010] text-[11px] font-medium uppercase tracking-[0.16em] py-3 px-4 rounded-none transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AiQuotaContext.Provider>
  );
}
