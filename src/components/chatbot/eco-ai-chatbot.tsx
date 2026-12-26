"use client";

import { useState, useEffect, useRef } from "react";
import {
  Sparkles, X, Send, RotateCcw,
  Recycle, ArrowUpRight, LoaderCircle
} from "lucide-react";
import {
  motion, AnimatePresence, useReducedMotion
} from "motion/react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const suggestions = [
  "How do I recycle plastic?",
  "How does waste pickup work?",
  "How can I reduce household waste?",
  "বর্জ্য কীভাবে আলাদা করব?"
];

export default function EcoAIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const bottom = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const controller = useRef<AbortController | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    bottom.current?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "nearest"
    });
  }, [messages, busy, error, reduced]);

  useEffect(() => {
    if (!open) return;

    field.current?.focus();

    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        launcher.current?.focus();
      }
    }

    window.addEventListener("keydown", escape);

    return () =>
      window.removeEventListener("keydown", escape);
  }, [open]);

  useEffect(() => {
    return () => controller.current?.abort();
  }, []);

  async function send(
    value: string,
    retry = false
  ) {
    const text = value.trim();

    if (!text || text.length > 1000 || controller.current)
      return;

    const next: Message[] = retry
      ? messages
      : [...messages, { role: "user", content: text }];

    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);

    const request = new AbortController();
    controller.current = request;

    const timeout = setTimeout(
      () => request.abort(), 30000
    );

    try {
      const base = (
        process.env.NEXT_PUBLIC_API_URL ||
        "http://localhost:5000"
      ).replace(/\/$/, "");

      const history = next.slice(-12).map(message => ({
        role: message.role,
        content: message.content.slice(
          0, message.role === "user" ? 1000 : 6000
        )
      }));

      while (
        history.length > 1 &&
        history.reduce(
          (sum, message) => sum + message.content.length, 0
        ) > 18000
      ) {
        history.shift();
      }

      const response = await fetch(`${base}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ messages: history }),
        signal: request.signal
      });

      if (response.status === 429) {
        throw new Error(
          "Too many requests. Please try again shortly."
        );
      }

      if (!response.ok) {
        throw new Error(
          "EcoAI is temporarily unavailable. Please try again."
        );
      }

      const data = await response.json();

      if (
        !data.success ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error("EcoAI returned an invalid response.");
      }

      if (controller.current === request) {
        setMessages(previous => [
          ...previous,
          { role: "assistant", content: data.reply }
        ]);
      }

    } catch (err) {
      if (controller.current === request) {
        setError(
          request.signal.aborted
            ? "Request timed out. Please try again."
            : err instanceof Error
              ? err.message
              : "Unable to connect to EcoAI."
        );
      }
    } finally {
      clearTimeout(timeout);

      if (controller.current === request) {
        controller.current = null;
        setBusy(false);
      }
    }
  }

  function reset() {
    controller.current?.abort();
    controller.current = null;
    setMessages([]);
    setInput("");
    setError("");
    setBusy(false);
  }

  return (
    <div className="eco-ai-root">

      <motion.button
        ref={launcher}
        type="button"
        aria-label="Open EcoAI assistant"
        aria-expanded={open}
        aria-controls="eco-ai-panel"
        whileHover={reduced ? undefined : { scale: 1.05 }}
        whileTap={reduced ? undefined : { scale: 0.96 }}
        onClick={() => setOpen(value => !value)}
        className="eco-ai-launcher"
      >
        {open ? <X size={24}/> : <Sparkles size={24}/>}
        <span>EcoAI</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.section
            id="eco-ai-panel"
            aria-label="EcoAI sustainability assistant"
            initial={reduced ? false : {
              opacity: 0, y: 16, scale: 0.98
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.22 }}
            className="eco-ai-panel"
          >

            <header className="eco-ai-header">
              <div className="eco-ai-brand-icon">
                <Sparkles size={23}/>
              </div>

              <div className="flex-1">
                <h2 className="font-semibold">EcoAI</h2>
                <p className="text-xs text-white/70">
                  Sustainability assistant
                </p>
              </div>

              <button
                type="button"
                aria-label="Reset conversation"
                onClick={reset}
              >
                <RotateCcw size={19}/>
              </button>

              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => {
                  setOpen(false);
                  launcher.current?.focus();
                }}
              >
                <X size={22}/>
              </button>
            </header>

            <div className="eco-ai-messages" role="log"
                 aria-live="polite">

              {messages.length === 0 && (
                <div className="eco-ai-welcome">

                  <div className="eco-ai-welcome-icon">
                    <Recycle size={30}/>
                  </div>

                  <h3>A greener future starts here.</h3>

                  <p>
                    Ask me about recycling, waste sorting
                    and sustainable living.
                  </p>

                  <div className="eco-ai-suggestions">
                    {suggestions.map(question => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => send(question)}
                        disabled={busy}
                      >
                        <span>{question}</span>
                        <ArrowUpRight size={15}/>
                      </button>
                    ))}
                  </div>

                </div>
              )}

              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={reduced ? false : {
                    opacity: 0, y: 6
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`eco-ai-message ${message.role}`}
                >
                  {message.content}
                </motion.div>
              ))}

              {busy && (
                <div className="eco-ai-thinking">
                  <LoaderCircle size={17}
                    className="animate-spin"/>
                  EcoAI is thinking...
                </div>
              )}

              {error && (
                <div className="eco-ai-error" role="alert">
                  <p>{error}</p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      const last = messages.at(-1);
                      if (last?.role === "user") {
                        send(last.content, true);
                      }
                    }}
                  >
                    Try again
                  </button>
                </div>
              )}

              <div ref={bottom}/>
            </div>

            <footer className="eco-ai-footer">

              <form
                className="eco-ai-input"
                onSubmit={event => {
                  event.preventDefault();
                  send(input);
                }}
              >
                <textarea
                  ref={field}
                  rows={2}
                  maxLength={1000}
                  value={input}
                  aria-label="Ask EcoAI"
                  placeholder="Ask EcoAI anything..."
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
                />

                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={busy || !input.trim()}
                >
                  <Send size={19}/>
                </button>
              </form>

              <p>
                AI may make mistakes. Avoid sharing personal data.
              </p>

            </footer>

          </motion.section>
        )}
      </AnimatePresence>

    </div>
  );
}
