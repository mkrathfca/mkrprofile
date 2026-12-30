"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "./ui";

type AgentId = "planner" | "research" | "tool" | "validation" | "response";
type WorkflowPhase = "idle" | "running" | "paused" | "done";

interface PlanStep {
  agent: AgentId;
  action: string;
  output: string;
  tool?: string;
  toolResult?: string;
  durationMs: number;
}

interface TaskPreset {
  id: string;
  label: string;
  task: string;
  plan: PlanStep[];
}

interface TraceEntry {
  id: number;
  simTime: string;
  agent: AgentId;
  action: string;
  tool?: string;
  toolResult?: string;
}

const AGENTS: { id: AgentId; name: string; role: string; glyph: string }[] = [
  { id: "planner", name: "Planner", role: "Task decomposition", glyph: "PL" },
  { id: "research", name: "Research / Retrieval", role: "Fictional note search", glyph: "RS" },
  { id: "tool", name: "Tool Execution", role: "Simulated tool calls", glyph: "TL" },
  { id: "validation", name: "Validation", role: "Checks & guardrails", glyph: "VL" },
  { id: "response", name: "Final Response", role: "Synthesis & citations", glyph: "OK" },
];

const AGENT_NAME: Record<AgentId, string> = {
  planner: "Planner",
  research: "Research / Retrieval",
  tool: "Tool Execution",
  validation: "Validation",
  response: "Final Response",
};

