"use client";

import { useEffect, useState } from "react";

interface Passage { source: string; text: string; keywords: string[] }
interface KnowledgeBase { id: string; name: string; shortName: string; docs: string[]; prompts: string[]; passages: Passage[] }
interface RankedPassage { passage: Passage; score: number; matched: string[] }

const PIPELINE_STAGES = ["Document", "Extraction", "Chunking", "Embeddings", "Vector Retrieval", "Context", "Answer"] as const;

const KNOWLEDGE_BASES: KnowledgeBase[] = [
  {
    id: "iiot", name: "Industrial IoT & Engineering", shortName: "IIoT & Engineering",
    docs: ["SealPot_Operations_Manual_v4.pdf", "EMS_Feeder_Load_Guidelines.docx", "CNC_Vibration_Diagnostics.pptx", "Plant_Telemetry_Naming_Standard.txt"],
    prompts: [
      "How does multi-sensor telemetry detect early seal-pot degradation?",
      "What parameters drive power factor optimization in plant EMS?",
      "How are CNC spindle load and vibration correlated for tool wear?",
      "Which MQTT topics carry feeder energy readings?",
    ],
    passages: [
      {
        source: "SealPot_Operations_Manual_v4.pdf • Sec 3.2",
        text: "Correlating barrier fluid level decay with gradual temperature rise and pressure drift enables early identification of mechanical seal wear prior to primary process interruption.",
        keywords: ["seal-pot", "seal", "pot", "barrier", "fluid", "level", "temperature", "pressure", "drift", "degradation", "multi-sensor", "telemetry", "wear", "early"],
      },
      {
        source: "EMS_Feeder_Load_Guidelines.docx • Sec 2.1",
        text: "Continuous monitoring of feeder-level active power (kW), apparent power (kVA), and power factor highlights inductive load imbalances and peak demand windows.",
        keywords: ["power", "factor", "feeder", "kw", "kva", "ems", "energy", "demand", "load", "optimization", "imbalance", "capacitor"],
      },
      {
        source: "CNC_Vibration_Diagnostics.pptx • Slide 9",
        text: "A rising spindle vibration RMS trend combined with higher spindle load current is a leading indicator of progressive tool wear and should trigger a tool-change check.",
        keywords: ["cnc", "spindle", "vibration", "rms", "tool", "wear", "load", "correlation", "diagnostics", "current", "cutting"],
      },
      {
        source: "Plant_Telemetry_Naming_Standard.txt • §4",
        text: "Feeder energy readings are published to MQTT topics shaped as plant/{line}/feeder/{feeder_id}/energy with numeric payloads and a retained device status topic per gateway.",
        keywords: ["mqtt", "topic", "topics", "telemetry", "naming", "feeder", "energy", "readings", "broker", "payload", "gateway"],
      },
      {
        source: "SealPot_Operations_Manual_v4.pdf • Sec 5.1",
        text: "Inspect the seal-pot every 4,000 operating hours, or earlier when the equipment health index falls below 75, and record barrier fluid top-up volumes after each inspection.",
        keywords: ["maintenance", "inspection", "interval", "hours", "health", "index", "seal-pot", "service", "barrier", "fluid"],
      },
    ],
  },
  {
    id: "policy", name: "Enterprise Policy & Operations", shortName: "Policy & Operations",
    docs: ["Employee_Handbook_2026_Sample.pdf", "Remote_Work_Standard.docx", "Expense_Reimbursement_SOP.pdf", "Vendor_Onboarding_Checklist.txt"],
    prompts: [
      "What is the hybrid remote work expectation per week?",
      "How quickly must travel expense claims be submitted?",
      "Which approvals are needed to onboard a new vendor?",
      "How many annual leave days carry forward?",
    ],
    passages: [
      {
        source: "Remote_Work_Standard.docx • Sec 2.1",
        text: "Hybrid employees are expected on-site three days per week, with core collaboration hours from 10:00 to 16:00 local time. Remote days require manager visibility and a shared team calendar.",
        keywords: ["remote", "hybrid", "onsite", "office", "days", "week", "core", "hours", "flexible", "work", "expectation"],
      },
      {
        source: "Expense_Reimbursement_SOP.pdf • Sec 4.2",
        text: "Travel expense claims must be submitted within 30 calendar days of the expense date with itemised receipts for any single item above $25, followed by line-manager approval.",
        keywords: ["travel", "expense", "claim", "claims", "receipt", "receipts", "submit", "submitted", "deadline", "reimburse", "30", "days", "manager", "approval"],
      },
      {
        source: "Vendor_Onboarding_Checklist.txt • Step 2",
        text: "Onboarding a new vendor requires three approvals: procurement review of commercial terms, finance compliance screening, and a data-protection assessment when personal data is shared.",
        keywords: ["vendor", "onboarding", "procurement", "finance", "compliance", "approval", "approvals", "screening", "supplier", "risk", "new"],
      },
      {
        source: "Employee_Handbook_2026_Sample.pdf • Sec 7.3",
        text: "Annual leave entitlement is 24 days per calendar year. Up to five unused annual leave days may be carried forward into the first quarter of the following year; the remainder lapses.",
        keywords: ["leave", "annual", "carry", "carried", "forward", "days", "holiday", "balance", "accrual", "lapse", "unused"],
      },
      {
        source: "Expense_Reimbursement_SOP.pdf • Sec 5.1",
        text: "Corporate card transactions are reconciled weekly in the expense tool, and all receipts must be matched to card entries by Friday 17:00 local time.",
        keywords: ["corporate", "card", "reconciliation", "weekly", "friday", "receipts", "tool", "policy", "match"],
      },
    ],
  },
  {
    id: "ai-data", name: "Applied AI & Data Practice", shortName: "Applied AI & Data",
    docs: ["Rag_Evaluation_Playbook.pdf", "Agentic_Workflows_Design_Guide.docx", "Data_Quality_Checklist.csv", "Model_Deployment_Runbook.pdf"],
    prompts: [
      "Which metrics evaluate retrieval quality in a RAG pipeline?",
      "When should a workflow use a multi-agent pattern?",
      "What checks belong in a data quality gate?",
      "How are prompts versioned before deployment?",
    ],
    passages: [
      {
        source: "Rag_Evaluation_Playbook.pdf • Sec 3.3",
        text: "Retrieval quality is evaluated with recall@k and mean reciprocal rank (MRR) on a golden question set, while generation quality uses answer faithfulness and citation precision.",
        keywords: ["rag", "retrieval", "metrics", "recall", "mrr", "faithfulness", "citation", "precision", "evaluation", "golden", "quality", "evaluate"],
      },
      {
        source: "Agentic_Workflows_Design_Guide.docx • Sec 2.4",
        text: "A multi-agent pattern is justified when a task decomposes into specialist steps that need different tools and explicit validation; linear tasks are better served by a single guided prompt.",
        keywords: ["agent", "multi-agent", "orchestration", "workflow", "planner", "tools", "validation", "handoff", "tasks", "decomposition", "pattern", "single"],
      },
      {
        source: "Data_Quality_Checklist.csv • Row 12",
        text: "Every data quality gate checks completeness, schema and data types, duplicate keys, freshness against the expected load window, and value-range validation before loading into the warehouse.",
        keywords: ["data", "quality", "checks", "completeness", "duplicates", "schema", "freshness", "range", "validation", "gate", "warehouse", "types"],
      },
      {
        source: "Model_Deployment_Runbook.pdf • Sec 4.1",
        text: "Prompts are versioned in git together with their evaluation results, reviewed by a peer, released to a 5% canary cohort, and rolled out fully only after metrics stay within guardrails.",
        keywords: ["prompt", "prompts", "versioning", "versioned", "git", "deployment", "canary", "rollout", "review", "eval", "release", "guardrails"],
      },
      {
        source: "Rag_Evaluation_Playbook.pdf • Sec 4.2",
        text: "Chunking uses 300 to 600 token passages with 10 to 15 percent overlap, and every chunk carries metadata for source filtering and citation display.",
        keywords: ["chunking", "chunks", "chunk", "tokens", "overlap", "metadata", "embedding", "embeddings", "index", "source", "size"],
      },
    ],
  },
];

