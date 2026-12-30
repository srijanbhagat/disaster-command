"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowUp,
  AlertTriangle,
  TrendingUp,
  LifeBuoy,
  Info,
  Clock,
  Cpu,
  CheckCircle2,
  RefreshCw,
  Zap,
  Key,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { SectionShell } from "@/components/ui/section-shell";
import { Topbar } from "@/components/layout/topbar";
import { assistantConversation, assistantInsights as initialInsights } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import type { AssistantMessage, AssistantInsight } from "@/types";
import {
  AI_MODELS,
  generateAIResponse,
  fetchAIResponseFromAPI,
  type StructuredAIResponse,
  type ActionRecommendation,
} from "@/lib/ai-assistant-engine";

const insightKindConfig: Record<AssistantInsight["kind"], { icon: React.ElementType; bg: string; text: string }> = {
  alert: { icon: AlertTriangle, bg: "bg-critical-50 dark:bg-critical-900/30", text: "text-critical-600 dark:text-critical-400" },
  forecast: { icon: TrendingUp, bg: "bg-warning-50 dark:bg-warning-900/30", text: "text-warning-600 dark:text-warning-400" },
  recommendation: { icon: LifeBuoy, bg: "bg-accent-50 dark:bg-accent-900/30", text: "text-accent-600 dark:text-accent-400" },
  status: { icon: Info, bg: "bg-success-50 dark:bg-success-900/30", text: "text-success-600 dark:text-success-400" },
};

const SUGGESTED_PROMPTS = [
  "What are the highest-priority actions right now?",
  "Summarize resource gaps in Bhojpur sector",
  "Which hospitals are near capacity?",
  "Show evacuation route status",
  "Estimate flood peak time for Patna district",
];

interface ChatMessageWithMetadata extends AssistantMessage {
  priority?: "critical" | "high" | "moderate" | "normal";
  actions?: ActionRecommendation[];
  executedActions?: string[];
  summaryMetrics?: { label: string; value: string }[];
}

const STORAGE_KEY = "sahyog_assistant_chat_history_v1";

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

