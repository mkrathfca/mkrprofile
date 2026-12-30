"use client";

import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "./ui";

interface KbPassage { source: string; text: string; keywords: string[] }
interface EnterpriseKb { id: string; name: string; docs: string[]; prompts: string[]; passages: KbPassage[] }
interface EvidenceItem { source: string; score: number; text: string; matched: string[] }
interface ChatMessage {
  id: number; role: "user" | "assistant"; text: string;
  evidence?: EvidenceItem[]; confidence?: { label: string; score: number; status: string };
}

const ENTERPRISE_KBS: EnterpriseKb[] = [
  {
    id: "hr", name: "HR & Workplace Policy",
    docs: ["Employee_Handbook_2026_Sample.pdf", "Remote_Work_Standard.docx", "Leave_and_Attendance_Policy.pdf", "Code_of_Conduct_Sample.docx"],
    prompts: [
      "How many days per week can I work remotely?",
      "How many annual leave days carry forward?",
      "What is the notice period for resignation?",
      "Are gifts from suppliers allowed?",
    ],
    passages: [
      { source: "Remote_Work_Standard.docx • Sec 2.1", text: "Hybrid employees are expected on-site three days per week (Tuesday to Thursday) with core collaboration hours of 10:00 to 16:00 local time. Up to 10 remote days per quarter may be used for focused work with manager approval.", keywords: ["remote", "work", "hybrid", "onsite", "days", "week", "office", "tuesday", "thursday", "flexible", "home", "per"] },
      { source: "Leave_and_Attendance_Policy.pdf • Sec 4.3", text: "Annual leave entitlement is 24 days. Up to 5 unused days may carry forward into the first quarter of the following year; any remainder lapses on 31 March.", keywords: ["annual", "leave", "carry", "forward", "days", "holiday", "vacation", "balance", "accrual", "lapse", "unused"] },
      { source: "Employee_Handbook_2026_Sample.pdf • Sec 9.1", text: "The notice period during probation is 15 days. After confirmation, employees serve 60 days of written notice; the notice period may be waived or shortened by mutual written agreement.", keywords: ["notice", "period", "resignation", "resign", "probation", "60", "15", "written", "exit", "quit"] },
      { source: "Code_of_Conduct_Sample.docx • Sec 6.2", text: "Employees may not accept gifts from suppliers with a value above $50 without written approval from a function head. Cash, gift cards and vouchers of any value must be declined.", keywords: ["gift", "gifts", "supplier", "suppliers", "vendor", "hospitality", "bribe", "cash", "voucher", "conduct", "allowed", "accept"] },
      { source: "Leave_and_Attendance_Policy.pdf • Sec 3.1", text: "Sick leave is credited at 10 days per calendar year. A medical certificate is required for any absence longer than two consecutive working days.", keywords: ["sick", "leave", "medical", "certificate", "absence", "absent", "health", "doctor"] },
    ],
  },
  {
    id: "sop", name: "Engineering SOPs",
    docs: ["SealPot_Maintenance_SOP_v3.pdf", "LOTO_Procedure_Sample.pdf", "Calibration_Control_SOP.docx", "Incident_Escalation_SOP.pdf"],
    prompts: [
      "What is the lock-out tag-out sequence before maintenance?",
      "When is seal-pot barrier fluid replaced?",
      "How often are plant pressure transmitters calibrated?",
      "When must an incident be escalated?",
    ],
    passages: [
      { source: "LOTO_Procedure_Sample.pdf • Sec 3.1", text: "Before maintenance: notify affected teams, isolate all energy sources, apply personal locks and tags, verify the zero-energy state with a tester, then attempt a normal start to confirm isolation.", keywords: ["lock", "lockout", "tagout", "loto", "isolation", "energy", "zero", "maintenance", "sequence", "tags", "locks", "notify"] },
      { source: "SealPot_Maintenance_SOP_v3.pdf • Sec 4.2", text: "Replace seal-pot barrier fluid every 4,000 operating hours or when the health index drops below 75. Review fluid level, pressure and temperature trends before each change.", keywords: ["seal", "pot", "seal-pot", "barrier", "fluid", "replace", "replaced", "change", "4000", "hours", "health", "index", "maintenance"] },
      { source: "Calibration_Control_SOP.docx • Sec 2.4", text: "Pressure transmitters are calibrated every 12 months, or after any repair or range change, using a reference standard traceable to national measurement standards.", keywords: ["pressure", "transmitter", "transmitters", "calibrated", "calibration", "12", "months", "annual", "reference", "standard", "instrument"] },
      { source: "Incident_Escalation_SOP.pdf • Sec 1.3", text: "Any lost-time injury, process safety event or environmental release must be escalated to the Plant Manager within 15 minutes and recorded in the incident register within 24 hours.", keywords: ["incident", "escalate", "escalated", "escalation", "injury", "safety", "release", "manager", "15", "minutes", "report", "register"] },
      { source: "LOTO_Procedure_Sample.pdf • Sec 4.2", text: "Personal locks are removed only by the person who applied them. If that person is unavailable, a documented removal procedure requires shift supervisor and EHS approval.", keywords: ["personal", "lock", "removal", "removed", "supervisor", "ehs", "approval", "procedure", "owner", "unavailable"] },
    ],
  },
  {
    id: "lessons", name: "Project Lessons Learned",
    docs: ["Project_Retrospective_2024_Sample.pdf", "Lessons_Learned_Register.xlsx", "Delivery_Governance_Guide.docx", "Risk_Management_Playbook.pdf"],
    prompts: [
      "What caused the schedule slip on the dashboard rollout?",
      "How should requirements changes be governed?",
      "What reduces data integration risk early in a project?",
      "How are lessons learned captured at closure?",
    ],
    passages: [
      { source: "Project_Retrospective_2024_Sample.pdf • Lesson 4", text: "The analytics dashboard rollout slipped five weeks because telemetry tag naming was not frozen before dashboard build. Lesson: freeze the tag dictionary at design sign-off and version it with the API contract.", keywords: ["dashboard", "rollout", "schedule", "slip", "slipped", "delay", "tag", "naming", "telemetry", "freeze", "design", "weeks"] },
      { source: "Delivery_Governance_Guide.docx • Sec 3.2", text: "Scope changes after design freeze require a written change request, an impact assessment on schedule and cost, and approval by the project steering group before work begins.", keywords: ["scope", "change", "changes", "requirement", "requirements", "request", "governance", "governed", "approval", "steering", "impact", "freeze"] },
      { source: "Risk_Management_Playbook.pdf • Sec 2.1", text: "Run a data-source readiness assessment in week one: confirm sample extracts, field ownership, refresh frequency and data quality rules for every integration before estimating effort.", keywords: ["data", "integration", "risk", "readiness", "early", "source", "sample", "refresh", "quality", "estimate", "reduces"] },
      { source: "Lessons_Learned_Register.xlsx • Column Guide", text: "Capture lessons at every phase gate, not only at closure. Each entry records context, impact, root cause, recommendation and an owner; the PMO reviews open actions monthly.", keywords: ["lessons", "learned", "capture", "captured", "closure", "phase", "gate", "owner", "pmo", "register", "review"] },
      { source: "Project_Retrospective_2024_Sample.pdf • Lesson 7", text: "Weekly 15-minute cross-team stand-ups reduced integration defects by surfacing interface changes early; handoffs between data and application teams were tracked on a shared board.", keywords: ["standup", "stand-ups", "communication", "team", "handoff", "interface", "defect", "weekly", "collaboration", "reduced"] },
    ],
  },
];

