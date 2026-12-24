"use client";

import {
  useState,
  useEffect,
  useRef
} from "react";

import {
  Bot,
  X,
  Send,
  Sparkles,
  RotateCcw,
  LoaderCircle,
  ArrowUpRight
} from "lucide-react";

import {
  motion,
  AnimatePresence,
  useReducedMotion
} from "motion/react";

import type { ChatMessage } from "@/types/chat";

import {
  WELCOME_MESSAGE,
  SUGGESTED_QUESTIONS,
  MAX_MESSAGE_LENGTH
} from "@/features/ai/config";

import { sendAIMessage } from "@/services/ai-service";

const welcome: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content: WELCOME_MESSAGE,
};

export default function EcoAIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] =
    useState<ChatMessage[]>([welcome]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busyRef = useRef(false);

  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }
  }, [messages, loading, error, open, reducedMotion]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function closeChat() {
    setOpen(false);
    requestAnimationFrame(() =>
      launcherRef.current?.focus()
    );
  }

  async function requestReply(history: ChatMessage[]) {
    if (busyRef.current) return;

    busyRef.current = true;
    setLoading(true);
    setError("");

    try {
      const reply = await sendAIMessage(
        history.filter(message => message.id !== "welcome")
      );

      setMessages(previous => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
        },
      ]);

    } catch {
      setError(
        "EcoAI could not respond. Check your connection and try again."
      );
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  async function send(text: string) {
    const content = text.trim();

    if (!content ||
        busyRef.current ||
        content.length > MAX_MESSAGE_LENGTH) {
      return;
    }

    const next: ChatMessage[] = [
      ...messages,
      {
        id: crypto.randomUUID(),
        role: "user",
        content,
      },
    ];

    setMessages(next);
    setInput("");

    await requestReply(next);
  }

  function resetChat() {
    if (busyRef.current) return;

    setMessages([welcome]);
    setInput("");
    setError("");
  }

  return (
    <div className="fixed bottom-5 right-5 z-[80]">

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="EcoAI recycling assistant"
            onKeyDown={event => {
              if (event.key === "Escape") closeChat();
            }}
            initial={{
              opacity: 0,
              y: reducedMotion ? 0 : 20,
              scale: reducedMotion ? 1 : 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: reducedMotion ? 0 : 12,
            }}
            transition={{ duration: 0.2 }}
            className="
              fixed bottom-24 right-3
              flex h-[min(650px,calc(100dvh-120px))]
              w-[calc(100vw-24px)]
              max-w-[400px] flex-col
              overflow-hidden rounded-3xl
              border border-green-100 bg-white
              text-slate-900 shadow-2xl
              sm:right-5
            "
          >

            <header className="flex items-center gap-3 bg-[#14532d] p-5 text-white">

              <div className="rounded-xl bg-white/15 p-3">
                <Bot size={26} />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="font-bold">EcoAI Assistant</h2>
                <p className="mt-1 text-xs text-green-100">
                  Smart recycling guidance
                </p>
              </div>

              <button
                aria-label="Reset conversation"
                disabled={loading}
                onClick={resetChat}
                className="rounded-lg p-2 hover:bg-white/10 disabled:opacity-40"
              >
                <RotateCcw size={18} />
              </button>

              <button
                aria-label="Close assistant"
                onClick={closeChat}
                className="rounded-lg p-2 hover:bg-white/10"
              >
                <X size={20} />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto bg-[#f7faf7] p-4">

              <div
                role="log"
                aria-live="polite"
                className="space-y-5"
              >
                {messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex items-start gap-2 ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="shrink-0 rounded-xl bg-green-100 p-2 text-green-900">
                        <Bot size={17} />
                      </div>
                    )}

                    <div className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-[#14532d] text-white"
                        : "rounded-tl-sm border bg-white text-slate-700"
                    }`}>
                      {message.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3 text-sm text-green-800">
                    <LoaderCircle
                      size={20}
                      className="motion-safe:animate-spin"
                    />
                    EcoAI is thinking...
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                    <p>{error}</p>

                    <button
                      onClick={() => requestReply(messages)}
                      className="mt-3 font-semibold underline"
                    >
                      Try again
                    </button>
                  </div>
                )}
              </div>

              {messages.length === 1 && (
                <div className="mt-6 space-y-2">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Suggested questions
                  </p>

                  {SUGGESTED_QUESTIONS.map(question => (
                    <button
                      key={question}
                      disabled={loading}
                      onClick={() => send(question)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-green-100 bg-white p-3 text-left text-sm text-slate-700 transition hover:border-green-400"
                    >
                      {question}

                      <ArrowUpRight
                        size={15}
                        className="shrink-0 text-green-800"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            <footer className="border-t bg-white p-4">

              <form
                onSubmit={event => {
                  event.preventDefault();
                  send(input);
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  ref={inputRef}
                  aria-label="Message EcoAI"
                  value={input}
                  rows={2}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Ask about recycling..."
                  onChange={event =>
                    setInput(event.target.value)
                  }
                  onKeyDown={event => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      send(input);
                    }
                  }}
                  className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-green-700"
                />

                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={!input.trim() || loading}
                  className="rounded-xl bg-[#14532d] p-4 text-white transition hover:bg-green-800 disabled:opacity-40"
                >
                  <Send size={19} />
                </button>
              </form>

              <p className="mt-3 text-center text-[10px] text-slate-500">
                AI may make mistakes. Do not share sensitive information.
              </p>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        ref={launcherRef}
        whileHover={{ scale: reducedMotion ? 1 : 1.05 }}
        whileTap={{ scale: reducedMotion ? 1 : 0.95 }}
        onClick={() => open ? closeChat() : setOpen(true)}
        aria-label={open ? "Close EcoAI" : "Open EcoAI"}
        aria-expanded={open}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#14532d] text-white shadow-xl sm:h-16 sm:w-16"
      >
        {open ? <X size={27} /> : <Bot size={29} />}

        {!open && (
          <span className="absolute -right-1 -top-1 rounded-full border-2 border-white bg-green-500 p-1">
            <Sparkles size={12} />
          </span>
        )}
      </motion.button>
    </div>
  );
}
