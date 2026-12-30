"use client";

import { useState } from "react";
import { StatusBadge } from "./ui";

type AppId = "rfp" | "meeting" | "kpi";
interface SampleInput { label: string; text: string }
interface RfpResult {
  kind: "rfp";
  summary: string;
  entities: { label: string; values: string[] }[];
  requirements: { text: string; mandatory: boolean }[];
  nextStep: string;
}
interface MeetingResult {
  kind: "meeting";
  summary: string;
  participants: string[];
  decisions: string[];
  actions: { text: string; owner: string; due: string; priority: "High" | "Normal" }[];
  nextStep: string;
}
interface KpiRow {
  name: string;
  current: string;
  target: string;
  delta: string;
  deltaText: string;
  favorable: boolean;
  lowerIsBetter: boolean;
  statusLabel: string;
  margin: number;
}
interface KpiResult { kind: "kpi"; narrative: string; kpis: KpiRow[]; highlights: string[]; nextStep: string }
type AnalysisResult = RfpResult | MeetingResult | KpiResult;

const APP_META: { id: AppId; title: string; desc: string }[] = [
  { id: "rfp", title: "Proposal / RFP Summariser", desc: "Extract deadlines, budget, themes and requirements" },
  { id: "meeting", title: "Meeting Notes → Action Items", desc: "Pull decisions, owners, due dates and priorities" },
  { id: "kpi", title: "Business KPI Narrative", desc: "Turn metric lines into a variance narrative" },
];

/* Preloaded fictional sample inputs. */
const SAMPLES: Record<AppId, SampleInput[]> = {
  rfp: [
    {
      label: "Energy analytics RFP",
      text: "RFP: Plant Energy Analytics Platform\nIssued by: Operations Technology Team\nSubmission deadline: 18 March 2027\n\nThe Operations Technology Team invites proposals for a plant energy analytics platform covering three pilot sites. The solution must integrate with existing Modbus and MQTT data sources and display feeder-level kWh, kVA and power factor trends on operator dashboards.\n\nVendors shall provide implementation services within 12 weeks and include on-site training for up to 25 engineers. The platform must comply with ISO 27001 security controls and support single sign-on. Budget guidance is $180,000 for the first year, with an option to extend support for 24 months.\n\nProposals should include a delivery schedule, a data migration plan and two customer references from manufacturing environments. All pricing must be submitted in USD and remain valid for 90 days.",
    },
    {
      label: "Safety training proposal",
      text: "Request for Proposal: Warehouse Safety Training Programme\nIssued by: Regional Distribution Centre\nClosing date: 30 April 2027\n\nThe Regional Distribution Centre requires a blended safety training programme for 320 warehouse staff. The programme must cover forklift pedestrian awareness, manual handling and emergency evacuation, and shall be delivered in English and Spanish.\n\nThe supplier will provide e-learning modules, two on-site workshops per site and quarterly refresher content. All materials must meet accessibility standards and be SCORM compatible with the existing learning platform. Budget is €65,000 per year for a two-year initial term.\n\nBidders should submit a project plan, trainer CVs and a sample module by 15 April 2027.",
    },
  ],
  meeting: [
    {
      label: "Weekly delivery sync",
      text: "Weekly Delivery Sync — 14 Nov 2026\nAttendees: Priya Nair, Daniel Okafor, Mei Lin Tan, Lucas Meyer\n\nPriya will share the revised rollout plan by Friday.\nLucas noted that the vendor API contract is still pending legal review.\nDecision: Move the pilot go-live to 2 December 2026 to allow load testing.\nAction: Daniel to confirm test environment capacity by 21 Nov (Owner: Daniel Okafor).\nMei Lin will prepare the training schedule for site supervisors next week.\nUrgent: Security team must review the access matrix before pilot launch.",
    },
    {
      label: "Launch readiness standup",
      text: "Launch Readiness Standup — 3 Feb 2027\nAttendees: Aisha Khan, Tom Becker, Sofia Rossi\n\nAisha will finalize the pricing FAQ and publish it to the shared drive by 6 Feb.\nDecision: Launch email goes out on 10 Feb 2027; no further copy changes after 8 Feb.\nTom will validate tracking links with the analytics team before launch.\nSofia to escalate the accessibility audit findings to the design lead urgently.\nAgreed: the support handover checklist is approved as written.",
    },
  ],
  kpi: [
    {
      label: "Quarterly business review",
      text: "Revenue ($M): 4.82 vs 4.50 target\nGross margin (%): 38.2 vs 37.0 target\nNet revenue retention (%): 104 vs 106 target\nCustomer churn (%): 2.9 vs 2.5 target (lower is better)\nNPS: 41 vs 38 target",
    },
    {
      label: "Service operations review",
      text: "First response time (hrs): 2.4 vs 3.0 target (lower is better)\nSLA compliance (%): 94.5 vs 96.0 target\nBacklog tickets: 318 vs 280 target (lower is better)\nCSAT (%): 88 vs 85 target\nCost per ticket ($): 11.8 vs 12.5 target (lower is better)",
    },
  ],
};

