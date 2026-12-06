import { useState, useRef, useEffect } from "react";
import { Send, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [value]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (value.trim() && !isLoading) {
      onSend(value.trim());
      setValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative p-3 sm:p-4 bg-[#E4E1DC] border-t border-[rgba(16,16,16,0.14)]">
      <form
        onSubmit={handleSubmit}
        className="relative flex items-end gap-2 max-w-4xl mx-auto"
      >
        <div className="relative flex-1 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none focus-within:border-[#101010] transition-colors overflow-hidden">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask your personal stylist..."
            className="w-full max-h-[120px] bg-transparent border-none text-sm sm:text-base text-[#101010] placeholder:text-[#8A8781] px-3 sm:px-4 py-3 resize-none focus:ring-0 outline-none min-h-[48px]"
            rows={1}
            disabled={isLoading}
          />
        </div>
        
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className={cn(
            "flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-none transition-colors cursor-pointer",
            value.trim() && !isLoading
              ? "bg-[#101010] text-[#EFEDE8] hover:bg-[#2E2E2E]"
              : "bg-[#DCD9D3] text-[#8A8781] border border-[rgba(16,16,16,0.14)] cursor-not-allowed"
          )}
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </form>
    </div>
  );
}