const TASK_PRESETS: TaskPreset[] = [
  {
    id: "invoice-batch",
    label: "Analyze supplier invoice batch",
    task: "Analyze supplier invoice batch INV-2041 for mismatches and approval routing.",
    plan: [
      {
        agent: "planner",
        action: "Decompose task & draft execution plan",
        output:
          "Plan: 1) Load invoice batch 2) Match invoices to purchase orders 3) Flag price/quantity variance above 2% 4) Route exceptions for approval.",
        durationMs: 700,
      },
      {
        agent: "research",
        action: "Retrieve matching policy & contract terms",
        tool: 'docs.search("invoice tolerance policy + supplier agreement")',
        toolResult: "3 fictional passages matched: ±2% tolerance, 3-way match required, CFO approval above $25k.",
        output:
          "Grounded rules: 3-way match (PO / goods receipt / invoice), price tolerance ±2%, escalation above $25,000.",
        durationMs: 800,
      },
      {
        agent: "tool",
        action: "Run 3-way match on batch INV-2041",
        tool: 'erp.match_invoices(batch="INV-2041", tolerance=0.02)',
        toolResult: "24 invoices processed · 21 matched · 3 exceptions.",
        output:
          "24 invoices processed: 21 clean matches; 3 exceptions (2 price variance, 1 missing goods receipt).",
        durationMs: 850,
      },
      {
        agent: "tool",
        action: "Draft approval routing for exceptions",
        tool: 'workflow.route(exceptions=["INV-2041-07","INV-2041-14","INV-2041-19"])',
        toolResult: "2 → Procurement review · 1 → Finance controller (CFO approval required).",
        output: "Routed 3 exceptions to owners with due dates; 21 invoices queued for the next payment run.",
        durationMs: 700,
      },
      {
        agent: "validation",
        action: "Validate totals, duplicates & approval limits",
        tool: 'checks.run(["amounts","duplicates","approval_limit"])',
        toolResult: "6/6 checks passed · 0 duplicate payments.",
        output:
          "Checks passed: batch total $184,320.50; no duplicates; INV-2041-19 ($31,480) exceeds $25k → CFO approval required.",
        durationMs: 750,
      },
      {
        agent: "response",
        action: "Compose final response",
        output:
          "Invoice batch INV-2041: 24 invoices totalling $184,320.50 processed. 21 are approved for the next payment run; 3 exceptions were routed — INV-2041-07 and INV-2041-14 (price variance) to Procurement, and INV-2041-19 (missing goods receipt, $31,480) to the Finance Controller with CFO approval. Next step: clear exceptions before the Friday cut-off.",
        durationMs: 650,
      },
    ],
  },
  {
    id: "ops-briefing",
    label: "Prepare weekly operations briefing",
    task: "Prepare the weekly operations briefing for plant leadership.",
    plan: [
      {
        agent: "planner",
        action: "Outline briefing structure",
        output:
          "Briefing outline: headline KPIs, output vs plan, downtime drivers, energy intensity, top 3 actions.",
        durationMs: 650,
      },
      {
        agent: "research",
        action: "Pull KPI snapshot from reporting store",
        tool: 'metrics.query(window="last_7_days", assets="Line-1,Line-2,Line-3")',
        toolResult: "OEE 82.4% (+1.8 pts WoW) · Downtime 6.2 h · Energy 4.31 MWh.",
        output:
          "OEE 82.4% (+1.8 pts WoW), output 12,480 units (99.1% of plan), downtime 6.2 h, energy 4.31 MWh.",
        durationMs: 800,
      },
      {
        agent: "tool",
        action: "Rank downtime drivers",
        tool: 'downtime.rank(window="7d")',
        toolResult: "1) Sealer changeover 2.4 h · 2) Feeder slowdown 1.9 h · 3) Planned PM 1.2 h.",
        output:
          "Top downtime drivers: changeover 2.4 h (39%), feeder slowdown 1.9 h (31%), planned maintenance 1.2 h (19%).",
        durationMs: 750,
      },
      {
        agent: "validation",
        action: "Cross-check figures against source tables",
        tool: 'checks.reconcile(["oee","output","downtime","energy"])',
        toolResult: "0 mismatches across 4 sources.",
        output: "All headline figures reconciled with shift logs and energy meter totals.",
        durationMs: 700,
      },
      {
        agent: "tool",
        action: "Match playbook actions to drivers",
        tool: 'playbook.suggest(["changeover","feeder_slowdown"])',
        toolResult: "2 fictional playbook actions found.",
        output:
          "Proposed actions: run an SMED changeover trial on Line 2; inspect the Line 1 feeder drive.",
        durationMs: 700,
      },
      {
        agent: "response",
        action: "Compose briefing",
        output:
          "Weekly Operations Briefing (simulated): OEE 82.4% (+1.8 pts WoW), output 12,480 units at 99.1% of plan, downtime 6.2 h led by changeover at 2.4 h. Energy intensity improved 3.2% week on week. Decisions requested: approve the SMED changeover trial on Line 2 and the feeder drive inspection on Line 1.",
        durationMs: 700,
      },
    ],
  },
  {
    id: "alarm-triage",
    label: "Triage equipment alarm summary",
    task: "Triage the overnight equipment alarm summary and prioritise follow-ups.",
    plan: [
      {
        agent: "planner",
        action: "Define triage rules",
        output:
          "Triage rule: group alarms by asset, prioritise safety-critical and repeat alarms, deduplicate nuisance chatter.",
        durationMs: 650,
      },
      {
        agent: "tool",
        action: "Fetch overnight alarms",
        tool: 'alarmstore.query(window="22:00-06:00", site="Plant-A")',
        toolResult: "37 raw alarms → 9 unique events after dedupe.",
        output: "37 raw alarms collapsed to 9 unique events across 5 assets.",
        durationMs: 800,
      },
      {
        agent: "research",
        action: "Look up criticality matrix & response SOP",
        tool: 'docs.search("alarm priority matrix + asset criticality")',
        toolResult: "2 fictional passages matched: criticality tiers + 15-minute response SOP.",
        output: "Priority matrix applied: 2 critical, 3 high, 4 routine follow-ups.",
        durationMs: 750,
      },
      {
        agent: "validation",
        action: "Check for nuisance chatter & duplicates",
        tool: 'alarmstore.chatter_score(asset="Pump-04")',
        toolResult: "Pump-04: 18 repeats in 40 min (sensor flutter suspected).",
        output:
          "Flagged Pump-04 for sensor flutter; merged 18 repeat alarms into 1 event before prioritisation.",
        durationMs: 750,
      },
      {
        agent: "response",
        action: "Summarise & assign follow-ups",
        output:
          "Overnight alarm triage (simulated): 2 critical (Compressor-2 high discharge temperature; Dryer-1 emergency stop), 3 high, 4 routine. Recommended: inspect Compressor-2 and Dryer-1 immediately, verify Pump-04 pressure sensor wiring, and queue the remaining items for day shift.",
        durationMs: 700,
      },
    ],
  },
];

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "a", "an", "to", "of",
  "in", "on", "is", "are", "be", "it", "by", "as", "at", "or", "we", "our", "then",
]);

