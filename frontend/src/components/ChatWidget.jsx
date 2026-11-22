import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  Bot,
  Sparkles,
  Send,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  Wrench,
  User,
  Zap,
  HelpCircle,
  AlertTriangle,
  Flame,
  Info,
  MapPin,
} from "lucide-react";

/** Tiny markdown renderer for bold, links, bullets and line breaks */
function renderReply(text) {
  if (!text) return null;
  return text.split("\n").map((line, i) => {
    const bullet = /^(•|-|\*)\s*/.test(line);
    const cleanLine = bullet ? line.replace(/^(•|-|\*)\s*/, "") : line;
    const parts = cleanLine.split(/\*\*(.+?)\*\*/g);

    return (
      <p key={i} className={bullet ? "flex gap-2 my-1" : "my-1"}>
        {bullet && <span className="shrink-0 text-cyan-400 font-bold">•</span>}
        <span className="leading-relaxed">
          {parts.map((part, j) => {
            if (j % 2 === 1) {
              return (
                <strong key={j} className="font-bold text-white">
                  {part}
                </strong>
              );
            }
            // Check for markdown links: [Text](url)
            const subParts = part.split(/(\[.*?\]\(.*?\))/g);
            return subParts.map((sp, k) => {
              const linkMatch = sp.match(/\[(.*?)\]\((.*?)\)/);
              if (linkMatch) {
                const [, label, href] = linkMatch;
                if (href.startsWith("/")) {
                  return (
                    <Link
                      key={k}
                      to={href}
                      className="font-bold text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200 mx-1"
                    >
                      {label}
                    </Link>
                  );
                }
                return (
                  <a
                    key={k}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200 mx-1"
                  >
                    {label} ↗
                  </a>
                );
              }
              return <span key={k}>{sp}</span>;
            });
          })}
        </span>
      </p>
    );
  });
}

/** Render structured card payload if attached by backend formatter */
function StructuredCard({ card, onAsk }) {
  if (!card) return null;

  if (card.type === "stats") {
    const total = (card.open || 0) + (card.inProgress || 0) + (card.resolved || 0) || 1;
    const openPct = Math.round(((card.open || 0) / total) * 100);
    const inProgPct = Math.round(((card.inProgress || 0) / total) * 100);
    const resPct = Math.round(((card.resolved || 0) / total) * 100);

    return (
      <div className="mt-3 rounded-2xl border border-white/15 bg-white/5 p-3.5 backdrop-blur-xl shadow-lg">
        <p className="text-xs font-bold text-white tracking-wide">{card.title || "Real-time City Metrics"}</p>
        <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-900/80 border border-white/10">
          <div style={{ width: `${openPct}%` }} className="bg-amber-400 shadow-sm" title={`Open: ${card.open}`} />
          <div style={{ width: `${inProgPct}%` }} className="bg-sky-400 shadow-sm" title={`In Progress: ${card.inProgress}`} />
          <div style={{ width: `${resPct}%` }} className="bg-emerald-400 shadow-sm" title={`Resolved: ${card.resolved}`} />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 py-1.5 backdrop-blur-md">
            <span className="font-extrabold text-amber-300">{card.open || 0}</span>
            <p className="text-[10px] text-slate-300">Open</p>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 py-1.5 backdrop-blur-md">
            <span className="font-extrabold text-sky-300">{card.inProgress || 0}</span>
            <p className="text-[10px] text-slate-300">In Progress</p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-1.5 backdrop-blur-md">
            <span className="font-extrabold text-emerald-300">{card.resolved || 0}</span>
            <p className="text-[10px] text-slate-300">Resolved</p>
          </div>
        </div>
      </div>
    );
  }

  if (card.type === "issue" && card.issue) {
    const i = card.issue;
    return (
      <div className="mt-3 rounded-2xl border border-cyan-400/30 bg-white/5 p-3.5 text-xs backdrop-blur-xl shadow-lg">
        <div className="flex items-center justify-between">
          <span className="font-bold text-cyan-300">Issue #{i.id}</span>
          <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-200 border border-cyan-400/30">
            {i.status}
          </span>
        </div>
        <p className="mt-1 font-semibold text-white">{i.title}</p>
        <p className="mt-0.5 text-slate-300 flex items-center gap-1">
          <MapPin className="h-3 w-3 text-cyan-400 shrink-0" />
          <span>{i.location} {i.ward ? `· ${i.ward}` : ""}</span>
        </p>
        <Link
          to={`/issues/${i.id}`}
          className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-200 transition"
        >
          View Full Issue <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    );
  }

  return null;
}