/* ----------------------------- shared text helpers ------------------------ */

function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, "").trim())
    .filter((l) => l.length > 0);
}

function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  values.forEach((v) => {
    const key = v.trim().toLowerCase();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(v.trim());
    }
  });
  return out;
}

function cap(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/* ----------------------------- RFP analyser ------------------------------- */

const DATE_RE = /\b(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s*\d{4})?|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?(?:\s+\d{4})?|\d{4}-\d{2}-\d{2})\b/gi;
const RELATIVE_DUE_RE = /\b(?:within|no later than|in)\s+\d+\s+(?:business\s+)?(?:days?|weeks?|months?)\b/gi;
const MONEY_RE = /(?:[$€£]\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|m|bn|million|billion))?|\b(?:USD|EUR|GBP|INR)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|m|million))?)/gi;
const QUANTITY_RE = /\b\d+(?:\.\d+)?\s?(?:%|percent|days?|weeks?|months?|years?|hours?|engineers?|staff|users?|seats?|licen[cs]es?|sites?)\b/gi;
const RFP_TOPICS = [
  "security", "compliance", "privacy", "GDPR", "ISO 27001", "SOC 2", "accessibility", "training",
  "implementation", "integration", "migration", "support", "SLA", "uptime", "analytics", "cloud",
  "API", "mobile", "energy", "safety", "SCORM",
];
const REQ_CUE = /\b(must|shall|required|require|should|provide|include|comply|deliver|submit)\b/i;
const MANDATORY_CUE = /\b(must|shall|required|mandatory|comply|will provide)\b/i;

function collectMatches(text: string, regex: RegExp): string[] {
  regex.lastIndex = 0;
  return uniqueStrings(Array.from(text.matchAll(regex), (m) => m[0].replace(/\s+/g, " ")));
}

function analyzeRfp(raw: string): RfpResult {
  const text = raw.replace(/\r/g, "");
  const lines = splitLines(text);
  const sentences = text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 0);
  const docType = /\brfp\b|request for proposal/i.test(text) ? "RFP" : /\btender\b/i.test(text) ? "Tender" : /\bproposal\b/i.test(text) ? "Proposal" : "Business request";
  const heading = lines[0];
  const title = heading && heading.length <= 80 && !/[.!?]$/.test(heading) ? heading : `${docType} (untitled sample)`;

  const deadlines = uniqueStrings([...collectMatches(text, DATE_RE), ...collectMatches(text, RELATIVE_DUE_RE)]).slice(0, 4);
  const budget = collectMatches(text, MONEY_RE).slice(0, 4);
  const quantities = uniqueStrings([...collectMatches(text, QUANTITY_RE), ...budget]).slice(0, 6);
  const topics = RFP_TOPICS.filter((t) => new RegExp(`(^|[^a-z0-9])${t}([^a-z0-9]|$)`, "i").test(text)).slice(0, 6);
  const requirements = sentences
    .filter((s) => REQ_CUE.test(s) && s.length > 20)
    .slice(0, 4)
    .map((s) => ({ text: cap(s, 210), mandatory: MANDATORY_CUE.test(s) }));
  const mandatoryCount = requirements.filter((r) => r.mandatory).length;

  const summary = `${docType} "${title}" — ${sentences.length} sentence(s) and ${lines.length} line(s) analysed. Themes: ${
    topics.length > 0 ? topics.slice(0, 4).join(", ") : "no known theme keywords found"
  }. Extracted ${requirements.length} requirement(s) (${mandatoryCount} mandatory) and ${deadlines.length} date / lead-time reference(s).`;
  const nextStep =
    deadlines.length > 0
      ? `Confirm the bid/no-bid decision and assign a proposal owner ahead of "${deadlines[0]}", then map each of the ${requirements.length} extracted requirement(s) to a named responder.`
      : `No explicit deadline found — add a date (e.g. "by 15 March 2027"), then assign a proposal owner and map each requirement to a named responder.`;

  return {
    kind: "rfp",
    summary,
    entities: [
      { label: "Deadlines & lead times", values: deadlines },
      { label: "Budget / commercial", values: budget.length > 0 ? budget : ["None detected"] },
      { label: "Quantities & values", values: quantities },
      { label: "Themes & standards", values: topics.length > 0 ? topics : ["None detected"] },
    ],
    requirements,
    nextStep,
  };
}