const STOPWORDS = new Set([
  "the", "and", "for", "with", "how", "what", "does", "are", "from", "that", "this", "into",
  "your", "about", "can", "when", "where", "which", "why", "of", "to", "in", "on", "is", "an",
  "by", "as", "at", "or", "be", "it", "its", "do", "if", "not", "than", "then", "their", "there",
  "these", "those", "we", "you", "they", "per", "via", "should", "must", "may", "will", "was",
]);

function normalizeToken(token: string): string {
  let t = token;
  if (t.length > 4 && t.endsWith("ies")) t = `${t.slice(0, -3)}y`;
  else if (t.length > 4 && t.endsWith("s") && !t.endsWith("ss")) t = t.slice(0, -1);
  return t;
}

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ")
    .filter((t) => t.length > 2 && !STOPWORDS.has(t)).map(normalizeToken);
}

function rankPassages(kb: KnowledgeBase, query: string): RankedPassage[] {
  const queryTokens = Array.from(new Set(tokenize(query)));
  const scored = kb.passages.map((passage, index) => {
    const docTokens = new Set(tokenize(`${passage.text} ${passage.keywords.join(" ")}`));
    const matched = queryTokens.filter((t) => docTokens.has(t));
    const coverage = queryTokens.length > 0 ? matched.length / queryTokens.length : 0;
    const raw = 0.22 + coverage * 0.7 + Math.min(0.08, matched.length * 0.02);
    return { passage, matched, score: Math.round(Math.min(0.99, raw) * 100) / 100, index };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.slice(0, 4).map((s) => ({ passage: s.passage, score: s.score, matched: s.matched }));
}

function composeAnswer(kb: KnowledgeBase, query: string, ranked: RankedPassage[]): string {
  const top = ranked[0];
  if (!top) return `No indexed passages are available in ${kb.name}.`;
  if (top.matched.length === 0) {
    return `No keywords in "${query}" overlapped the indexed passages of ${kb.name}. Closest indexed chunk [1] (${top.passage.source}): "${top.passage.text}" Try including domain terms such as ${kb.passages[0].keywords.slice(0, 4).join(", ")}.`;
  }
  const second = ranked.find((r, i) => i > 0 && r.matched.length > 0);
  let answer = `Retrieved from ${kb.name} — [1] ${top.passage.source}: "${top.passage.text}"`;
  if (second) answer += ` Supporting context [2] ${second.passage.source}: "${second.passage.text}"`;
  answer += ` (Extractive answer composed from matched keywords: ${top.matched.slice(0, 5).join(", ")}.)`;
  return answer;
}

export function RagDemo() {
  const [kbId, setKbId] = useState(KNOWLEDGE_BASES[0].id);
  const [queryInput, setQueryInput] = useState(KNOWLEDGE_BASES[0].prompts[0]);
  const [activeQuery, setActiveQuery] = useState(KNOWLEDGE_BASES[0].prompts[0]);
  const [ranked, setRanked] = useState<RankedPassage[]>(() => rankPassages(KNOWLEDGE_BASES[0], KNOWLEDGE_BASES[0].prompts[0]));
  // stage 0..6 = active pipeline stage while running, 7 = run complete.
  const [stage, setStage] = useState<number>(PIPELINE_STAGES.length);
  const [running, setRunning] = useState(false);
  const [runSeq, setRunSeq] = useState(0);

  useEffect(() => {
    if (runSeq === 0) return;
    const timers: number[] = [];
    for (let i = 1; i < PIPELINE_STAGES.length; i += 1) {
      timers.push(window.setTimeout(() => setStage(i), i * 170));
    }
    timers.push(window.setTimeout(() => { setStage(PIPELINE_STAGES.length); setRunning(false); }, PIPELINE_STAGES.length * 170));
    return () => { timers.forEach((id) => window.clearTimeout(id)); };
  }, [runSeq]);

  const kb = KNOWLEDGE_BASES.find((k) => k.id === kbId) ?? KNOWLEDGE_BASES[0];
  const answer = composeAnswer(kb, activeQuery, ranked);
  const citedCount = ranked.filter((r) => r.matched.length > 0).slice(0, 2).length || 1;
  const showRetrieved = !running || stage >= 4;
  const showAnswer = !running || stage >= 6;
  const activeStageName = PIPELINE_STAGES[Math.min(stage, PIPELINE_STAGES.length - 1)];

  const startRun = (targetKb: KnowledgeBase, rawQuery: string) => {
    const q = rawQuery.trim() || targetKb.prompts[0];
    setQueryInput(q);
    setActiveQuery(q);
    setRanked(rankPassages(targetKb, q));
    setRunning(true);
    setStage(0);
    setRunSeq((n) => n + 1);
  };

  const selectKb = (next: KnowledgeBase) => {
    setKbId(next.id);
    startRun(next, next.prompts[0]);
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">Interactive Multi-Knowledge-Base RAG Playground (Simulated)</span>
          <p className="text-xs text-slate-300 mt-0.5">
            Deterministic keyword-overlap retrieval over fictional preloaded documents. No live LLM, embedding model, or vector database is connected.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/25 text-sky-200 border border-sky-400/40">KB: {kb.shortName}</span>
      </div>

      {/* Retrieval pipeline */}
      <div className="iiot-panel p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">Retrieval Pipeline</span>
          <span className="text-[11px] font-mono-tech text-sky-300" aria-live="polite">
            {running ? `Running stage ${stage + 1}/${PIPELINE_STAGES.length}: ${activeStageName}` : "Pipeline idle — last query complete (deterministic simulation)"}
          </span>
        </div>
        <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
          {PIPELINE_STAGES.map((name, i) => {
            const isActive = running && i === stage;
            const isDone = i < stage || stage >= PIPELINE_STAGES.length;
            return (
              <li key={name} aria-current={isActive ? "step" : undefined}
                className={`rounded-lg border px-2.5 py-2 transition-colors ${
                  isActive ? "bg-sky-500/25 border-sky-400/70 text-white"
                    : isDone ? "bg-emerald-500/10 border-emerald-400/35 text-emerald-200"
                      : "bg-slate-900/80 border-slate-800 text-slate-500"
                }`}
              >
                <div className="flex items-center justify-between text-[9px] font-mono-tech uppercase tracking-wider">
                  <span>0{i + 1}</span>
                  <span aria-hidden="true">{isActive ? "◉" : isDone ? "✓" : "○"}</span>
                </div>
                <div className="text-[11px] font-medium mt-0.5 leading-tight">{name}</div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: KB selector, documents, suggested questions */}
        <div className="iiot-panel p-4 lg:col-span-5 space-y-3.5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Select Knowledge Base</div>
            <div className="space-y-1.5">
              {KNOWLEDGE_BASES.map((k) => (
                <button key={k.id} type="button" data-rag-kb={k.id} aria-pressed={kbId === k.id} onClick={() => selectKb(k)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition ${
                    kbId === k.id ? "bg-sky-500/20 text-white border border-sky-400/50"
                      : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800"
                  }`}
                >
                  <span className="block font-medium">{k.name}</span>
                  <span className="block text-[10px] font-mono-tech text-slate-400 mt-0.5">
                    {k.docs.length} documents · {k.passages.length} indexed chunks
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Indexed Sample Documents (Fictional)</div>
            <div className="space-y-1.5">
              {kb.docs.map((d) => (
                <div key={d} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono-tech text-slate-200">
                  <span className="truncate">📄 {d}</span>
                  <span className="text-[9px] text-emerald-400 shrink-0">Indexed</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Suggested Queries</div>
            <div className="space-y-1.5">
              {kb.prompts.map((q) => (
                <button key={q} type="button" data-rag-q={q} onClick={() => startRun(kb, q)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition ${
                    activeQuery === q ? "bg-sky-500/20 text-white border border-sky-400/40"
                      : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: query, answer, retrieved chunks */}
        <div className="iiot-panel p-4 lg:col-span-7 space-y-3.5">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1" htmlFor="rag-custom-input">
              Query (edit freely — any keyword is matched against the selected KB)
            </label>
            <div className="flex gap-2">
              <input type="text" id="rag-custom-input" value={queryInput} onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") startRun(kb, queryInput); }}
                placeholder="Ask about a topic in the selected knowledge base…"
                className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <button type="button" id="rag-run-btn" onClick={() => startRun(kb, queryInput)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer shrink-0"
              >
                Run Retrieval
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-sky-400/25 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">Grounded Extractive Answer (Simulated)</span>
              <span className="text-[10px] font-mono-tech text-emerald-300">
                {showAnswer ? `${citedCount} citation${citedCount > 1 ? "s" : ""} referenced` : "Composing…"}
              </span>
            </div>
            {showAnswer ? (
              <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed mt-1">{answer}</p>
            ) : (
              <p className="text-xs text-slate-400 mt-1 font-mono-tech">{activeStageName} in progress… answer will be composed from the top retrieved passage(s).</p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Top Retrieved Chunks (Keyword-Overlap Similarity, Demo Scores)</span>
              <span className="text-[10px] font-mono-tech text-slate-500">Query: &ldquo;{activeQuery}&rdquo;</span>
            </div>
            {showRetrieved ? (
              <div className="space-y-2">
                {ranked.map((r, i) => {
                  const pct = Math.round(r.score * 100);
                  return (
                    <div key={r.passage.source} className={`rounded-lg bg-slate-900/75 border p-3 text-xs ${i === 0 ? "border-emerald-400/30" : "border-slate-800"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono-tech mb-1">
                        <span className="text-amber-300">[{i + 1}] {r.passage.source}</span>
                        <span className={i === 0 ? "text-emerald-300" : "text-sky-300"}>Similarity: {r.score.toFixed(2)}</span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-slate-800 overflow-hidden mb-1.5">
                        <div className={`h-full ${i === 0 ? "bg-emerald-400" : "bg-sky-400"}`} style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">{r.passage.text}</p>
                      {r.matched.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {r.matched.slice(0, 5).map((m) => (
                            <span key={m} className="px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-400/20 text-[9px] font-mono-tech text-sky-300">{m}</span>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[9px] font-mono-tech text-slate-500 mt-1.5">No keyword overlap — fallback ranking</div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg bg-slate-900/60 border border-dashed border-slate-700 p-5 text-center text-xs text-slate-500 font-mono-tech">
                Vector retrieval stage pending — highlighting pipeline stages…
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
