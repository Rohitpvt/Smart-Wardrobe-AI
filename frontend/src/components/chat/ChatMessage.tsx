import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { ChatMessage as IChatMessage } from "@/types/chat";
import { ActionCard } from "./ActionCard";
import { Bot, User as UserIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: IChatMessage;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isAssistant = message.role === "assistant";

  // Format content by splitting newlines into paragraphs
  const renderContent = (content: string) => {
    return content.split("\n").map((line, i) => {
      if (!line.trim()) return <br key={i} />;
      return (
        <p key={i} className="mb-2 last:mb-0 leading-relaxed">
          {line}
        </p>
      );
    });
  };

  return (
    <m.div
      variants={fadeUp}
      className={cn(
        "flex w-full gap-2.5 sm:gap-4 py-3 sm:py-4",
        isAssistant ? "justify-start" : "justify-end"
      )}
    >
      {/* Avatar (Assistant) */}
      {isAssistant && (
        <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-none bg-[#E4E1DC] flex items-center justify-center border border-[rgba(16,16,16,0.14)]">
          <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#101010]" />
        </div>
      )}

      {/* Message Bubble */}
      <div
        className={cn(
          "max-w-[85%] sm:max-w-[80%] min-w-0 flex flex-col gap-2",
          !isAssistant && "items-end"
        )}
      >
        <div
          className={cn(
            "px-3 sm:px-4 py-2.5 sm:py-3 rounded-none border break-words",
            isAssistant
              ? "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)] text-[#101010]"
              : "bg-[#101010] border-[#101010] text-[#EFEDE8]"
          )}
        >
          {message.content && (
            <div className="text-sm sm:text-[15px]">{renderContent(message.content)}</div>
          )}

          {/* Reasoning UI (Explainability layer) */}
          {message.reasoning && message.reasoning.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[rgba(16,16,16,0.14)]">
              <div className="flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#101010]" />
                <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#101010]">
                  Stylist Reasoning
                </span>
              </div>
              <ul className="flex flex-col gap-1.5">
                {message.reasoning.map((reason, idx) => (
                  <li key={idx} className="text-sm text-[#4A4741] flex items-start gap-2">
                    <span className="text-[#8A8781] mt-0.5">•</span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Action Cards */}
        {message.tool_invocations && message.tool_invocations.length > 0 && (
          <div className="flex flex-col gap-2 w-full">
            {message.tool_invocations.map((action, idx) => (
              <ActionCard key={idx} action={action} />
            ))}
          </div>
        )}
        
        {/* Timestamp */}
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#8A8781] mt-1 px-1">
          {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Avatar (User) */}
      {!isAssistant && (
        <div className="flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-none bg-[#101010] flex items-center justify-center border border-[#101010]">
          <UserIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EFEDE8]" />
        </div>
      )}
    </m.div>
  );
}