function extractTopics(text: string): string[] {
  const seen = new Set<string>();
  const topics: string[] = [];
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w))
    .forEach((w) => {
      if (!seen.has(w)) {
        seen.add(w);
        topics.push(w);
      }
    });
  return topics.slice(0, 4);
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Deterministic scripted plan for a user-edited task that matches no preset. */
function buildCustomPlan(task: string): PlanStep[] {
  const clean = truncate(task.replace(/\s+/g, " ").trim() || "Review the provided task", 110);
  const topics = extractTopics(clean);
  const topicLabel = topics.length > 0 ? topics.join(", ") : "task scope, deliverables, next steps";
  return [
    {
      agent: "planner",
      action: "Decompose custom task",
      output: `Plan for "${clean}": 1) clarify scope & constraints 2) retrieve fictional reference notes 3) apply a checklist template 4) validate 5) draft a response.`,
      durationMs: 700,
    },
    {
      agent: "research",
      action: "Search fictional reference notes",
      tool: `docs.search(query="${topicLabel}")`,
      toolResult: "3 fictional sample notes matched (scripted, no external lookup).",
      output: `Reference themes for "${truncate(clean, 70)}": ${topicLabel}. Notes are fictional placeholders used to structure the reply.`,
      durationMs: 800,
    },
    {
      agent: "tool",
      action: "Apply structured checklist template",
      tool: "checklist.evaluate(task)",
      toolResult: "4 checklist sections populated: scope, constraints, risks, next action.",
      output: "Checklist applied: scope confirmed, constraints listed, risks flagged, one next action proposed.",
      durationMs: 750,
    },
    {
      agent: "validation",
      action: "Validate against task text & guardrails",
      tool: 'checks.run(["grounding","completeness","no_external_calls"])',
      toolResult: "3/3 checks passed · reply stays within the provided task text.",
      output: "Validated: reply only uses the task text and fictional templates; no external calls made.",
      durationMs: 700,
    },
    {
      agent: "response",
      action: "Draft final response",
      output: `Simulated response for "${clean}": start by confirming scope and owners, use the reference themes (${topicLabel}) to structure the work, then close the checklist — define deliverables, dependencies, risks and one concrete next action with an owner and date.`,
      durationMs: 700,
    },
  ];
}

function getAgentStatus(
  agentId: AgentId,
  steps: PlanStep[],
  stepIndex: number,
  phase: WorkflowPhase,
): "idle" | "running" | "done" {
  const own = steps.map((s, i) => ({ s, i })).filter((x) => x.s.agent === agentId);
  if (own.length === 0) return "idle";
  if (own.every((x) => x.i < stepIndex)) return "done";
  const isCurrent = own.some((x) => x.i === stepIndex);
  if (isCurrent && (phase === "running" || phase === "paused")) return "running";
  return "idle";
}

function getAgentOutputs(agentId: AgentId, steps: PlanStep[], stepIndex: number): { text: string; live: boolean }[] {
  const completed = steps
    .map((s, i) => ({ s, i }))
    .filter((x) => x.s.agent === agentId && x.i < stepIndex)
    .map((x) => ({ text: x.s.output, live: false }));
  const current = steps[stepIndex];
  if (current && current.agent === agentId) {
    completed.push({ text: current.output, live: true });
  }
  return completed;
}

