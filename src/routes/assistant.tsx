import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Sparkles, Workflow, Search, UserSearch, Network as NetIcon, BarChart3, TrendingUp, FileText } from "lucide-react";
import { AGENTS, orchestrate, SUGGESTED_PROMPTS, type AssistantResponse } from "@/ai/agents";
import { SeverityBadge } from "@/components/severity-badge";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant · CrimeMind AI" },
      { name: "description", content: "Multi-agent AI investigation assistant with explainable reasoning and hybrid search." },
      { property: "og:title", content: "AI Assistant · CrimeMind AI" },
      { property: "og:description", content: "Multi-agent AI investigation assistant." },
    ],
  }),
  component: AssistantPage,
});

const ICON: Record<string, any> = { Workflow, Search, Sparkles, UserSearch, Network: NetIcon, BarChart3, TrendingUp, FileText, Bot };

type Msg = { role: "user" | "assistant"; text: string; response?: AssistantResponse };

function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setThinking(true);
    await new Promise((r) => setTimeout(r, 900));
    const res = orchestrate(q);
    setMessages((m) => [...m, { role: "assistant", text: res.answer, response: res }]);
    setThinking(false);
  };

  return (
    <div className="grid h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-[280px_1fr_360px]">
      {/* Agent registry */}
      <aside className="hidden overflow-y-auto border-r border-border/60 bg-card/40 p-3 lg:block">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Multi-Agent Registry</div>
        <div className="space-y-2">
          {AGENTS.map((a) => {
            const I = ICON[a.icon] ?? Bot;
            return (
              <div key={a.id} className="rounded-md border border-border/60 bg-background/40 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="grid h-7 w-7 place-items-center rounded bg-primary/15 text-primary"><I className="h-3.5 w-3.5" /></div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium">{a.name}</div>
                    <div className="mono text-[9px] uppercase tracking-widest text-muted-foreground">{a.id}</div>
                  </div>
                </div>
                <div className="mt-1.5 text-[11px] text-muted-foreground">{a.role}</div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Chat */}
      <section className="flex min-h-0 flex-col">
        <div className="border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            <div className="text-sm font-semibold">Investigation Assistant</div>
            <span className="ml-2 rounded bg-sev-low/15 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-sev-low">Online · 7 agents</span>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">Ask about cases, MOs, offenders, or trends. All answers cite sources.</div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <div className="mx-auto max-w-2xl space-y-3">
              <div className="rounded-lg border border-border/60 bg-card/60 p-4">
                <div className="text-sm font-medium">Hello, Inspector Kumar.</div>
                <div className="mt-1 text-xs text-muted-foreground">
                  I coordinate 7 specialized agents. Try one of the prompts below or ask anything about ongoing investigations.
                </div>
                <div className="mt-3 grid gap-2 md:grid-cols-2">
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button key={p} onClick={() => send(p)} className="rounded-md border border-border/60 bg-background/40 px-3 py-2 text-left text-xs transition hover:border-primary/40 hover:text-foreground">
                      <Sparkles className="mr-1.5 inline h-3 w-3 text-primary" />{p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="mx-auto max-w-3xl space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                  {m.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">{m.text}</div>
                    </div>
                  ) : (
                    <div>
                      <div className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Bot className="h-3 w-3" /> CrimeMind Orchestrator
                        {m.response && <span className="mono">· {Math.round(m.response.confidence * 100)}% conf</span>}
                      </div>
                      <div className="prose prose-sm max-w-none rounded-2xl rounded-bl-sm border border-border/60 bg-card/70 px-4 py-3 text-sm text-foreground">
                        {m.text}
                      </div>
                      {m.response && <ExplainPanel r={m.response} />}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {thinking && (
              <div className="rounded-lg border border-border/60 bg-card/60 px-4 py-3">
                <div className="text-[11px] uppercase tracking-widest text-muted-foreground">Agents thinking…</div>
                <div className="mt-1.5 flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="border-t border-border/60 bg-background/70 p-3">
          <div className="mx-auto flex max-w-3xl items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <input
              className="flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground"
              placeholder="Ask about a case, MO, offender, hotspot…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
            />
            <button onClick={() => send(input)} className="rounded-md bg-primary p-2 text-primary-foreground transition hover:opacity-90">
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-muted-foreground">
            Responses are AI-generated and must be verified against CCTNS records before operational use.
          </div>
        </div>
      </section>

      {/* Explain panel */}
      <aside className="hidden overflow-y-auto border-l border-border/60 bg-card/40 p-3 lg:block">
        <div className="mb-2 text-[11px] font-medium uppercase tracking-widest text-muted-foreground">Explainable AI</div>
        <div className="rounded-md border border-border/60 bg-background/40 p-3 text-xs text-muted-foreground">
          The reasoning trace, citations and hybrid-search results for the latest response appear inline with the answer.
          Click any citation to open the source record.
        </div>
      </aside>
    </div>
  );
}

function ExplainPanel({ r }: { r: AssistantResponse }) {
  return (
    <div className="mt-2 grid gap-2 lg:grid-cols-3">
      <div className="rounded-lg border border-border/60 bg-background/40 p-3">
        <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Reasoning trace</div>
        <ol className="mt-2 space-y-1.5">
          {r.reasoning.map((s, i) => (
            <li key={i} className="flex gap-2 text-[11px]">
              <span className="mono w-4 text-muted-foreground">{i + 1}.</span>
              <div>
                <div className="text-foreground">
                  <span className="rounded bg-primary/15 px-1 py-0.5 mono text-[9px] uppercase text-primary">{s.agent}</span>{" "}
                  {s.action}
                </div>
                <div className="text-muted-foreground">{s.detail}</div>
                <div className="mono text-[9px] text-muted-foreground">{s.ms}ms · {s.status}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-lg border border-border/60 bg-background/40 p-3">
        <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Hybrid search results</div>
        <div className="mt-2 space-y-2">
          {r.hits.map((h) => (
            <Link to={h.route} key={h.id} className="block rounded border border-border/60 bg-card/50 p-2 transition hover:border-primary/40">
              <div className="flex items-center justify-between text-[11px]">
                <span className="rounded px-1 py-0.5 mono text-[9px] uppercase tracking-widest"
                  style={{ background: h.kind === "hybrid" ? "color-mix(in oklab, var(--primary) 20%, transparent)" : h.kind === "semantic" ? "color-mix(in oklab, var(--chart-5) 25%, transparent)" : "color-mix(in oklab, var(--chart-3) 25%, transparent)" }}>
                  {h.kind}
                </span>
                <span className="mono text-muted-foreground">{h.score.toFixed(2)}</span>
              </div>
              <div className="mt-1 truncate text-xs font-medium">{h.label}</div>
              <div className="line-clamp-2 text-[11px] text-muted-foreground">{h.snippet}</div>
            </Link>
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-border/60 bg-background/40 p-3">
        <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Citations</div>
        <div className="mt-2 space-y-1.5">
          {r.citations.map((c) => (
            <Link to={c.route} key={c.id} className="flex items-center gap-2 rounded border border-border/60 bg-card/50 px-2 py-1.5 text-[11px] transition hover:border-primary/40">
              <span className="mono rounded bg-primary/15 px-1 py-0.5 text-[9px] uppercase text-primary">{c.kind}</span>
              <span className="truncate">{c.label}</span>
            </Link>
          ))}
          <div className="mt-2 flex flex-wrap gap-1">
            {r.agents.map((a) => (
              <span key={a} className="rounded bg-background/60 px-1.5 py-0.5 mono text-[9px] uppercase tracking-widest text-muted-foreground">
                {a}
              </span>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[11px]">
            <span className="text-muted-foreground">Confidence</span>
            <SeverityBadge level={r.confidence > 0.85 ? "High" : r.confidence > 0.7 ? "Medium" : "Low"}>{Math.round(r.confidence * 100)}%</SeverityBadge>
          </div>
        </div>
      </div>
    </div>
  );
}