/* ----------------------------- Meeting analyser --------------------------- */

const ACTION_CUE = /^(action|to-?do|follow[- ]?up|urgent)\b|\b(will|to|must)\b.*\b(share|prepare|confirm|finali[sz]e|validate|escalate|publish|send|review|update|draft|schedule|circulate|follow up|complete|deliver|organi[sz]e|book|test|fix)\b/i;
const DUE_RE = /\b(?:by|before|due(?:\s+by)?)\s+((?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|tomorrow|today|next week|end of (?:the )?(?:week|month|quarter)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:,?\s*\d{4})?|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?(?:\s+\d{4})?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{4}-\d{2}-\d{2}))/i;
const HIGH_PRIORITY = /\b(urgent|asap|critical|blocker|immediately|high priority|must|escalate)\b|before (?:pilot )?launch/i;

function detectOwner(line: string): string {
  const explicit = line.match(/\bowner\s*[:\-]\s*([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)/i);
  if (explicit?.[1]) return explicit[1];
  const lead = line.match(/^([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)\s+(?:will|to|is to|agreed to|owns|to own)\b/);
  return lead?.[1] ?? "";
}

function analyzeMeeting(raw: string): MeetingResult {
  const lines = splitLines(raw);
  const heading = lines[0] && !/^(attendees?|present|participants)\s*:/i.test(lines[0]) && lines[0].length <= 80 ? lines[0] : "Meeting notes";
  const attendeeLine = lines.find((l) => /^(attendees?|present|participants)\s*:/i.test(l));
  const participants = attendeeLine
    ? uniqueStrings(attendeeLine.replace(/^(attendees?|present|participants)\s*:/i, "").split(/,|;|\band\b/)).slice(0, 8)
    : [];

  const decisions = uniqueStrings(
    lines
      .filter((l) => /^decision\s*[:\-]/i.test(l) || /\b(decided|agreed|approved|signed off)\b/i.test(l))
      .map((l) => l.replace(/^(decision|agreed)\s*[:\-]\s*/i, "").replace(/\.$/, "")),
  ).slice(0, 3).map((d) => cap(d, 180));

  const actions: MeetingResult["actions"] = [];
  const speakers: string[] = [];
  lines.forEach((line, index) => {
    if (index === 0 || line === attendeeLine || /^decision\s*[:\-]/i.test(line)) return;
    const noted = line.match(/^([A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)?)\s+(?:noted|said|raised|asked|reported|confirmed)\b/);
    if (noted?.[1]) speakers.push(noted[1]);
    if (actions.length >= 5 || /^(agreed|decision)\s*[:\-]/i.test(line) || !ACTION_CUE.test(line)) return;
    const owner = detectOwner(line);
    const dueMatch = line.match(DUE_RE);
    const due = dueMatch?.[1] ? dueMatch[1].replace(/\.$/, "") : "Not specified";
    const priority: "High" | "Normal" = HIGH_PRIORITY.test(line) ? "High" : "Normal";
    const cleaned = line
      .replace(/^(action|to-?do|follow[- ]?up|urgent)\s*[:\-]\s*/i, "")
      .replace(/\s*\(?\s*owner\s*[:\-]\s*[^)]+\)?\.?\s*$/i, "")
      .trim();
    if (cleaned.length > 0) actions.push({ text: cap(cleaned, 170), owner: owner || "Unassigned", due, priority });
  });

  // Collapse "Priya Nair" (attendee list) and "Priya" (action owner) into one participant.
  const seenFirstNames = new Set<string>();
  const allParticipants = uniqueStrings([...participants, ...actions.map((a) => a.owner).filter((o) => o !== "Unassigned"), ...speakers])
    .filter((name) => {
      const first = (name.split(/\s+/)[0] ?? name).toLowerCase();
      if (seenFirstNames.has(first)) return false;
      seenFirstNames.add(first);
      return true;
    })
    .slice(0, 8);
  const highCount = actions.filter((a) => a.priority === "High").length;

  const summary = `${heading} — ${lines.length} line(s) analysed. ${decisions.length} decision(s) and ${actions.length} action item(s) identified${
    allParticipants.length > 0 ? ` across ${allParticipants.length} participant(s)` : ""
  }${highCount > 0 ? `, including ${highCount} high-priority item(s)` : ""}.`;
  const nextStep =
    actions.length > 0
      ? `Share this summary with ${allParticipants.slice(0, 3).join(", ") || "the team"} and log ${actions.length} action item(s) in the tracker${
          highCount > 0 ? `, starting with the ${highCount} high-priority item(s)` : ""
        }.`
      : `No explicit action items detected — add lines such as "Priya will share the draft by Friday" or "Action: confirm budget (Owner: Sam, due 12 Jan)".`;

  return { kind: "meeting", summary, participants: allParticipants, decisions, actions, nextStep };
}

/* ----------------------------- KPI analyser ------------------------------- */

const LOWER_IS_BETTER_NAME = /\b(churn|attrition|downtime|cost|defect|error|complaint|turnover|burn|backlog|response time|handle time|wait time|incident)\b/i;

function analyzeKpi(raw: string): KpiResult {
  const lines = splitLines(raw);
  const parsed: { name: string; current: number; currentRaw: string; target: number; targetRaw: string; lower: boolean; percent: boolean; decimals: number }[] = [];
  let unparsed = 0;

  lines.forEach((line) => {
    const colon = line.indexOf(":");
    const name = colon >= 0 ? line.slice(0, colon).trim() : "";
    const rest = colon >= 0 ? line.slice(colon + 1) : "";
    const [currentRaw, targetRaw] = rest.match(/-?\d+(?:\.\d+)?/g) ?? [];
    if (colon < 0 || !name || currentRaw === undefined || targetRaw === undefined) {
      unparsed += 1;
      return;
    }
    parsed.push({
      name,
      currentRaw,
      targetRaw,
      current: Number(currentRaw),
      target: Number(targetRaw),
      lower: /lower is better|lower is worse/i.test(rest) || LOWER_IS_BETTER_NAME.test(name),
      percent: /%|percent/i.test(name) || /%/.test(rest),
      decimals: (currentRaw.split(".")[1] ?? "").length,
    });
  });

  const kpis: KpiRow[] = parsed.map((p) => {
    const delta = p.current - p.target;
    const favorable = p.lower ? delta <= 0 : delta >= 0;
    const onTarget = Math.abs(delta) < 1e-9;
    return {
      name: p.name,
      current: p.currentRaw,
      target: p.targetRaw,
      delta: delta.toFixed(p.decimals),
      deltaText: `${delta > 0 ? "+" : ""}${delta.toFixed(p.decimals)}${p.percent ? " pts" : ""}`,
      favorable,
      lowerIsBetter: p.lower,
      statusLabel: favorable ? (onTarget ? "ON TARGET" : "ON TRACK") : "OFF TRACK",
      margin: p.lower ? -delta : delta,
    };
  });

  const behind = kpis.filter((k) => !k.favorable);
  const highlights: string[] = [];
  if (kpis.length === 0) {
    return {
      kind: "kpi",
      kpis,
      highlights,
      narrative: `No KPI lines could be parsed from ${lines.length} line(s). Use the format "Metric: current vs target", for example "Gross margin (%): 38.2 vs 37.0 target".`,
      nextStep: `Add one KPI per line using the format "Metric: current vs target" and run the analysis again.`,
    };
  }

  const sorted = [...kpis].sort((a, b) => a.margin - b.margin);
  const worst = sorted[0];
  const closest = [...kpis].sort((a, b) => Math.abs(a.margin) - Math.abs(b.margin))[0];
  const narrative = `${kpis.length} KPI(s) parsed from ${lines.length} line(s): ${kpis.length - behind.length} on or ahead of target, ${behind.length} behind.${
    behind.length > 0
      ? ` Largest gap: ${worst.name} at ${worst.current} against a ${worst.target} target.`
      : ` All KPIs meet or beat target — closest to the line is ${closest.name}.`
  }${unparsed > 0 ? ` ${unparsed} line(s) skipped (expected "Metric: current vs target").` : ""}`;

  sorted.slice(0, 4).forEach((k) => {
    const suffix = k.name.includes("%") ? " pts" : "";
    const gap = Math.abs(Number(k.delta)).toFixed(k.delta.split(".")[1]?.length ?? 0);
    if (!k.favorable) {
      highlights.push(`${k.name}: ${k.current} is ${gap}${suffix} ${k.lowerIsBetter ? "above" : "below"} the ${k.target} target — off track; agree a corrective action with the metric owner.`);
    } else if (Number(k.delta) === 0) {
      highlights.push(`${k.name}: ${k.current} is exactly on the ${k.target} target.`);
    } else if (k.lowerIsBetter) {
      highlights.push(`${k.name}: ${k.current} is ${gap}${suffix} below the ${k.target} target — on track (lower is better).`);
    } else {
      highlights.push(`${k.name}: ${k.current} beats the ${k.target} target by ${k.deltaText.replace("+", "")}.`);
    }
  });

  const nextStep =
    behind.length > 0
      ? `Hold a 30-minute review on ${worst.name} with the metric owner and agree one corrective action before the next reporting cycle.`
      : `Maintain the current operating cadence and stress-test ${closest.name}, the KPI closest to target, before the next business review.`;
  return { kind: "kpi", narrative, kpis, highlights, nextStep };
}

function analyze(appId: AppId, text: string): AnalysisResult {
  if (appId === "rfp") return analyzeRfp(text);
  if (appId === "meeting") return analyzeMeeting(text);
  return analyzeKpi(text);
}

/* ----------------------------- Result rendering --------------------------- */

function NextStep({ text }: { text: string }) {
  return (
    <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-3">
      <div className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300 mb-0.5">Suggested Next Step (Template)</div>
      <p className="text-xs text-slate-100 leading-relaxed">{text}</p>
    </div>
  );
}

function SummaryBox({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-slate-900/90 border border-sky-400/25 p-3.5">
      <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300 mb-1">{label}</div>
      {children}
    </div>
  );
}

function EntityList({ label, values }: { label: string; values: string[] }) {
  return (
    <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5">
      <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-1">
        {values.length > 0 ? (
          values.map((v) => (
            <span key={v} className="px-1.5 py-0.5 rounded bg-sky-500/10 border border-sky-400/25 text-[10px] font-mono-tech text-sky-200">{v}</span>
          ))
        ) : (
          <span className="text-[11px] font-mono-tech text-slate-500">None detected in text</span>
        )}
      </div>
    </div>
  );
}

function ResultView({ result }: { result: AnalysisResult }) {
  if (result.kind === "rfp") {
    return (
      <div className="space-y-3">
        <SummaryBox label="Summary">
          <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">{result.summary}</p>
        </SummaryBox>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {result.entities.map((e) => <EntityList key={e.label} label={e.label} values={e.values} />)}
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Requirement Checklist ({result.requirements.length})</div>
          {result.requirements.length > 0 ? (
            <ul className="space-y-1.5">
              {result.requirements.map((r, i) => (
                <li key={`${i}-${r.text.slice(0, 24)}`} className="flex items-start gap-2 rounded-lg bg-slate-900/70 border border-slate-800 p-2.5 text-[11px]">
                  <span className="font-mono-tech text-slate-500 mt-0.5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-200 leading-relaxed">{r.text}</p>
                    <span className={`inline-block mt-1 text-[9px] font-mono-tech uppercase ${r.mandatory ? "text-rose-300" : "text-sky-300"}`}>
                      {r.mandatory ? "Mandatory language" : "Requested / should"}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs font-mono-tech text-slate-500">No requirement sentences matched the cue-word rules.</p>
          )}
        </div>
        <NextStep text={result.nextStep} />
      </div>
    );
  }

  if (result.kind === "meeting") {
    return (
      <div className="space-y-3">
        <SummaryBox label="Summary">
          <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">{result.summary}</p>
          {result.participants.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1 mt-2">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 mr-1">Participants:</span>
              {result.participants.map((p) => (
                <span key={p} className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono-tech text-slate-200">{p}</span>
              ))}
            </div>
          ) : null}
        </SummaryBox>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Decisions ({result.decisions.length})</div>
          {result.decisions.length > 0 ? (
            <ul className="space-y-1.5">
              {result.decisions.map((d, i) => (
                <li key={`${i}-${d.slice(0, 24)}`} className="rounded-lg bg-emerald-500/[0.07] border border-emerald-400/25 p-2.5 text-[11px] text-emerald-100 leading-relaxed">◆ {d}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs font-mono-tech text-slate-500">No decisions detected — look for lines starting with &ldquo;Decision:&rdquo;.</p>
          )}
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Action Items ({result.actions.length})</div>
          {result.actions.length > 0 ? (
            <div className="space-y-1.5">
              {result.actions.map((a, i) => (
                <div key={`${i}-${a.text.slice(0, 24)}`} className="rounded-lg bg-slate-900/75 border border-slate-800 p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] text-slate-200 leading-relaxed">{a.text}</p>
                    <StatusBadge status={a.priority === "High" ? "warning" : "info"} label={a.priority.toUpperCase()} />
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-[10px] font-mono-tech text-slate-400">
                    <span>Owner: <span className="text-sky-300">{a.owner}</span></span>
                    <span>Due: <span className="text-amber-300">{a.due}</span></span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono-tech text-slate-500">No action items detected — add lines like &ldquo;Priya will share the draft by Friday&rdquo;.</p>
          )}
        </div>
        <NextStep text={result.nextStep} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <SummaryBox label="KPI Narrative">
        <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">{result.narrative}</p>
      </SummaryBox>
      {result.kpis.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-2.5 py-2 font-medium">KPI</th>
                <th className="px-2.5 py-2 font-medium">Actual</th>
                <th className="px-2.5 py-2 font-medium">Target</th>
                <th className="px-2.5 py-2 font-medium">Variance</th>
                <th className="px-2.5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/50">
              {result.kpis.map((k) => (
                <tr key={k.name}>
                  <td className="px-2.5 py-2 text-slate-200">{k.name}</td>
                  <td className="px-2.5 py-2 font-mono-tech text-white">{k.current}</td>
                  <td className="px-2.5 py-2 font-mono-tech text-slate-400">{k.target}</td>
                  <td className={`px-2.5 py-2 font-mono-tech ${k.favorable ? "text-emerald-300" : "text-rose-300"}`}>{k.deltaText}</td>
                  <td className="px-2.5 py-2">
                    <StatusBadge status={k.favorable ? "normal" : "warning"} label={k.statusLabel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {result.highlights.length > 0 ? (
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Variance Highlights</div>
          <ul className="space-y-1.5">
            {result.highlights.map((h, i) => (
              <li key={i} className="rounded-lg bg-slate-900/70 border border-slate-800 p-2.5 text-[11px] text-slate-200 leading-relaxed">{h}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <NextStep text={result.nextStep} />
    </div>
  );
}

/* ----------------------------- Main component ----------------------------- */

export function AiBusinessAppsDemo() {
  const [appId, setAppId] = useState<AppId>("rfp");
  const [sampleIdx, setSampleIdx] = useState(0);
  const [text, setText] = useState(SAMPLES.rfp[0].text);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const meta = APP_META.find((a) => a.id === appId) ?? APP_META[0];
  const samples = SAMPLES[appId];

  const selectApp = (id: AppId) => {
    setAppId(id);
    setSampleIdx(0);
    setText(SAMPLES[id][0].text);
    setResult(null);
  };
  const selectSample = (index: number) => {
    setSampleIdx(index);
    setText(samples[index].text);
    setResult(null);
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">Simulated AI-Assisted Business Applications</span>
          <p className="text-xs text-slate-300 mt-0.5">
            Simulated template-based demonstration — no live AI model or API call. Output is produced by
            transparent rule-based extraction (regex, keyword and line patterns) over the text on the left.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 text-emerald-200 border border-emerald-400/35">Rule-based templates only</span>
      </div>

      {/* App switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
        {APP_META.map((a, idx) => (
          <button
            key={a.id}
            type="button"
            data-ai-app={a.id}
            aria-pressed={appId === a.id}
            onClick={() => selectApp(a.id)}
            className={`p-3 rounded-xl text-left cursor-pointer transition border ${
              appId === a.id ? "bg-sky-500/20 border-sky-400/50 text-white" : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <div className={`text-[10px] font-mono-tech uppercase ${appId === a.id ? "text-sky-300" : "text-slate-500"}`}>Mini-App 0{idx + 1}</div>
            <div className="text-xs font-semibold mt-0.5">{a.title}</div>
            <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{a.desc}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Input side */}
        <div className="iiot-panel p-4 lg:col-span-5 space-y-3">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Preloaded Sample Inputs (Fictional)</div>
            <div className="flex flex-wrap gap-1.5">
              {samples.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  data-ai-sample={i}
                  aria-pressed={sampleIdx === i}
                  onClick={() => selectSample(i)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer transition border ${
                    sampleIdx === i ? "bg-sky-500/20 border-sky-400/50 text-white" : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  Sample {i + 1}: {s.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="ai-app-input" className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
              {meta.title} — editable input text
            </label>
            <textarea
              id="ai-app-input"
              rows={13}
              value={text}
              onChange={(e) => setText(e.target.value)}
              spellCheck={false}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono-tech text-slate-100 leading-relaxed resize-y custom-scroll"
            />
            <div className="flex justify-between gap-2 text-[10px] font-mono-tech text-slate-500 mt-1">
              <span>{text.split(/\r?\n/).length} line(s) · {text.length} chars</span>
              <span>Edits are re-analysed by the same rules</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="ai-app-run-btn"
              onClick={() => setResult(analyze(appId, text))}
              disabled={text.trim().length === 0}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Run Simulated Analysis
            </button>
            <button
              type="button"
              onClick={() => {
                setText(samples[sampleIdx].text);
                setResult(null);
              }}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer"
            >
              Restore Sample Text
            </button>
          </div>
        </div>

        {/* Output side */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">Structured Output (Simulated)</div>
              <div className="text-xs font-semibold text-white mt-0.5">{meta.title}</div>
            </div>
            <span className="text-[10px] font-mono-tech text-slate-500">{result ? "Template extraction complete" : "Awaiting run"}</span>
          </div>
          {result ? (
            <ResultView result={result} />
          ) : (
            <div className="rounded-xl bg-slate-950/60 border border-dashed border-slate-700 p-8 text-center">
              <p className="text-xs text-slate-300 font-medium">Choose a sample or edit the text, then press &ldquo;Run Simulated Analysis&rdquo;.</p>
              <p className="text-[11px] text-slate-500 mt-1.5 font-mono-tech max-w-md mx-auto">
                {appId === "rfp" && "Rules look for dates, currency amounts, quantities, known theme keywords and requirement cue words (must, shall, should, provide…)."}
                {appId === "meeting" && "Rules look for an Attendees line, Decision/Agreed lines, and action lines containing a named owner plus will / to / must + action verb or an Owner: tag."}
                {appId === "kpi" && "Rules parse each line as \"Metric: current vs target\" and flag lower-is-better metrics such as churn, cost, backlog or response time."}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
