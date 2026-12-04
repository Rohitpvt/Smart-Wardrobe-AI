"use client";

import { useState, useEffect } from "react";
import { m, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { useChatSessions, useChat } from "@/hooks/use-chat";
import { StylistChatPanel } from "@/components/chat/StylistChatPanel";
import { Plus, MessageSquare, Trash2, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { SidebarListSkeleton } from "@/components/ui/skeleton-loaders";

export default function StylistClient() {
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  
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
    <div className="flex-1 h-[calc(100vh-6rem)] p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
      <m.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex h-full gap-6"
      >
        {/* Left Sidebar: Session List */}
        <div className="w-80 flex-shrink-0 flex flex-col gap-4">
          <button
            onClick={handleNewChat}
            disabled={createSessionMutation.isPending}
            className="flex items-center gap-2 w-full px-4 py-3 bg-brand-purple hover:bg-brand-purple/90 text-white rounded-xl transition-colors disabled:opacity-50"
          >
            <Plus className="w-5 h-5" />
            <span className="font-medium">New Chat</span>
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
                    onClick={() => setActiveSessionId(session.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveSessionId(session.id);
                      }
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl text-left transition-all group cursor-pointer",
                      activeSessionId === session.id
                        ? "bg-white/10 border-white/20 border"
                        : "hover:bg-white/5 border border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <MessageSquare className={cn(
                        "w-4 h-4 flex-shrink-0",
                        activeSessionId === session.id ? "text-brand-purple" : "text-white/40"
                      )} />
                      <span className="text-white/80 truncate text-sm">
                        {session.title || "New Conversation"}
                      </span>
                    </div>
                    <button
                      onClick={(e) => handleDeleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-white/10 rounded-lg transition-all text-white/40 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {sessions.length === 0 && (
                  <div className="text-center p-4 text-white/40 text-sm">
                    No previous conversations
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Area: Chat Panel */}
        <div className="flex-1 relative h-full">
          {!activeSessionId && sessions.length > 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-white/5 border border-white/10 rounded-3xl">
              <div className="w-16 h-16 rounded-2xl bg-brand-purple/20 flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-brand-purple" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">AI Stylist Workspace</h2>
              <p className="text-white/60 max-w-md">
                Select a conversation from the sidebar or start a new one to get personalized fashion advice.
              </p>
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