export function AgenticWorkflowDemo() {
  const [taskInput, setTaskInput] = useState(TASK_PRESETS[0].task);
  const [activePresetId, setActivePresetId] = useState<string | null>(TASK_PRESETS[0].id);
  const [steps, setSteps] = useState<PlanStep[]>([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [phase, setPhase] = useState<WorkflowPhase>("idle");
  const [trace, setTrace] = useState<TraceEntry[]>([]);

  // One deterministic timer per in-flight step; cleaned up on pause, reset, re-run or unmount.
  useEffect(() => {
    if (phase !== "running") return;
    const current = steps[stepIndex];
    if (!current) return;
    const timer = window.setTimeout(() => {
      const elapsedMs = steps.slice(0, stepIndex + 1).reduce((sum, s) => sum + s.durationMs, 0);
      setTrace((prev) => [
        ...prev,
        {
          id: stepIndex,
          simTime: `T+${(elapsedMs / 1000).toFixed(1)}s`,
          agent: current.agent,
          action: current.action,
          tool: current.tool,
          toolResult: current.toolResult,
        },
      ]);
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      if (nextIndex >= steps.length) setPhase("done");
    }, current.durationMs);
    return () => window.clearTimeout(timer);
  }, [phase, stepIndex, steps]);

  const isLocked = phase === "running" || phase === "paused";
  const progressPct = steps.length > 0 ? Math.round((stepIndex / steps.length) * 100) : 0;
  const currentStep = phase === "running" || phase === "paused" ? steps[stepIndex] : undefined;
  const finalOutput = steps
    .filter((s, i) => s.agent === "response" && i < stepIndex)
    .map((s) => s.output)
    .pop();

  const applyPreset = (preset: TaskPreset) => {
    setTaskInput(preset.task);
    setActivePresetId(preset.id);
    setSteps([]);
    setStepIndex(0);
    setTrace([]);
    setPhase("idle");
  };

  const handleRun = () => {
    if (phase === "paused") {
      setPhase("running");
      return;
    }
    if (phase === "running") return;
    const trimmed = taskInput.trim();
    const preset = activePresetId ? TASK_PRESETS.find((p) => p.id === activePresetId) : undefined;
    const plan = preset && preset.task === trimmed ? preset.plan : buildCustomPlan(trimmed);
    setSteps(plan);
    setTrace([]);
    setStepIndex(0);
    setPhase("running");
  };

  const handleReset = () => {
    setPhase("idle");
    setSteps([]);
    setStepIndex(0);
    setTrace([]);
  };

  const runLabel =
    phase === "running" ? "Running…" : phase === "paused" ? "Resume Run" : phase === "done" ? "Run Again" : "Run Workflow";

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Interactive Agent Orchestration Demonstration
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Simulated deterministic workflow — no live AI model or API calls. Every plan, tool call and
            response is scripted from fictional sample content.
          </p>
        </div>
        <StatusBadge
          status={phase === "running" ? "info" : phase === "paused" ? "warning" : phase === "done" ? "normal" : "offline"}
          label={phase === "running" ? "RUNNING" : phase === "paused" ? "PAUSED" : phase === "done" ? "COMPLETE" : "IDLE"}
        />
      </div>

      {/* Task configuration & controls */}
      <div className="iiot-panel p-4 mb-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">
            Task Input &amp; Scripted Presets
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400">
            Steps {stepIndex}/{steps.length || "—"}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TASK_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              data-agent-preset={p.id}
              aria-pressed={activePresetId === p.id}
              disabled={isLocked}
              onClick={() => applyPreset(p)}
              className={`px-3 py-1.5 rounded-lg text-[11px] cursor-pointer transition border disabled:opacity-50 disabled:cursor-not-allowed ${
                activePresetId === p.id
                  ? "bg-sky-500/20 border-sky-400/50 text-white"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="agentic-task-input" className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            Task description (edit for a custom scripted plan)
          </label>
          <textarea
            id="agentic-task-input"
            rows={2}
            value={taskInput}
            disabled={isLocked}
            onChange={(e) => {
              setTaskInput(e.target.value);
              setActivePresetId(null);
            }}
            placeholder="Describe a task, e.g. 'Summarise this week's supplier delivery risks'…"
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 resize-y disabled:opacity-60"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              id="agentic-run-btn"
              onClick={handleRun}
              disabled={phase === "running"}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ▶ {runLabel}
            </button>
            <button
              type="button"
              id="agentic-pause-btn"
              onClick={() => setPhase("paused")}
              disabled={phase !== "running"}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/30 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ❚❚ Pause
            </button>
            <button
              type="button"
              id="agentic-reset-btn"
              onClick={handleReset}
              disabled={phase === "idle" && steps.length === 0}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ↺ Reset
            </button>
          </div>
          <span className="text-[10px] font-mono-tech text-slate-500">
            {activePresetId ? "Scripted preset plan" : "Generic deterministic plan for custom task"}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
          <div
            className={`h-full transition-all duration-300 ${phase === "done" ? "bg-emerald-400" : "bg-sky-400"}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Agents */}
        <div className="lg:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {AGENTS.map((agent) => {
              const status = getAgentStatus(agent.id, steps, stepIndex, phase);
              const outputs = getAgentOutputs(agent.id, steps, stepIndex);
              const isPausedCurrent = status === "running" && phase === "paused";
              return (
                <div
                  key={agent.id}
                  data-agent={agent.id}
                  data-agent-status={status}
                  className={`rounded-xl border p-3 transition-colors ${
                    status === "running"
                      ? "bg-sky-500/[0.07] border-sky-400/50"
                      : status === "done"
                        ? "bg-slate-900/80 border-emerald-400/25"
                        : "bg-slate-900/60 border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-md border flex items-center justify-center text-[10px] font-mono-tech shrink-0 ${
                          status === "done"
                            ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                            : status === "running"
                              ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                              : "bg-slate-800 border-slate-700 text-slate-400"
                        }`}
                        aria-hidden="true"
                      >
                        {agent.glyph}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{agent.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{agent.role}</div>
                      </div>
                    </div>
                    <StatusBadge
                      status={
                        status === "done"
                          ? "normal"
                          : status === "running"
                            ? isPausedCurrent
                              ? "warning"
                              : "info"
                            : "offline"
                      }
                      label={
                        status === "done"
                          ? "DONE"
                          : status === "running"
                            ? isPausedCurrent
                              ? "PAUSED"
                              : "RUNNING"
                            : "IDLE"
                      }
                    />
                  </div>
                  <div className="mt-2.5 min-h-[74px] max-h-[132px] overflow-y-auto custom-scroll rounded-lg bg-slate-950/70 border border-slate-800/80 p-2 text-[11px] leading-relaxed">
                    {outputs.length === 0 ? (
                      <p className="text-slate-500 font-mono-tech">
                        {status === "idle" && steps.length > 0 ? "Queued — waiting for upstream step." : "Awaiting task run."}
                      </p>
                    ) : (
                      outputs.map((o, idx) => (
                        <p
                          key={`${agent.id}-${idx}`}
                          className={`${idx > 0 ? "mt-1.5 pt-1.5 border-t border-slate-800/80" : ""} ${
                            o.live ? "text-sky-200" : "text-slate-300"
                          }`}
                        >
                          {o.live ? "▸ " : "✓ "}
                          {o.text}
                        </p>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="iiot-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">
                Simulated Final Response
              </span>
              <span className="text-[10px] font-mono-tech text-slate-500">
                Template output — not generated by an LLM
              </span>
            </div>
            {finalOutput ? (
              <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">{finalOutput}</p>
            ) : (
              <p className="text-xs text-slate-500 font-mono-tech">
                {phase === "running" || phase === "paused"
                  ? "Final response will appear after the validation and response agents complete."
                  : "Run a preset or custom task to generate the scripted final response."}
              </p>
            )}
          </div>
        </div>

        {/* Trace log */}
        <div className="iiot-panel p-4 lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
              Execution Trace (Simulated)
            </span>
            <span className="text-[10px] font-mono-tech text-slate-500">{trace.length} event(s)</span>
          </div>
          <div className="space-y-2 max-h-[380px] overflow-y-auto custom-scroll pr-1">
            {trace.length === 0 && !currentStep ? (
              <p className="text-xs text-slate-500 py-4 text-center font-mono-tech">
                No trace yet — choose a task preset or type a task, then press Run.
              </p>
            ) : null}
            {trace.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg bg-slate-950/80 border border-slate-800 p-2.5 text-[11px] font-mono-tech"
              >
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-amber-300">
                    [{entry.id + 1}] {AGENT_NAME[entry.agent]}
                  </span>
                  <span className="text-slate-500">{entry.simTime}</span>
                </div>
                <div className="text-slate-200 mt-0.5 leading-snug">{entry.action}</div>
                {entry.tool ? (
                  <div className="mt-1 text-sky-300 break-all leading-snug">→ tool: {entry.tool}</div>
                ) : null}
                {entry.toolResult ? (
                  <div className="mt-0.5 text-emerald-300 leading-snug">← result: {entry.toolResult}</div>
                ) : null}
              </div>
            ))}
            {currentStep ? (
              <div className="rounded-lg bg-sky-500/[0.07] border border-dashed border-sky-400/40 p-2.5 text-[11px] font-mono-tech">
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="text-sky-300">
                    [{stepIndex + 1}] {AGENT_NAME[currentStep.agent]}
                  </span>
                  <span className="text-sky-300">{phase === "paused" ? "PAUSED" : "IN FLIGHT…"}</span>
                </div>
                <div className="text-slate-200 mt-0.5 leading-snug">{currentStep.action}</div>
                {currentStep.tool ? (
                  <div className="mt-1 text-sky-300 break-all leading-snug">→ tool: {currentStep.tool}</div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
