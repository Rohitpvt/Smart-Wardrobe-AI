"use client";

import { useState, useEffect } from "react";
import { m } from "framer-motion";
import { useChatSessions, useChat } from "@/hooks/use-chat";
import { StylistChatPanel } from "@/components/chat/StylistChatPanel";
import { Plus, MessageSquare, Trash2, Bot, PanelLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarListSkeleton } from "@/components/ui/skeleton-loaders";

export default function StylistClient() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const { sessionsQuery, createSessionMutation, deleteSessionMutation } = useChatSessions();
  const { sessionQuery, sendMessageMutation, error } = useChat(activeSessionId);

  useEffect(() => {
    if (activeSessionId && pendingMessage) {
      const msg = pendingMessage;
      setPendingMessage(null);
      sendMessageMutation.mutate({ message: msg });
    }
  }, [activeSessionId, pendingMessage, sendMessageMutation]);

  const sessions = sessionsQuery.data || [];
  const currentSession = sessionQuery.data;

  const handleNewChat = async () => {
    const newSession = await createSessionMutation.mutateAsync();
    setActiveSessionId(newSession.id);
    setSidebarOpen(false);
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteSessionMutation.mutateAsync(id);
    if (activeSessionId === id) {
      setActiveSessionId(null);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!activeSessionId) {
      const newSession = await createSessionMutation.mutateAsync();
      setPendingMessage(message);
      setActiveSessionId(newSession.id);
      return;
    }
    
    sendMessageMutation.mutate({ message });
  };

  return (
    <div className="flex-1 h-[calc(100dvh-10rem)] lg:h-[calc(100dvh-6rem)] p-2 sm:p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full flex flex-col">
      {/* Mobile / Tablet Drawer Toggle Bar (<lg) */}
      <div className="flex lg:hidden items-center justify-between gap-2 mb-3 shrink-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2.5 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#101010] rounded-none text-[11px] uppercase tracking-[0.16em] font-medium cursor-pointer"
        >
          <PanelLeft className="w-4 h-4" />
          <span>Sessions ({sessions.length})</span>
        </button>
        <button
          type="button"
          onClick={handleNewChat}
          disabled={createSessionMutation.isPending}
          className="flex items-center gap-2 px-3.5 py-2.5 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[11px] uppercase tracking-[0.16em] font-medium transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      <m.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-1 min-h-0 gap-6 relative"
      >
        {/* Mobile Drawer Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-[#101010]/40 z-40 lg:hidden"
            aria-hidden="true"
          />
        )}

        {/* Left Sidebar: Session List (Drawer on <lg, static sidebar on lg+) */}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-[#EFEDE8] border-r border-[rgba(16,16,16,0.14)] p-4 flex flex-col gap-4 transition-transform duration-300 lg:static lg:z-auto lg:w-80 lg:flex-shrink-0 lg:bg-transparent lg:border-r-0 lg:p-0 lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-[rgba(16,16,16,0.14)]">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#101010]">
              Conversations
            </span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sessions drawer"
              className="p-1.5 text-[#4A4741] hover:text-[#101010] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleNewChat}
            disabled={createSessionMutation.isPending}
            className="flex items-center justify-center gap-2 w-full px-4 py-3.5 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
            {sessionsQuery.isLoading ? (
              <SidebarListSkeleton count={5} />
            ) : (
              <>
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setActiveSessionId(session.id);
                      setSidebarOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveSessionId(session.id);
                        setSidebarOpen(false);
                      }
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-none text-left transition-colors group cursor-pointer border",
                      activeSessionId === session.id
                        ? "bg-[#DCD9D3] border-[#101010] text-[#101010]"
                        : "bg-[#EFEDE8] hover:bg-[#E4E1DC] border-[rgba(16,16,16,0.14)] text-[#4A4741]"
                    )}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <MessageSquare className={cn(
                        "w-4 h-4 flex-shrink-0",
                        activeSessionId === session.id ? "text-[#101010]" : "text-[#8A8781]"
                      )} />
                      <span className="truncate text-sm font-medium">
                        {session.title || "New Conversation"}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      aria-label="Delete conversation"
                      className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-1.5 hover:bg-[#DCD9D3] rounded-none transition-all text-[#8A8781] hover:text-red-800 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {sessions.length === 0 && (
                  <div className="text-center p-4 text-[#8A8781] text-[11px] uppercase tracking-[0.16em]">
                    No previous conversations
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Area: Chat Panel */}
        <div className="flex-1 min-w-0 relative h-full">
          {!activeSessionId && sessions.length > 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 sm:p-8 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none">
              <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-[#101010]" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">AI Stylist Workspace</h2>
              <p className="text-sm sm:text-base text-[#4A4741] max-w-md mb-6">
                Select a conversation from the sidebar or start a new one to get personalized fashion advice.
              </p>
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden ds-btn-secondary"
              >
                Browse Conversations
              </button>
            </div>
          ) : (
            <StylistChatPanel 
              messages={currentSession?.messages || []}
              onSendMessage={handleSendMessage}
              isLoading={sendMessageMutation.isPending || sessionQuery.isLoading}
              error={error}
            />
          )}
        </div>
      </m.div>
    </div>
  );
}