export default function AssistantPage() {
  const router = useRouter();
  const [selectedModelId] = useState<string>("sahyog-ai");

  const [insights, setInsights] = useState<AssistantInsight[]>(initialInsights);
  const [messages, setMessages] = useState<ChatMessageWithMetadata[]>(() => {
    return assistantConversation.map((m) => ({ ...m }));
  });

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [executedCommands, setExecutedCommands] = useState<string[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const [userApiKey, setUserApiKey] = useState<string>("");
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState<false | true>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>("");

  const activeModel = AI_MODELS.find((m) => m.id === selectedModelId) || AI_MODELS[0];

  // Restore chat history & API key from localStorage
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem("sahyog_user_api_key");
      if (storedKey) {
        setUserApiKey(storedKey);
        setApiKeyInput(storedKey);
      }
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // Fallback
    }
  }, []);

  const saveApiKey = (key: string) => {
    const trimmed = key.trim();
    setUserApiKey(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem("sahyog_user_api_key", trimmed);
      } else {
        localStorage.removeItem("sahyog_user_api_key");
      }
    } catch {}
    setApiKeyModalOpen(false);
  };

  // Persist chat history
  const persistMessages = useCallback((newMsgs: ChatMessageWithMetadata[]) => {
    setMessages(newMsgs);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newMsgs));
    } catch (err) {
      console.error("Failed to save assistant chat history", err);
    }
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessageWithMetadata = {
      id: `MSG-${Date.now()}`,
      role: "operator",
      content: text,
      timestamp: new Date().toISOString(),
    };

    const updatedWithUser = [...messages, userMsg];
    persistMessages(updatedWithUser);

    setInput("");
    setIsTyping(true);

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role === "operator" ? "user" : "assistant",
      content: m.content,
    }));

    const aiResponse: StructuredAIResponse = await fetchAIResponseFromAPI(
      text,
      selectedModelId,
      userApiKey,
      historyPayload
    );

    const assistantMsg: ChatMessageWithMetadata = {
      id: `MSG-${Date.now() + 1}`,
      role: "assistant",
      content: aiResponse.text,
      priority: aiResponse.priority,
      actions: aiResponse.actions,
      summaryMetrics: aiResponse.summaryMetrics,
      timestamp: new Date().toISOString(),
    };

    persistMessages([...updatedWithUser, assistantMsg]);
    setIsTyping(false);
  }, [messages, persistMessages, selectedModelId, userApiKey]);

  const handleExecuteAction = (action: ActionRecommendation, msgId: string) => {
    if (action.href) {
      router.push(action.href);
      return;
    }

    // Record action execution
    const executionKey = `${msgId}-${action.actionId}`;
    if (executedCommands.includes(executionKey)) return;

    setExecutedCommands((prev) => [...prev, executionKey]);

    // Send automated system confirmation in chat
    const systemConfirmMsg: ChatMessageWithMetadata = {
      id: `MSG-CONF-${Date.now()}`,
      role: "assistant",
      content: `✅ **Operational Command Executed**: "${action.label}" has been dispatched to state response telemetry. System units updated.`,
      priority: "normal",
      timestamp: new Date().toISOString(),
    };

    setTimeout(() => {
      persistMessages([...messages, systemConfirmMsg]);
    }, 400);
  };

  const handleGenerateFreshInsight = () => {
    const newInsight: AssistantInsight = {
      id: `INS-${Date.now()}`,
      title: "Real-time Telemetry Brief",
      detail: `Fresh AI scan (${activeModel.name}): Brahmaputra gauge elevated +2.1m. Sadar Arrah hospital bed availability critical. 4 boat units requested.`,
      timestamp: new Date().toISOString(),
      kind: "alert",
    };
    setInsights((prev) => [newInsight, ...prev]);
  };

  return (
    <>
      <Topbar title="AI command assistant" subtitle="Sahyog Intelligence · Real-time Operational Support" />
      <SectionShell
        icon={Sparkles}
        iconColor="bg-accent-600"
        title="AI assistant"
        subtitle="Real-time situational intelligence, automated recommendations, and emergency command actions"
        stats={[
          { label: "Insights active", value: insights.length, color: "accent" },
          { label: "Active sectors", value: "4 Sectors", color: "default" },
          { label: "AI Model", value: activeModel.name, color: "success" },
        ]}
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Left Side: Insights Feed */}
          <div className="flex flex-col gap-3 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-ink dark:text-white">Live AI Insights</p>
              <button
                onClick={handleGenerateFreshInsight}
                className="flex items-center gap-1 text-[11px] font-medium text-accent-600 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300 transition-colors"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Refresh Scan</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-[calc(100vh-16rem)] overflow-y-auto thin-scrollbar pr-1">
              {insights.map((insight, i) => {
                const { icon: Icon, bg, text } = insightKindConfig[insight.kind];
                return (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <GlassPanel interactive className="p-3.5">
                      <div className="flex items-start gap-2.5">
                        <div className={cn("mt-0.5 shrink-0 rounded-lg p-1.5", bg)}>
                          <Icon className={cn("h-3.5 w-3.5", text)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-ink dark:text-white truncate">{insight.title}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-ink-muted dark:text-slate-400">{insight.detail}</p>
                          <div className="mt-2 flex items-center gap-1 text-[10px] text-ink-muted dark:text-slate-500">
                            <Clock className="h-2.5 w-2.5" />
                            {new Date(insight.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </div>
                      </div>
                    </GlassPanel>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Side: Interactive AI Assistant Chat Engine */}
          <GlassPanel strong className="flex flex-col lg:col-span-2" style={{ height: "calc(100vh - 12rem)" }}>
            {/* Header with AI Model Selector */}
            <div className="flex items-center justify-between border-b border-ink/5 p-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-600 shadow-glow-accent">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-ink dark:text-white">Sahyog Intelligence</p>
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      LIVE
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted dark:text-slate-400">
                    Active disaster telemetry · Bihar & National Basins
                  </p>
                </div>
              </div>

              {/* AI Model & API Key Selector */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setApiKeyModalOpen(true)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    userApiKey
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-ink/10 bg-canvas-elevated/80 text-ink hover:bg-canvas-elevated dark:border-white/10 dark:bg-white/5 dark:text-white"
                  }`}
                  title="Configure AI Model API Key"
                >
                  <Key className="h-3.5 w-3.5 text-amber-500" />
                  <span className="hidden sm:inline">{userApiKey ? "API Connected" : "Connect AI Key"}</span>
                </button>

                <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-canvas-elevated/80 px-3 py-1.5 text-xs font-medium text-ink dark:border-white/10 dark:bg-white/5 dark:text-white">
                  <Cpu className="h-3.5 w-3.5 text-accent-600 dark:text-accent-400" />
                  <span>{activeModel.name}</span>
                  <span className="rounded bg-accent-500/20 px-1.5 py-0.5 text-[9px] font-bold text-accent-700 dark:text-accent-300">
                    {userApiKey ? "Live Gemini / OpenAI API" : "Live Local AI"}
                  </span>
                </div>
              </div>
            </div>

            {/* Conversation Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [scrollbar-width:none] space-y-4 p-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={cn("flex flex-col", msg.role === "operator" ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
                      msg.role === "operator"
                        ? "bg-accent-600 text-white rounded-br-none"
                        : "bg-canvas-elevated border border-ink/10 dark:bg-[#1E2A3B] dark:border-white/10 dark:text-white rounded-bl-none"
                    )}
                  >
                    {/* Message Body */}
                    <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm whitespace-pre-wrap">
                      <FormattedMarkdown content={msg.content} />
                    </div>

                    {/* Summary Metrics Cards */}
                    {msg.summaryMetrics && msg.summaryMetrics.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-ink/10 dark:border-white/10">
                        {msg.summaryMetrics.map((m, idx) => (
                          <div key={idx} className="rounded-lg bg-ink/5 dark:bg-white/5 p-2 text-left">
                            <p className="text-[10px] text-ink-muted dark:text-slate-400">{m.label}</p>
                            <p className="text-xs font-bold text-accent-700 dark:text-accent-400">{m.value}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Interactive Action Recommendations */}
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-ink/10 dark:border-white/10">
                        {msg.actions.map((act) => {
                          const isExecuted = executedCommands.includes(`${msg.id}-${act.actionId}`);
                          return (
                            <button
                              key={act.actionId}
                              onClick={() => handleExecuteAction(act, msg.id)}
                              disabled={isExecuted}
                              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                                isExecuted
                                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 cursor-default"
                                  : "bg-accent-600 text-white hover:bg-accent-700 shadow-sm active:scale-95"
                              }`}
                            >
                              {isExecuted ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                  <span>Executed</span>
                                </>
                              ) : (
                                <>
                                  <Zap className="h-3.5 w-3.5 text-amber-300" />
                                  <span>{act.label}</span>
                                </>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <p className={cn("mt-1.5 text-[10px] text-right", msg.role === "operator" ? "text-white/70" : "text-ink-muted dark:text-slate-400")}>
                      {new Date(msg.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex items-center gap-2 rounded-2xl bg-canvas-elevated border border-ink/10 px-4 py-3 dark:bg-[#1E2A3B] dark:border-white/10">
                      <Sparkles className="h-4 w-4 text-accent-600 dark:text-accent-400 animate-spin" />
                      <span className="text-xs text-ink-muted dark:text-slate-400">{activeModel.name} generating response...</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Suggested Prompts Toolbar */}
            <div className="border-t border-ink/5 px-4 pt-3 dark:border-white/10">
              <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="shrink-0 rounded-xl border border-ink/10 bg-canvas-elevated/80 px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-accent-300/50 hover:bg-accent-50 hover:text-accent-700 dark:border-white/10 dark:bg-[#1E2A3B] dark:text-slate-300 dark:hover:bg-accent-900/30 dark:hover:text-accent-400"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className="border-t border-ink/5 p-4 dark:border-white/10">
              <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-canvas-elevated/80 p-1.5 pl-4 dark:border-white/10 dark:bg-[#1E2A3B]">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
                  placeholder={`Ask ${activeModel.name} about resources, forecasts, sectors, or action plans…`}
                  className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isTyping}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
                  aria-label="Send message"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </div>
          </GlassPanel>
        </div>

        {/* API Key Modal */}
        <AnimatePresence>
          {apiKeyModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
              onClick={() => setApiKeyModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-ink/10 bg-canvas-elevated p-6 shadow-2xl dark:border-white/10 dark:bg-[#121A27]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                    <Key className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink dark:text-white">AI Model Connection</h3>
                    <p className="text-xs text-ink-muted dark:text-slate-400">Connect Google Gemini or OpenAI API Key</p>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <p className="text-xs leading-relaxed text-ink-muted dark:text-slate-300">
                    Enter your <strong>Google Gemini API Key</strong> or <strong>OpenAI / Groq API Key</strong> to enable live, unlimited external AI reasoning. If left empty, Sahyog will run on its built-in live disaster engine.
                  </p>

                  <div>
                    <label className="text-[11px] font-semibold text-ink dark:text-white uppercase tracking-wider block mb-1">
                      API Key
                    </label>
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="AIzaSy... or sk-..."
                      className="w-full rounded-xl border border-ink/10 bg-canvas-elevated/80 px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-accent-500 dark:border-white/10 dark:bg-[#1A2332] dark:text-white"
                    />
                  </div>

                  {userApiKey && (
                    <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      <span>Custom API key currently active in session.</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-end gap-2">
                  {userApiKey && (
                    <button
                      type="button"
                      onClick={() => {
                        setApiKeyInput("");
                        saveApiKey("");
                      }}
                      className="rounded-xl px-3 py-2 text-xs font-semibold text-critical-600 hover:bg-critical-50 dark:text-critical-400 dark:hover:bg-critical-900/30 transition-colors"
                    >
                      Clear Key
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setApiKeyModalOpen(false)}
                    className="rounded-xl px-3.5 py-2 text-xs font-medium text-ink-muted hover:bg-ink/5 dark:text-slate-400 dark:hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => saveApiKey(apiKeyInput)}
                    className="rounded-xl bg-accent-600 px-4 py-2 text-xs font-semibold text-white shadow-glow-accent hover:bg-accent-700 transition-all"
                  >
                    Save & Connect
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </SectionShell>
    </>
  );
}