export const QUESTION_CATEGORIES = [
  { id: "all", label: "All (32)", icon: Zap },
  { id: "stats", label: "City Stats", icon: BarChart3 },
  { id: "wards", label: "Wards & Hotspots", icon: Info },
  { id: "utilities", label: "Hazards & Roads", icon: AlertTriangle },
  { id: "sla", label: "SLAs & Speed", icon: Sparkles },
  { id: "emergency", label: "Emergency", icon: Flame },
  { id: "rules", label: "Rules & Workflows", icon: ShieldCheck },
];

export const QUESTION_BANK = [
  // 1. City Stats (5 questions)
  { category: "stats", q: "How many issues are currently open?" },
  { category: "stats", q: "How many complaints are solved and verified?" },
  { category: "stats", q: "How many issues are being fixed right now?" },
  { category: "stats", q: "Show overall city-wide grievance overview" },
  { category: "stats", q: "What is today's total registered civic complaints count?" },

  // 2. Wards & Hotspots (6 questions)
  { category: "wards", q: "Which ward has the most complaints right now?" },
  { category: "wards", q: "How many open issues in Koramangala?" },
  { category: "wards", q: "What are the common complaints in Indiranagar?" },
  { category: "wards", q: "Show recurring problem hotspots in Bengaluru" },
  { category: "wards", q: "Compare Indiranagar and Koramangala grievances" },
  { category: "wards", q: "Which ward has the highest resolution rate?" },

  // 3. Hazards & Roads (6 questions)
  { category: "utilities", q: "Which area has the most potholes and road damage?" },
  { category: "utilities", q: "How many street lights are currently not working?" },
  { category: "utilities", q: "What are the active drinking water supply complaints?" },
  { category: "utilities", q: "Where is garbage and waste overflow most severe?" },
  { category: "utilities", q: "What is the most frequently reported civic category?" },
  { category: "utilities", q: "How many open sewage and drainage overflows exist?" },

  // 4. SLAs & Speed (5 questions)
  { category: "sla", q: "What is the average fix time across the city?" },
  { category: "sla", q: "What is the overall complaint resolution rate?" },
  { category: "sla", q: "Which department has the fastest turnaround time?" },
  { category: "sla", q: "What are the target SLA deadlines for each department?" },
  { category: "sla", q: "How many complaints are currently overdue beyond SLA?" },

  // 5. Emergency & Helplines (4 questions)
  { category: "emergency", q: "What should I do if a live power wire is sparking?" },
  { category: "emergency", q: "What are the official municipal emergency helpline numbers?" },
  { category: "emergency", q: "How do I report an urgent life-safety hazard?" },
  { category: "emergency", q: "Who handles gas pipeline leaks and fire emergencies?" },

  // 6. Platform Rules & Workflows (6 questions)
  { category: "rules", q: "How do I report a new civic issue with photos?" },
  { category: "rules", q: "How does the administrator approval process work?" },
  { category: "rules", q: "How does AI detect duplicate complaints?" },
  { category: "rules", q: "What are the rules and permissions for the three user roles?" },
  { category: "rules", q: "How is my personal privacy and data protected?" },
  { category: "rules", q: "How do field engineers update work order status?" },
];

