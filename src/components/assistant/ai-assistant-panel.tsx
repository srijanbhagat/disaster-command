"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ArrowUp, LifeBuoy, Sparkles, TrendingUp, Cpu, CheckCircle2, Zap } from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { assistantConversation, assistantInsights } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { AssistantInsight, AssistantMessage } from "@/types";
import { generateAIResponse, fetchAIResponseFromAPI, AI_MODELS, type ActionRecommendation } from "@/lib/ai-assistant-engine";

const insightIcons: Record<AssistantInsight["kind"], typeof Sparkles> = {
  alert: AlertTriangle,
  recommendation: LifeBuoy,
  forecast: TrendingUp,
  status: Sparkles,
};

const insightStyles: Record<AssistantInsight["kind"], string> = {
  alert: "bg-critical-50 text-critical-600 dark:bg-critical-900/30 dark:text-critical-400",
  recommendation: "bg-accent-50 text-accent-600 dark:bg-accent-900/30 dark:text-accent-400",
  forecast: "bg-warning-50 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400",
  status: "bg-success-50 text-success-600 dark:bg-success-900/30 dark:text-success-400",
};

function FormattedMarkdown({ content }: { content: string }) {
  const parts = content.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={idx} className="font-bold text-ink dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}

interface DashboardChatMessage extends AssistantMessage {
  actions?: ActionRecommendation[];
}

export function AiAssistantPanel() {
  const router = useRouter();
  const [messages, setMessages] = useState<DashboardChatMessage[]>(() =>
    assistantConversation.map((m) => ({ ...m }))
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [executedCommands, setExecutedCommands] = useState<string[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: DashboardChatMessage = {
      id: `WIDGET-${Date.now()}`,
      role: "operator",
      content: input,
      timestamp: new Date().toISOString(),
    };

    const updatedMsgs = [...messages, userMsg];
    setMessages(updatedMsgs);
    const sentInput = input;
    setInput("");
    setIsTyping(true);

    const storedKey = typeof window !== "undefined" ? localStorage.getItem("sahyog_user_api_key") || "" : "";

    const response = await fetchAIResponseFromAPI(sentInput, "sahyog-v2", storedKey);
    const assistantMsg: DashboardChatMessage = {
      id: `WIDGET-${Date.now() + 1}`,
      role: "assistant",
      content: response.text,
      actions: response.actions,
      timestamp: new Date().toISOString(),
    };
    setMessages([...updatedMsgs, assistantMsg]);
    setIsTyping(false);
  };

  const handleAction = (act: ActionRecommendation, msgId: string) => {
    if (act.href) {
      router.push(act.href);
      return;
    }
    const key = `${msgId}-${act.actionId}`;
    if (executedCommands.includes(key)) return;
    setExecutedCommands((prev) => [...prev, key]);

    const confirmMsg: DashboardChatMessage = {
      id: `WIDGET-CONF-${Date.now()}`,
      role: "assistant",
      content: `✅ Command Dispatched: "${act.label}" executed successfully.`,
      timestamp: new Date().toISOString(),
    };
    setTimeout(() => {
      setMessages((prev) => [...prev, confirmMsg]);
    }, 300);
  };

  return (
    <GlassPanel strong className="flex h-full flex-col p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-ink/5 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 shadow-glow-accent">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink dark:text-white">
              AI command assistant
            </h2>
            <p className="text-xs text-ink-muted dark:text-slate-400 flex items-center gap-1">
              <Cpu className="h-3 w-3 text-accent-600 dark:text-accent-400" />
              Sahyog Commander v2.4
            </p>
          </div>
        </div>

        <button
          onClick={() => router.push("/dashboard/assistant")}
          className="text-xs font-semibold text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300 transition-colors"
        >
          Full View &rarr;
        </button>
      </div>

      {/* Insight cards */}
      <div className="mt-3 flex flex-col gap-2">
        {assistantInsights.slice(0, 2).map((insight, i) => {
          const Icon = insightIcons[insight.kind];
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
              className="rounded-xl border border-ink/5 bg-canvas-elevated/40 p-2.5 dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-start gap-2">
                <div className={cn("rounded-lg p-1.5 shrink-0 mt-0.5", insightStyles[insight.kind])}>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink dark:text-white truncate">
                    {insight.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted dark:text-slate-400 line-clamp-2">
                    {insight.detail}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Conversation Area */}
      <div
        ref={chatScrollRef}
        className="mt-3 flex-1 min-h-[180px] space-y-2.5 overflow-y-auto border-t border-ink/5 pt-3 dark:border-white/10 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn("flex flex-col", message.role === "operator" ? "items-end" : "items-start")}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm",
                message.role === "operator"
                  ? "bg-accent-600 text-white rounded-br-none"
                  : "bg-canvas-elevated border border-ink/10 dark:bg-[#1E2A3B] dark:border-white/10 dark:text-white rounded-bl-none"
              )}
            >
              <div className="whitespace-pre-wrap">
                <FormattedMarkdown content={message.content} />
              </div>

              {/* Action Buttons */}
              {message.actions && message.actions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1 pt-1.5 border-t border-ink/10 dark:border-white/10">
                  {message.actions.map((act) => {
                    const isDone = executedCommands.includes(`${message.id}-${act.actionId}`);
                    return (
                      <button
                        key={act.actionId}
                        onClick={() => handleAction(act, message.id)}
                        disabled={isDone}
                        className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold transition-all ${
                          isDone
                            ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                            : "bg-accent-600 text-white hover:bg-accent-700"
                        }`}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <Zap className="h-3 w-3 text-amber-300" />
                            <span>{act.label}</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-center gap-1.5 rounded-xl bg-canvas-elevated border border-ink/10 px-3 py-2 dark:bg-[#1E2A3B] dark:border-white/10">
                <Sparkles className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400 animate-spin" />
                <span className="text-[11px] text-ink-muted dark:text-slate-400">Sahyog LLM thinking...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div className="mt-3 flex items-center gap-2 rounded-xl border border-ink/10 bg-canvas-elevated/80 p-1 pl-3 dark:border-white/10 dark:bg-[#1E2A3B]">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask AI about flood sectors, boats, hospitals..."
          className="flex-1 bg-transparent text-xs text-ink placeholder:text-ink-muted focus:outline-none dark:text-white dark:placeholder:text-slate-500"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-600 text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
          aria-label="Send message"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>
    </GlassPanel>
  );
}