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
    label: "Halaman: Beranda",
    chips: ["Menu mana yang untungnya tipis?", "Apakah uang kas aman 30 hari?", "Bantu ingatkan tagihan Bu Sari"],
  },
  "/catat": {
    label: "Halaman: Catat & Tagihan",
    chips: ["Menu mana yang untungnya tipis?", "Apakah uang kas aman 30 hari?"],
  },
  "/persetujuan": {
    label: "Halaman: Saran Harga",
    chips: ["Cek dampak harga telur naik", "Menu mana yang untungnya tipis?"],
  },
  "/menu": {
    label: "Halaman: Menu & Harga",
    chips: ["Menu mana yang untungnya tipis?", "Cek dampak harga telur naik"],
  },
  "/tagihan": {
    label: "Halaman: Pesanan Belum Lunas",
    chips: ["Bantu ingatkan tagihan Bu Sari", "Apakah uang kas aman 30 hari?"],
  },
  "/prediksi": {
    label: "Halaman: Perkiraan Kas",
    chips: ["Apakah uang kas aman 30 hari?", "Bantu ingatkan tagihan Bu Sari"],
  },
  "/rekap": {
    label: "Halaman: Laporan",
    chips: ["Berapa batas cicilan aman?", "Apakah uang kas aman 30 hari?"],
  },
  "/profil": {
    label: "Halaman: Pengaturan Warung",
    chips: ["Menu mana yang untungnya tipis?", "Apakah uang kas aman 30 hari?"],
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
      const reply = await generateCopilotReply(clean, pathname);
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
      {/* Tombol Pemicu Asisten Warung */}
      {!copilotOpen && (
        <div className="no-print fixed bottom-[88px] right-3 z-40 lg:bottom-5 lg:right-6">
          <button
            type="button"
            aria-label="Buka Asisten Warung"
            onClick={() => setCopilotOpen(true)}
            className="clay-card group relative flex items-center gap-2.5 overflow-visible rounded-full px-3 py-2 transition-transform duration-150 hover:scale-[1.03] active:scale-95 focus:outline-none lg:pl-3 lg:pr-4"
          >
            <InteractiveClayRobot size="sm" headOnly still className="h-10 w-10 shrink-0" />
            <div className="hidden text-left lg:block">
              <span className="block text-sm font-bold text-slate-100">
                Asisten Warung
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Bantuan &amp; Tanya Kas
              </span>
            </div>

            {pendingApprovalsCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-slate-900 bg-red-500 px-1 text-xs font-bold text-white tabular-nums shadow">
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
              aria-label="Asisten Warung"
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
                  ? "inset-x-3 bottom-4 top-14 lg:bottom-6 lg:left-auto lg:right-6 lg:top-auto lg:h-[650px] lg:w-[460px]"
                  : "inset-x-3 bottom-[88px] max-h-[78vh] lg:bottom-6 lg:left-auto lg:right-6 lg:h-[550px] lg:w-[390px]"
              }`}
            >
              {/* Maskot 3D Interaktif */}
              <div
                title="Klik maskot untuk menyapa!"
                className="-mb-8 flex justify-end pr-3 lg:justify-center lg:pr-0"
              >
                <InteractiveClayRobot
                  size="lg"
                  mood={robotMood}
                  showBody
                  interactivePoke
                />
              </div>

              {/* Kartu Utama Chat */}
              <div className="clay-card relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <InteractiveClayRobot size="sm" headOnly still className="h-10 w-10 shrink-0" />
                    <div>
                      <h2 className="text-sm font-bold text-slate-100 sm:text-base">
                        Asisten Warung
                      </h2>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isTyping
                              ? "animate-ping bg-sky-400"
                              : "bg-emerald-500"
                          }`}
                        />
                        {isTyping ? "Sedang menyiapkan jawaban..." : pageMeta.label}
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
                          className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                            isUser
                              ? "bg-[#1E3A5F] font-medium text-white shadow-sm"
                              : "border border-white/10 bg-stone-900/75 text-stone-200"
                          }`}
                        >
                          {renderFormattedText(msg.text)}

                          {/* Kartu Saran Perubahan Harga di Dalam Chat */}
                          {msg.proposal && (
                            <div className="mt-3 rounded-xl border border-white/15 bg-slate-900/75 p-3">
                              <p className="text-xs font-bold text-white sm:text-sm">
                                {msg.proposal.title}
                              </p>
                              {(msg.proposal.beforeText || msg.proposal.afterText) && (
                                <p className="mt-1 text-xs font-medium text-slate-400 tabular-nums">
                                  {msg.proposal.beforeText} →{" "}
                                  <span className="font-bold text-emerald-400">
                                    {msg.proposal.afterText}
                                  </span>
                                </p>
                              )}

                              {editingMsgId === msg.id && (
                                <div className="mt-2.5 flex items-center gap-2">
                                  <input
                                    type="number"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    className="clay-inset w-full px-3 py-1.5 text-sm font-bold tabular-nums"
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
                                    className="clay-button-mint rounded-lg px-3 py-1.5 text-xs"
                                  >
                                    Simpan
                                  </button>
                                </div>
                              )}

                              {msg.proposal.status === "MENUNGGU" &&
                                editingMsgId !== msg.id && (
                                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                                    {msg.proposal.suggestedPrice && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingMsgId(msg.id);
                                          setEditValue(
                                            String(msg.proposal.suggestedPrice)
                                          );
                                        }}
                                        className="rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/20"
                                      >
                                        <Pencil className="mr-1 inline h-3 w-3" />
                                        Ubah Harga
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
                                      className="rounded-lg bg-red-500/20 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/30"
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
                                        className="clay-button-mint rounded-lg px-3.5 py-1.5 text-xs"
                                      >
                                        Pakai Harga Ini
                                      </button>
                                    </ClickSpark>
                                  </div>
                                )}

                              {msg.proposal.status !== "MENUNGGU" && (
                                <div className="mt-2 text-right">
                                  <span
                                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                                      msg.proposal.status === "DISETUJUI"
                                        ? "bg-emerald-500/20 text-emerald-300"
                                        : "bg-red-500/20 text-red-300"
                                    }`}
                                  >
                                    {msg.proposal.status === "DISETUJUI" ? "Sudah Dipakai" : "Ditolak"}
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
                <div className="border-t border-white/10 bg-slate-900/50 px-3.5 pb-3.5 pt-2.5">
                  <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2.5">
                    {pageMeta.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSend(chip)}
                        className="clay-button-secondary shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-200"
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
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Tulis pertanyaan Bapak/Ibu di sini..."
                      className="clay-inset flex-1 rounded-full px-4 py-2.5 text-sm font-medium text-slate-100 placeholder:text-slate-400"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || isTyping}
                      aria-label="Kirim"
                      className="clay-button-primary h-10 w-10 shrink-0 rounded-full p-0"
                    >
                      <Send className="h-4 w-4" />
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