const STOPWORDS = new Set([
  "the", "and", "for", "with", "how", "what", "does", "are", "from", "that", "this", "into", "your",
  "about", "can", "when", "where", "which", "why", "of", "to", "in", "on", "is", "an", "by", "as",
  "at", "or", "be", "it", "its", "do", "if", "not", "than", "then", "their", "there", "these",
  "those", "we", "you", "they", "per", "via", "should", "must", "may", "will", "was", "many", "much",
]);

function normalize(token: string): string {
  if (token.length > 4 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 4 && token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ")
    .filter((t) => t.length > 2 && !STOPWORDS.has(t)).map(normalize);
}

function retrieveEvidence(kb: EnterpriseKb, query: string): EvidenceItem[] {
  const qTokens = Array.from(new Set(tokenize(query)));
  const scored = kb.passages.map((p, index) => {
    const docTokens = new Set(tokenize(`${p.text} ${p.keywords.join(" ")}`));
    const matched = qTokens.filter((t) => docTokens.has(t));
    const coverage = qTokens.length > 0 ? matched.length / qTokens.length : 0;
    const score = Math.round(Math.min(0.98, 0.2 + coverage * 0.72 + Math.min(0.08, matched.length * 0.02)) * 100) / 100;
    return { source: p.source, text: p.text, matched, score, index };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((s) => ({ source: s.source, text: s.text, matched: s.matched, score: s.score })).slice(0, 3);
}

function confidenceFor(evidence: EvidenceItem[]): { label: string; score: number; status: string } {
  const top = evidence[0];
  const score = top ? top.score : 0;
  if (!top || top.matched.length === 0) return { label: "Low", score, status: "offline" };
  if (score >= 0.72) return { label: "High", score, status: "normal" };
  if (score >= 0.48) return { label: "Medium", score, status: "info" };
  return { label: "Low", score, status: "warning" };
}

function buildReply(kb: EnterpriseKb, query: string, evidence: EvidenceItem[]): { text: string; confidence: { label: string; score: number; status: string } } {
  const confidence = confidenceFor(evidence);
  const top = evidence[0];
  if (!top || top.matched.length === 0) {
    return {
      confidence,
      text: `I could not match any keywords from "${query}" to the sample passages in ${kb.name}.\n\nTry rephrasing with domain terms from the suggested questions. This assistant only answers from fictional preloaded passages.`,
    };
  }
  const supporting = evidence.slice(1).find((e) => e.matched.length > 0);
  const lines = [`Based on the indexed ${kb.name} samples:`, "", `[1] ${top.text}`, `— Source: ${top.source}`];
  if (supporting) lines.push("", `[2] ${supporting.text}`, `— Source: ${supporting.source}`);
  lines.push(
    "",
    `Answer composed from ${supporting ? "passages [1] and [2]" : "passage [1]"} (matched keywords: ${top.matched.slice(0, 4).join(", ")}). Grounded extractive response — simulated, no LLM connected.`,
  );
  return { confidence, text: lines.join("\n") };
}

function buildInitialMessages(kb: EnterpriseKb): ChatMessage[] {
  const question = kb.prompts[0];
  const evidence = retrieveEvidence(kb, question);
  const reply = buildReply(kb, question, evidence);
  return [
    {
      id: 0, role: "assistant",
      text: `Welcome to the simulated ${kb.name} assistant. Pick a suggested question or type your own — replies are composed only from fictional preloaded passages, with citations. No LLM or external API is connected.`,
    },
    { id: 1, role: "user", text: question },
    { id: 2, role: "assistant", text: reply.text, evidence, confidence: reply.confidence },
  ];
}

export function EnterpriseKnowledgeAssistant() {
  const [kbId, setKbId] = useState(ENTERPRISE_KBS[0].id);
  const [queryInput, setQueryInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() => buildInitialMessages(ENTERPRISE_KBS[0]));
  const scrollRef = useRef<HTMLDivElement>(null);
  const kb = ENTERPRISE_KBS.find((k) => k.id === kbId) ?? ENTERPRISE_KBS[0];

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, kbId]);

  const ask = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    const evidence = retrieveEvidence(kb, question);
    const reply = buildReply(kb, question, evidence);
    setMessages((prev) => [
      ...prev,
      { id: prev.length, role: "user", text: question },
      { id: prev.length + 1, role: "assistant", text: reply.text, evidence, confidence: reply.confidence },
    ]);
    setQueryInput("");
  };

  const selectKb = (next: EnterpriseKb) => {
    setKbId(next.id);
    setQueryInput("");
    setMessages(buildInitialMessages(next));
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">Simulated Enterprise Knowledge Assistant (Preloaded Sample Corpus)</span>
          <p className="text-xs text-slate-300 mt-0.5">
            Ask a question and the assistant retrieves fictional passages by keyword overlap, then composes a grounded, source-referenced reply. No LLM or external API is connected.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-200 border border-emerald-400/35">Deterministic keyword matching</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: KBs, docs, prompts */}
        <div className="iiot-panel p-4 lg:col-span-4 space-y-3.5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Knowledge Base</div>
            <div className="space-y-1.5">
              {ENTERPRISE_KBS.map((k) => (
                <button key={k.id} type="button" data-eka-kb={k.id} aria-pressed={kbId === k.id} onClick={() => selectKb(k)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition ${
                    kbId === k.id ? "bg-sky-500/20 text-white border border-sky-400/50"
                      : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800"
                  }`}
                >
                  <span className="block font-medium">{k.name}</span>
                  <span className="block text-[10px] font-mono-tech text-slate-400 mt-0.5">
                    {k.docs.length} sample documents · {k.passages.length} passages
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
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Suggested Questions</div>
            <div className="space-y-1.5">
              {kb.prompts.map((q) => (
                <button key={q} type="button" data-eka-q={q} onClick={() => ask(q)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-sky-400/40"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: conversation */}
        <div className="iiot-panel p-4 lg:col-span-8 flex flex-col min-h-[420px]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="text-xs font-semibold text-white truncate">{kb.name} Assistant</span>
              <span className="text-[10px] font-mono-tech text-slate-500">simulated · extractive</span>
            </div>
            <button type="button" onClick={() => setMessages(buildInitialMessages(kb))}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
            >
              ↺ Reset Chat
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 max-h-[420px] overflow-y-auto custom-scroll pr-1 space-y-3" aria-live="polite" aria-label="Assistant conversation">
            {messages.map((m) => {
              if (m.role === "user") {
                return (
                  <div key={m.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-xl rounded-br-sm bg-sky-500/15 border border-sky-400/30 px-3 py-2 text-xs text-sky-50">{m.text}</div>
                  </div>
                );
              }
              return (
                <div key={m.id} className="flex justify-start">
                  <div className="w-full max-w-[94%] rounded-xl rounded-bl-sm bg-slate-900/90 border border-slate-800 px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <span className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">Knowledge Assistant (Simulated)</span>
                      {m.confidence ? (
                        <span className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono-tech text-slate-400">Match score {m.confidence.score.toFixed(2)}</span>
                          <StatusBadge status={m.confidence.status} label={`${m.confidence.label.toUpperCase()} MATCH`} />
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-line">{m.text}</p>
                    {m.evidence && m.evidence.length > 0 ? (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-1.5">
                        <div className="text-[10px] uppercase tracking-wider text-slate-400">Retrieved Evidence</div>
                        {m.evidence.map((e, idx) => (
                          <div key={e.source} className={`rounded-lg border p-2 text-[11px] ${
                            idx === 0 && e.matched.length > 0 ? "bg-slate-950/70 border-emerald-400/25" : "bg-slate-950/50 border-slate-800"
                          }`}>
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] font-mono-tech mb-0.5">
                              <span className="text-amber-300">[{idx + 1}] {e.source}</span>
                              <span className={idx === 0 ? "text-emerald-300" : "text-sky-300"}>Score {e.score.toFixed(2)}</span>
                            </div>
                            <p className="text-slate-400 leading-relaxed">{e.text}</p>
                            {e.matched.length > 0 ? (
                              <div className="text-[9px] font-mono-tech text-sky-400/90 mt-1">matched: {e.matched.slice(0, 5).join(", ")}</div>
                            ) : (
                              <div className="text-[9px] font-mono-tech text-slate-600 mt-1">no keyword overlap — fallback ranking</div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 mt-3 border-t border-slate-800">
            <label htmlFor="eka-query-input" className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              Ask the {kb.name} assistant
            </label>
            <div className="flex gap-2">
              <input type="text" id="eka-query-input" value={queryInput} onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") ask(queryInput); }}
                placeholder="Type a question, e.g. 'remote work days' or 'calibration interval'…"
                className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <button type="button" id="eka-ask-btn" onClick={() => ask(queryInput)} disabled={queryInput.trim().length === 0}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Ask
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
