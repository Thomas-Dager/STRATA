"use client";

import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
  AlertCircle,
} from "lucide-react";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { cn } from "@/lib/utils";
import type { ChatMessageDTO } from "@/types/museum";

export function PaleontologistDrawer() {
  const { aiOpen, aiContext, closePaleontologist } = useMuseumUI();
  const [configured, setConfigured] = useState<boolean>(true);
  const [modelName, setModelName] = useState<string>("gemini-3.8-flash");
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!aiOpen) return;
    let active = true;

    async function loadThread() {
      setLoadingHistory(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          contextType: aiContext.contextType,
        });
        if (aiContext.contextSlug) {
          params.set("contextSlug", aiContext.contextSlug);
        }
        const res = await fetch(`/api/paleontologist?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Error cargando historial");
        const data = (await res.json()) as {
          configured: boolean;
          model: string;
          messages: ChatMessageDTO[];
          suggestedQuestions: string[];
        };
        if (!active) return;
        setConfigured(data.configured);
        setModelName(data.model);
        setMessages(data.messages);
        setSuggestedQuestions(data.suggestedQuestions ?? []);
      } catch {
        if (active) {
          setErrorMsg("No se pudo conectar con el archivo del Paleontólogo IA.");
        }
      } finally {
        if (active) setLoadingHistory(false);
      }
    }

    loadThread();
    return () => {
      active = false;
    };
  }, [aiOpen, aiContext.contextType, aiContext.contextSlug]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  async function handleSend(textToSend?: string) {
    const clean = (textToSend ?? input).trim();
    if (!clean || streaming) return;

    setErrorMsg(null);
    if (!textToSend) setInput("");

    const tempUserId = `u-${Date.now()}`;
    const tempAssistantId = `a-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      {
        id: tempUserId,
        role: "user",
        content: clean,
        createdAt: new Date().toISOString(),
      },
      {
        id: tempAssistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      },
    ]);
    setStreaming(true);

    try {
      const res = await fetch("/api/paleontologist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          contextType: aiContext.contextType,
          contextSlug: aiContext.contextSlug ?? null,
        }),
      });

      if (res.status === 503) {
        const info = (await res.json()) as { configured?: boolean; error?: string };
        setConfigured(false);
        setMessages((prev) =>
          prev.filter((m) => m.id !== tempUserId && m.id !== tempAssistantId)
        );
        setErrorMsg(info.error ?? "GEMINI_API_KEY no configurada.");
        setStreaming(false);
        return;
      }

      if (!res.ok || !res.body) {
        throw new Error("Respuesta inválida del servidor");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempAssistantId ? { ...m, content: accumulated } : m
          )
        );
      }
    } catch {
      setErrorMsg("Error al consultar al Paleontólogo IA. Intenta nuevamente.");
      setMessages((prev) =>
        prev.filter((m) => !(m.id === tempAssistantId && !m.content))
      );
    } finally {
      setStreaming(false);
    }
  }

  async function handleClear() {
    const params = new URLSearchParams({
      contextType: aiContext.contextType,
    });
    if (aiContext.contextSlug) {
      params.set("contextSlug", aiContext.contextSlug);
    }
    await fetch(`/api/paleontologist?${params.toString()}`, {
      method: "DELETE",
    });
    setMessages([]);
  }

  if (!aiOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Paleontólogo IA"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePaleontologist();
      }}
    >
      <aside className="relative w-full max-w-lg h-full bg-[#0E1218] border-l border-[#252D3A] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#252D3A] bg-[#13171E] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#D99B38]/15 border border-[#D99B38]/40 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-[#D99B38]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-serif-editorial text-xl font-semibold text-[#F3EFE6] truncate">
                  Paleontólogo Curador IA
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#1A2029] border border-[#252D3A] text-[#2FA889]">
                  {modelName}
                </span>
              </div>
              <p className="text-xs text-[#9AA4B2] truncate">
                Contexto: {aiContext.contextLabel || "Museo STRATA"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                title="Limpiar conversación de este contexto"
                aria-label="Limpiar conversación"
                className="p-2 rounded-lg text-[#9AA4B2] hover:text-[#C85A3B] hover:bg-[#1A2029] transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={closePaleontologist}
              aria-label="Cerrar panel del Paleontólogo IA"
              className="p-2 rounded-lg text-[#9AA4B2] hover:text-[#F3EFE6] hover:bg-[#1A2029] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Configuration Notice */}
        {!configured && (
          <div className="m-4 p-4 rounded-xl bg-[#D99B38]/10 border border-[#D99B38]/40 text-sm text-[#F3EFE6] space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#D99B38]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>API Key de Gemini pendiente</span>
            </div>
            <p className="text-xs text-[#9AA4B2] leading-relaxed">
              El museo funciona completo en modo local. Para activar las consultas en streaming con
              el Paleontólogo IA, añade tu clave en{" "}
              <code className="px-1.5 py-0.5 rounded bg-[#0B0D10] font-mono text-[#F3EFE6]">
                .env.local
              </code>{" "}
              como{" "}
              <code className="px-1.5 py-0.5 rounded bg-[#0B0D10] font-mono text-[#D99B38]">
                GEMINI_API_KEY=&quot;tu_clave&quot;
              </code>{" "}
              y reinicia el servidor.
            </p>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-12 text-[#9AA4B2] gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-[#D99B38]" />
              <span>Consultando cuaderno de campo...</span>
            </div>
          ) : messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <div className="p-4 rounded-xl bg-[#13171E] border border-[#252D3A] text-sm text-[#9AA4B2] leading-relaxed">
                <p className="text-[#F3EFE6] font-medium mb-1">
                  Bienvenido al laboratorio de paleontología.
                </p>
                <p>
                  Pregúntame sobre anatomía funcional, evidencia fósil directa, debates científicos
                  activos o mitos populares relacionados con{" "}
                  <span className="text-[#D99B38]">
                    {aiContext.contextLabel || "el Mesozoico"}
                  </span>
                  .
                </p>
              </div>

              {suggestedQuestions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#9AA4B2] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#D99B38]" />
                    Preguntas sugeridas para este contexto
                  </p>
                  <div className="flex flex-col gap-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={!configured || streaming}
                        onClick={() => handleSend(q)}
                        className="text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] hover:border-[#D99B38]/50 text-[#F3EFE6] transition-colors disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-[#D99B38]/20 border border-[#D99B38]/40 text-[#F3EFE6]"
                      : "bg-[#13171E] border border-[#252D3A] text-[#F3EFE6]"
                  )}
                >
                  {msg.role === "assistant" ? (
                    msg.content ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-strong:text-[#D99B38] prose-em:text-[#F3EFE6]">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs text-[#9AA4B2]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D99B38]" />
                        Analizando estratos...
                      </span>
                    )
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            ))
          )}

          {errorMsg && configured && (
            <div className="p-3 rounded-xl bg-[#C85A3B]/15 border border-[#C85A3B]/40 text-xs text-[#F3EFE6]">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 border-t border-[#252D3A] bg-[#13171E] space-y-2"
        >
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              maxLength={1000}
              rows={2}
              disabled={!configured || streaming}
              placeholder={
                configured
                  ? "Pregunta sobre evidencia fósil, anatomía o debates..."
                  : "Configura GEMINI_API_KEY en .env.local para consultar"
              }
              className="flex-1 resize-none rounded-xl bg-[#0B0D10] border border-[#252D3A] focus:border-[#D99B38] focus:outline-none px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-[#9AA4B2]/60 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!configured || streaming || !input.trim()}
              aria-label="Enviar pregunta"
              className="h-11 px-4 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
            >
              {streaming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#9AA4B2]">
            <span>Distingue consenso, evidencia directa e hipótesis</span>
            <span>{input.length}/1000</span>
          </div>
        </form>
      </aside>
    </div>
  );
}
