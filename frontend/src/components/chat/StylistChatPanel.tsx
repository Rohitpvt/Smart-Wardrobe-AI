import { useEffect, useRef } from "react";
import { ChatMessage as IChatMessage } from "@/types/chat";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { Bot, Sparkles, AlertTriangle } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ThinkingBubbleSkeleton } from "@/components/ui/skeleton-loaders";
import { classifyAiError } from "@/lib/api-error";

interface StylistChatPanelProps {
  messages: IChatMessage[];
  onSendMessage: (msg: string) => void;
  isLoading: boolean;
  error?: any;
}

export function StylistChatPanel({ messages, onSendMessage, isLoading, error }: StylistChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const classifiedError = error ? classifyAiError(error) : null;

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, error]);

  return (
    <div className="flex flex-col h-full bg-[#EFEDE8] rounded-none border border-[rgba(16,16,16,0.14)] overflow-hidden relative">
      {/* Header */}
      <div className="flex-shrink-0 px-4 sm:px-6 py-3 sm:py-4 border-b border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-none bg-[#101010] text-[#EFEDE8] flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
              AI Stylist
              <Sparkles className="w-4 h-4 text-[#101010]" />
            </h2>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">Always learning, always ready.</p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 scroll-smooth"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-2 sm:px-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-4 sm:mb-6">
              <Bot className="w-7 h-7 sm:w-8 sm:h-8 text-[#101010]" />
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-2">Welcome to Smart Wardrobe AI.</h3>
            <p className="text-sm sm:text-base text-[#4A4741] max-w-sm mb-6 sm:mb-8">
              I&apos;m your personal AI stylist, wardrobe analyst, and outfit strategist.
            </p>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 max-w-2xl">
              {[
                "What should I wear tomorrow?",
                "Show me outfits using underworn items.",
                "How has my style changed recently?",
                "What color should I buy next?"
              ].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => onSendMessage(suggestion)}
                  className="px-3 sm:px-4 py-2.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-xs font-medium text-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] hover:border-[#101010] transition-colors cursor-pointer text-left sm:text-center"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-w-4xl mx-auto">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              {isLoading && (
                <m.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="py-4"
                >
                  <ThinkingBubbleSkeleton />
                </m.div>
              )}
            </AnimatePresence>

            {classifiedError && (
              <m.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-3 p-5 rounded-none bg-red-500/10 border border-red-700/30 max-w-md mt-4"
              >
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-800" />
                  <h3 className="text-red-800 text-xs font-extrabold uppercase tracking-[0.16em]">
                    {classifiedError.title || "Failed to send message"}
                  </h3>
                </div>
                <p className="text-sm text-red-900 leading-relaxed">
                  {classifiedError.message}
                </p>
                <div className="flex justify-end mt-2">
                  {classifiedError.kind === "quota_exceeded" || classifiedError.kind === "key_invalid" || classifiedError.kind === "provider_required" ? (
                    <Link 
                      href="/settings/ai-access"
                      className="px-4 py-2 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[10px] uppercase tracking-[0.18em] font-medium transition-colors"
                    >
                      {classifiedError.kind === "quota_exceeded" ? "Manage Gemini Key" : "Replace Gemini Key"}
                    </Link>
                  ) : (
                    <button 
                      onClick={() => {
                        const lastMsg = [...messages].reverse().find(m => m.role === 'user');
                        if (lastMsg) onSendMessage(lastMsg.content);
                      }}
                      className="px-4 py-2 bg-[#E4E1DC] hover:bg-[#101010] hover:text-[#EFEDE8] text-[#101010] border border-[rgba(16,16,16,0.14)] rounded-none text-[10px] uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
              </m.div>
            )}
          </div>
        )}
      </div>

      {/* Input Area */}
      <ChatInput onSend={onSendMessage} isLoading={isLoading} />
    </div>
  );
}
