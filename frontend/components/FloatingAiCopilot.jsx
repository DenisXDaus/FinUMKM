"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Maximize2, Minimize2, Pencil, Send, X } from "lucide-react";
import { useFinance } from "@/context/FinanceContext";
import ClickSpark from "@/components/reactbits/ClickSpark";
import InteractiveClayRobot from "@/components/InteractiveClayRobot";

const PAGE_CONTEXT_MAP = {
  "/dashboard": {
    label: "Membaca: Dasbor",
    chips: ["Cek menu boncos GoFood", "Prediksi Kas", "Pengingat WA Bu Sari"],
  },
  "/catat": {
    label: "Membaca: Catat Cepat",
    chips: ["Cek menu boncos GoFood", "Prediksi Kas"],
  },
  "/persetujuan": {
    label: "Membaca: Persetujuan AI",
    chips: ["Cek dampak telur naik", "Cek menu boncos GoFood"],
  },
  "/menu-aplikasi": {
    label: "Membaca: Menu & Aplikasi",
    chips: ["Menu mana boncos di GoFood?", "Cek dampak telur naik"],
  },
  "/tagihan": {
    label: "Membaca: Tagihan",
    chips: ["Siapkan WA untuk Bu Sari", "Apakah kas aman 30 hari?"],
  },
  "/prediksi": {
    label: "Membaca: Prediksi Kas",
    chips: ["Apakah kas aman 30 hari?", "Siapkan WA untuk Bu Sari"],
  },
  "/rekap": {
    label: "Membaca: Rekap PDF",
    chips: ["Berapa cicilan aman usaha?", "Prediksi Kas"],
  },
  "/profil": {
    label: "Membaca: Profil Usaha",
    chips: ["Cek menu boncos GoFood", "Prediksi Kas"],
  },
};