export default function ChatWidget() {
  const { t, i18n } = useTranslation();
  const { user, isAdmin, isEngineer } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [lastUserPrompt, setLastUserPrompt] = useState("");

  const [history, setHistory] = useState(() => {
    try {
      const saved = sessionStorage.getItem("civicfix_chat_history_v2");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "msg-welcome",
        role: "assistant",
        text: "Welcome to **CivicFix AI Assistant 2.0**!\n\nI am grounded in live municipal database analytics. You can ask about open issues, ward hotspots, department SLAs, or resolution statistics.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const scrollRef = useRef(null);

  // Sync welcome message on language switch if conversation hasn't started
  useEffect(() => {
    setHistory((prev) => {
      if (prev.length === 1 && prev[0].id?.startsWith("msg-welcome")) {
        return [{
          ...prev[0],
          text: t("chat.welcome", "Welcome to **CivicFix AI Assistant 2.0**!\n\nI am grounded in live municipal database analytics. You can ask about open issues, ward hotspots, department SLAs, or resolution statistics."),
        }];
      }
      return prev;
    });
  }, [i18n.language, t]);

  useEffect(() => {
    try {
      sessionStorage.setItem("civicfix_chat_history_v2", JSON.stringify(history));
    } catch {}
  }, [history]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, open, busy]);

  const displayedQuestions = useMemo(() => {
    if (selectedCategory === "all") return QUESTION_BANK;
    return QUESTION_BANK.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const sendMessage = async (messageText) => {
    const text = (messageText || input).trim();
    if (!text || busy) return;

    setLastUserPrompt(text);
    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...history, userMsg];
    setHistory(nextHistory);
    setInput("");
    setBusy(true);

    try {
      const { data } = await api.post("/ai/chat", {
        message: text,
        history: nextHistory.map((m) => ({ role: m.role, content: m.text })),
        language: i18n.language || "en",
      });

      const cardPayload = data.data || data.card;
      const suggestions = data.data?.suggestions || (Array.isArray(data.suggestions) ? data.suggestions : []);

      setHistory((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: "assistant",
          text: data.reply || "I analyzed your query but could not extract a matching record. Please rephrase.",
          card: cardPayload,
          suggestions,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setHistory((prev) => [
        ...prev,
        {
          id: `asst-err-${Date.now()}`,
          role: "assistant",
          text: t("chat.error", "Unable to query the civic database right now. Please verify backend connection and try again."),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = (msgId, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = () => {
    if (!lastUserPrompt || busy) return;
    sendMessage(lastUserPrompt);
  };

  const clearChat = () => {
    setHistory([
      {
        id: "msg-welcome-reset",
        role: "assistant",
        text: t("chat.welcome", "Conversation reset. Feel free to ask any query regarding city issues, department performance, or ward analytics."),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Role pill indicator
  const roleInfo = useMemo(() => {
    if (isAdmin) return { label: "Admin Operations Mode", icon: ShieldCheck, color: "text-purple-300 border-purple-500/30 bg-purple-500/15" };
    if (isEngineer) return { label: "Field Engineer Mode", icon: Wrench, color: "text-cyan-300 border-cyan-500/30 bg-cyan-500/15" };
    if (user) return { label: "Citizen Intelligence Mode", icon: User, color: "text-blue-300 border-blue-500/30 bg-blue-500/15" };
    return { label: "Public Smart City Mode", icon: Bot, color: "text-emerald-300 border-emerald-500/30 bg-emerald-500/15" };
  }, [user, isAdmin, isEngineer]);

  const RoleIcon = roleInfo.icon;

  return (
    <>
      {/* Floating Liquid Glass Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-400 text-white shadow-2xl shadow-cyan-500/30 transition-all duration-300 hover:scale-110 hover:shadow-cyan-400/50 active:scale-95 cursor-pointer ring-2 ring-white/30 backdrop-blur-xl group"
          aria-label="Open CivicFix AI Assistant"
        >
          <Bot className="h-7 w-7 transition-transform group-hover:rotate-12" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-cyan-400 border-2 border-[#070D1C]" />
          </span>
        </button>
      )}

      {/* Floating Liquid Glass Chat Window (Advanced Liquid Glassmorphism 2.0) */}
      {open && (
        <div className="fixed inset-x-2 bottom-2 z-50 flex h-[85vh] max-h-[680px] flex-col rounded-3xl border border-white/20 bg-[#0B152A]/92 shadow-[0_20px_70px_rgba(0,0,0,0.65)] backdrop-blur-3xl sm:bottom-6 sm:inset-x-auto sm:right-6 sm:w-[430px] overflow-hidden ring-1 ring-cyan-500/30">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-white/5 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-cyan-400 p-0.5 shadow-lg shadow-cyan-500/30">
                <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#070D1C]">
                  <Bot className="h-5 w-5 text-cyan-300" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-1.5">
                    <span>CivicFix AI</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/20 px-1.5 py-0.2 rounded border border-cyan-400/30">2.0</span>
                  </h3>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>
                {/* Role badge */}
                <div className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold border ${roleInfo.color}`}>
                  <RoleIcon className="h-2.5 w-2.5" />
                  <span>{roleInfo.label}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {lastUserPrompt && (
                <button
                  type="button"
                  onClick={handleRegenerate}
                  disabled={busy}
                  className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-cyan-300 cursor-pointer disabled:opacity-30"
                  title="Regenerate last response"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={clearChat}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-rose-300 cursor-pointer"
                title="Clear conversation"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
                title="Close chat"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Message List */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {history.map((msg) => {
              const isUserMsg = msg.role === "user";
              const isCopied = copiedId === msg.id;

              return (
                <div key={msg.id} className={`flex flex-col ${isUserMsg ? "items-end" : "items-start"}`}>
                  <div
                    className={`group relative max-w-[85%] rounded-2xl px-4 py-3 shadow-md ${
                      isUserMsg
                        ? "bg-gradient-to-r from-blue-600/90 to-cyan-600/90 text-white rounded-br-xs font-medium border border-cyan-400/40 backdrop-blur-xl shadow-cyan-500/15"
                        : "border border-white/15 bg-white/5 text-slate-100 rounded-bl-xs backdrop-blur-2xl shadow-xl"
                    }`}
                  >
                    <div>{renderReply(msg.text)}</div>
                    {msg.card && <StructuredCard card={msg.card} onAsk={sendMessage} />}

                    {/* Dynamic Suggestions */}
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                        {msg.suggestions.map((s, si) => (
                          <button
                            key={si}
                            type="button"
                            onClick={() => sendMessage(s)}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-semibold text-cyan-200 transition hover:bg-cyan-500/25 hover:text-white cursor-pointer active:scale-95"
                          >
                            <MessageSquare className="h-2.5 w-2.5" />
                            <span>{s}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Message Action Footer: Copy & Timestamp */}
                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-white/5">
                      <span>{msg.timestamp || ""}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-cyan-300 transition cursor-pointer px-1 py-0.5 rounded hover:bg-white/10"
                        title="Copy message"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator Animation */}
            {busy && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-xs border border-white/15 bg-white/5 px-4 py-3 text-cyan-300 backdrop-blur-xl">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="ml-2 text-[11px] text-cyan-200 font-medium">
                      {t("chat.thinking", "Analyzing real-time city data…")}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 32-Question Categorized Library */}
          <div className="border-t border-white/10 px-3.5 py-2.5 bg-black/25 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-cyan-400" />
                <span>{t("chat.suggestionsTitle", "Question Library")} ({QUESTION_BANK.length})</span>
              </p>
              <button
                type="button"
                onClick={() => setShowAllQuestions((v) => !v)}
                className="text-[10px] font-bold text-cyan-300 hover:text-cyan-200 transition flex items-center gap-1 cursor-pointer bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-400/30"
              >
                <span>{showAllQuestions ? t("common.collapse", "Compact View") : `${t("common.viewAll", "Browse All")} ${QUESTION_BANK.length}`}</span>
                {showAllQuestions ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none">
              {QUESTION_CATEGORIES.map((cat) => {
                const count = cat.id === "all" ? QUESTION_BANK.length : QUESTION_BANK.filter((q) => q.category === cat.id).length;
                const CatIcon = cat.icon;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold transition cursor-pointer border ${
                      selectedCategory === cat.id
                        ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md border-cyan-300/40"
                        : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white border-white/10"
                    }`}
                  >
                    <CatIcon className="h-2.5 w-2.5" />
                    <span>{cat.label}</span>
                    <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Question Buttons */}
            <div
              className={`mt-1.5 flex gap-1.5 ${
                showAllQuestions
                  ? "flex-col max-h-48 overflow-y-auto pr-1"
                  : "overflow-x-auto pb-1 scrollbar-none"
              }`}
            >
              {displayedQuestions.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(item.q)}
                  className={`rounded-xl border border-white/10 bg-white/5 text-[11px] font-medium text-slate-200 transition hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200 active:scale-95 text-left cursor-pointer backdrop-blur-md ${
                    showAllQuestions
                      ? "w-full px-3 py-2 flex items-center justify-between"
                      : "shrink-0 px-3 py-1.5"
                  }`}
                >
                  <span>{item.q}</span>
                  {showAllQuestions && <Sparkles className="h-3 w-3 text-cyan-400 shrink-0 ml-2" />}
                </button>
              ))}
            </div>
          </div>

          {/* Liquid Glass Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-white/10 p-3 bg-white/5 backdrop-blur-xl"
          >
            <input
              type="text"
              placeholder={t("chat.placeholder", "Ask anything about municipal issues, SLAs, wards…")}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white placeholder-slate-400 outline-none backdrop-blur-md focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 text-white font-bold transition hover:shadow-cyan-400/40 hover:scale-105 active:scale-95 disabled:opacity-30 cursor-pointer shadow-md shadow-blue-500/25 border border-white/20"
              aria-label={t("chat.send", "Send message")}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