export default function FloatingAiCopilot() {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const {
    copilotOpen,
    setCopilotOpen,
    copilotMessages,
    generateCopilotReply,
    appendCopilotExchange,
    resolveInlineCopilotProposal,
    pendingApprovalsCount,
  } = useFinance();

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const scrollRef = useRef(null);

  const pageMeta = useMemo(
    () => PAGE_CONTEXT_MAP[pathname] || PAGE_CONTEXT_MAP["/dashboard"],
    [pathname]
  );

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [copilotMessages, isTyping, copilotOpen]);

  if (pathname === "/login" || pathname === "/" || pathname === "/landing") return null;

  const triggerHappyCelebration = () => {
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 1800);
  };

  const handleSend = async (promptText) => {
    const clean = (promptText ?? input).trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      timestamp: "Baru saja",
      text: clean,
    };

    setInput("");
    setIsTyping(true);

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(`${apiBase}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, page: pathname }),
        signal: AbortSignal.timeout(20_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Backend chatbot tidak merespons.");

      const reply = {
        id: `msg-ai-${Date.now()}`,
        role: "assistant",
        timestamp: "Baru saja",
        text: data.reply,
        proposal: data.proposal
          ? {
              kind: data.proposal.kind,
              proposalId: data.proposal.proposalId,
              title: data.proposal.title,
              beforeText: data.proposal.beforeText,
              afterText: data.proposal.afterText,
              status: data.proposal.status,
              action: data.proposal.action,
              entity: data.proposal.entity,
              matchName: data.proposal.matchName,
              payload: data.proposal.payload,
            }
          : null,
      };
      appendCopilotExchange(userMsg, reply);
      triggerHappyCelebration();
    } catch (error) {
      appendCopilotExchange(userMsg, {
        id: `msg-ai-${Date.now()}`,
        role: "assistant",
        timestamp: "Baru saja",
        text: `Maaf, saya belum bisa terhubung ke backend: ${error.message}`,
        proposal: null,
      });
    } finally {
      setIsTyping(false);
    }
  };

  const renderFormattedText = (raw) => {
    const parts = (raw || "").split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-[#1E2438]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const robotMood = isTyping ? "thinking" : celebrating ? "happy" : "idle";

  return (
    <>
      {/* Tombol Pemicu Maskot Ringan (Robot 3D penuh aktif saat jendela chat dibuka) */}
      {!copilotOpen && (
        <div className="no-print fixed bottom-[84px] right-3 z-40 lg:bottom-5 lg:right-6">
          <button
            type="button"
            aria-label="Buka AI Copilot FinUMKM"
            onClick={() => setCopilotOpen(true)}
            className="clay-card group relative flex items-center gap-2 overflow-visible rounded-full px-2.5 py-1.5 transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus:outline-none lg:pl-2.5 lg:pr-4"
          >
            <InteractiveClayRobot size="sm" headOnly still className="h-10 w-10 shrink-0" />
            <div className="hidden text-left lg:block">
              <span className="block text-xs font-bold text-slate-100">
                AI Copilot
              </span>
              <span className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Tanya saya
              </span>
            </div>

            {pendingApprovalsCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-slate-900 bg-red-500 px-1 text-[10px] font-bold text-white tabular-nums shadow">
                {pendingApprovalsCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Jendela Chat Mengambang dengan Robot 3D Interaktif di Atas Panel */}
      <AnimatePresence>
        {copilotOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCopilotOpen(false)}
              className="no-print fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-[1px] lg:hidden"
            />

            <motion.aside
              role="dialog"
              aria-label="AI Copilot FinUMKM"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.9, y: 24 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 20 }
              }
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className={`no-print fixed z-50 flex flex-col ${
                isExpanded
                  ? "inset-x-3 bottom-4 top-14 lg:bottom-6 lg:left-auto lg:right-6 lg:top-auto lg:h-[630px] lg:w-[440px]"
                  : "inset-x-3 bottom-[84px] max-h-[76vh] lg:bottom-6 lg:left-auto lg:right-6 lg:h-[530px] lg:w-[355px]"
              }`}
            >
              {/* Maskot Robot Barista 3D Interaktif Menyembul di Atas Kartu (Bisa disentuh/diklik!) */}
              <div
                title="Klik robot untuk menyapa!"
                className="-mb-8 flex justify-end pr-3 lg:justify-center lg:pr-0"
              >
                <InteractiveClayRobot
                  size="lg"
                  mood={robotMood}
                  showBody
                  interactivePoke
                />
              </div>

              {/* Kartu Utama Chat — Smoked Frosted Glass */}
              <div className="clay-card relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <InteractiveClayRobot size="sm" headOnly still className="h-9 w-9 shrink-0" />
                    <div>
                      <h2 className="text-xs font-bold text-slate-100 sm:text-sm">
                        AI Copilot FinUMKM
                      </h2>
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isTyping
                              ? "animate-ping bg-sky-400"
                              : "bg-emerald-400"
                          }`}
                        />
                        {isTyping ? "Sedang menghitung..." : pageMeta.label}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setIsExpanded((v) => !v)}
                      aria-label={isExpanded ? "Perkecil" : "Perbesar"}
                      className="hidden h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white lg:inline-flex"
                    >
                      {isExpanded ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCopilotOpen(false)}
                      aria-label="Tutup chat"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Daftar Pesan */}
                <div
                  ref={scrollRef}
                  className="flex-1 space-y-2.5 overflow-y-auto bg-slate-950/35 px-3.5 py-3"
                >
                  {copilotMessages.map((msg) => {
                    const isUser = msg.role === "user";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                            isUser
                              ? "bg-gradient-to-b from-blue-400 to-blue-600 font-medium text-white shadow-[0_6px_14px_rgba(59, 130, 246,0.35)]"
                              : "border border-white/10 bg-stone-900/75 text-stone-200"
                          }`}
                        >
                          {renderFormattedText(msg.text)}

                          {/* Kartu Usulan HITL Mini di Dalam Chat */}
                          {msg.proposal && (
                            <div className="mt-2.5 rounded-xl border border-white/15 bg-slate-900/75 p-2.5">
                              <p className="text-[11px] font-bold text-white">
                                {msg.proposal.title}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
                                {msg.proposal.beforeText} →{" "}
                                <span className="font-bold text-emerald-400">
                                  {msg.proposal.afterText}
                                </span>
                              </p>

                              {editingMsgId === msg.id && (
                                <div className="mt-2 flex items-center gap-1.5">
                                  <input
                                    type="number"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="clay-inset w-full px-2.5 py-1 text-xs font-bold tabular-nums"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      resolveInlineCopilotProposal(
                                        msg.id,
                                        "DISETUJUI",
                                        editValue
                                      );
                                      setEditingMsgId(null);
                                      triggerHappyCelebration();
                                    }}
                                    className="clay-button-mint rounded-lg px-2.5 py-1 text-[11px]"
                                  >
                                    OK
                                  </button>
                                </div>
                              )}

                              {msg.proposal.status === "MENUNGGU" &&
                                editingMsgId !== msg.id && (
                                  <div className="mt-2 flex items-center justify-end gap-1.5">
                                    {msg.proposal.suggestedPrice && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingMsgId(msg.id);
                                          setEditValue(
                                            String(msg.proposal.suggestedPrice)
                                          );
                                        }}
                                        className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-white/20"
                                      >
                                        <Pencil className="mr-0.5 inline h-2.5 w-2.5" />
                                        Edit
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() =>
                                        resolveInlineCopilotProposal(
                                          msg.id,
                                          "DITOLAK"
                                        )
                                      }
                                      className="rounded-lg bg-red-500/20 px-2 py-1 text-[10px] font-semibold text-red-300 hover:bg-red-500/30"
                                    >
                                      Tolak
                                    </button>
                                    <ClickSpark sparkColor="#22C55E">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          resolveInlineCopilotProposal(
                                            msg.id,
                                            "DISETUJUI"
                                          );
                                          triggerHappyCelebration();
                                        }}
                                        className="clay-button-mint rounded-lg px-3 py-1 text-[11px]"
                                      >
                                        Setujui
                                      </button>
                                    </ClickSpark>
                                  </div>
                                )}

                              {msg.proposal.status !== "MENUNGGU" && (
                                <div className="mt-1.5 text-right">
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                      msg.proposal.status === "DISETUJUI"
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : "bg-red-500/20 text-red-300"
                                    }`}
                                  >
                                    {msg.proposal.status}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {isTyping && (
                    <div className="flex items-start">
                      <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-slate-800/70 px-3.5 py-2.5">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.24s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.12s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" />
                      </div>
                    </div>
                  )}
                </div>

                {/* Chip Pertanyaan Cepat & Input */}
                <div className="border-t border-white/10 bg-slate-900/50 px-3 pb-3 pt-2">
                  <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2">
                    {pageMeta.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSend(chip)}
                        className="clay-button-secondary shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-200"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Tanya AI Copilot..."
                      className="clay-inset flex-1 rounded-full px-3.5 py-2 text-xs font-medium text-slate-100 placeholder:text-slate-400"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      aria-label="Kirim"
                      className="clay-button-primary h-8 w-8 shrink-0 rounded-full p-0"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
