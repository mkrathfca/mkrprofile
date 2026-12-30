"use client";

import { useRef, useState } from "react";
import { StatusBadge } from "./ui";

const DISCLAIMER =
  "SIMULATED TELEMETRY — DEMONSTRATION ONLY — NOT CONNECTED TO LIVE EQUIPMENT";

type Severity = "critical" | "warning" | "info";
type AlarmStatus = "active" | "acknowledged" | "resolved";
type HistoryKind = "raise" | "ack" | "resolve" | "clear" | "generate";

interface AlarmRecord {
  id: string;
  severity: Severity;
  equipment: string;
  code: string;
  description: string;
  timestamp: string;
  status: AlarmStatus;
  ackBy?: string;
  resolvedAt?: string;
}

interface HistoryEvent {
  id: string;
  time: string;
  kind: HistoryKind;
  severity: Severity | "normal";
  equipment: string;
  message: string;
}

const EQUIPMENT_LIST = [
  "Pump P-201",
  "Fan F-102",
  "Compressor C-301",
  "Conveyor CV-04",
  "Chiller CH-05",
  "Transformer TR-01",
];

/** Fixed illustrative alarm records (demo date 2026-12-29). */
const INITIAL_ALARMS: AlarmRecord[] = [
  { id: "ALM-104", severity: "critical", equipment: "Compressor C-301", code: "DISCH-TEMP-HI", description: "High discharge temperature — above illustrative critical band (120 °C demo).", timestamp: "2026-12-29 09:42:10", status: "active" },
  { id: "ALM-103", severity: "critical", equipment: "Chiller CH-05", code: "COND-PRESS-HI", description: "Condenser pressure above illustrative critical threshold.", timestamp: "2026-12-29 09:18:45", status: "acknowledged", ackBy: "Operator A (demo)" },
  { id: "ALM-102", severity: "warning", equipment: "Pump P-201", code: "VIB-HI", description: "Bearing vibration entered illustrative warning band.", timestamp: "2026-12-29 08:57:32", status: "active" },
  { id: "ALM-101", severity: "warning", equipment: "Fan F-102", code: "CURR-HI", description: "Motor current trending above illustrative normal band.", timestamp: "2026-12-29 08:40:11", status: "acknowledged", ackBy: "Operator B (demo)" },
  { id: "ALM-100", severity: "warning", equipment: "Conveyor CV-04", code: "BELT-DEV", description: "Belt speed deviation from illustrative setpoint for over 30 s.", timestamp: "2026-12-29 08:22:05", status: "resolved", ackBy: "Operator A (demo)", resolvedAt: "2026-12-29 08:36:12" },
  { id: "ALM-099", severity: "warning", equipment: "Transformer TR-01", code: "OIL-TEMP-HI", description: "Top-oil temperature entered illustrative warning band.", timestamp: "2026-12-29 07:55:40", status: "acknowledged", ackBy: "Operator B (demo)" },
  { id: "ALM-098", severity: "critical", equipment: "Pump P-201", code: "SEAL-LVL-LO", description: "Simulated seal-pot level dropped below illustrative critical band.", timestamp: "2026-12-29 07:31:19", status: "resolved", ackBy: "Operator A (demo)", resolvedAt: "2026-12-29 07:48:03" },
  { id: "ALM-097", severity: "info", equipment: "Compressor C-301", code: "CYCLE-RATE", description: "Load/unload cycle rate above illustrative reference rate.", timestamp: "2026-12-29 07:05:00", status: "resolved", resolvedAt: "2026-12-29 07:12:44" },
];

const INITIAL_HISTORY: HistoryEvent[] = (
  [
    ["EVT-208", "09:42:10", "raise", "critical", "Compressor C-301", "ALM-104 raised — high discharge temperature (demo)"],
    ["EVT-207", "09:21:02", "ack", "info", "Chiller CH-05", "ALM-103 acknowledged by Operator A (demo)"],
    ["EVT-206", "09:18:45", "raise", "critical", "Chiller CH-05", "ALM-103 raised — condenser pressure above illustrative critical threshold"],
    ["EVT-205", "08:57:32", "raise", "warning", "Pump P-201", "ALM-102 raised — bearing vibration entered illustrative warning band"],
    ["EVT-204", "08:44:20", "ack", "info", "Fan F-102", "ALM-101 acknowledged by Operator B (demo)"],
    ["EVT-203", "08:40:11", "raise", "warning", "Fan F-102", "ALM-101 raised — motor current above illustrative normal band"],
    ["EVT-202", "08:36:12", "resolve", "normal", "Conveyor CV-04", "ALM-100 resolved by Operator A (demo) — belt speed back within band"],
    ["EVT-201", "08:22:05", "raise", "warning", "Conveyor CV-04", "ALM-100 raised — belt speed deviation from illustrative setpoint"],
    ["EVT-200", "07:48:03", "resolve", "normal", "Pump P-201", "ALM-098 resolved by Operator A (demo) — seal-pot level recovered"],
    ["EVT-199", "07:31:19", "raise", "critical", "Pump P-201", "ALM-098 raised — seal-pot level below illustrative critical band"],
    ["EVT-198", "07:12:44", "clear", "normal", "Compressor C-301", "ALM-097 closed automatically after simulated condition returned to reference"],
  ] as const
).map(([id, clock, kind, severity, equipment, message]) => ({
  id,
  time: `2026-12-29 ${clock}`,
  kind,
  severity,
  equipment,
  message,
}));

/** Fixed rotation of generated demo alarms so repeated clicks stay deterministic in content. */
const DEMO_TEMPLATES: { severity: Severity; equipment: string; code: string; description: string }[] = [
  { severity: "warning", equipment: "Pump P-201", code: "VIB-SPIKE", description: "Bearing vibration spike above illustrative warning band." },
  { severity: "critical", equipment: "Compressor C-301", code: "PRESS-HI", description: "Discharge pressure above illustrative critical band." },
  { severity: "warning", equipment: "Chiller CH-05", code: "FAN-CURR", description: "Condenser fan current above illustrative warning band." },
  { severity: "critical", equipment: "Conveyor CV-04", code: "ESTOP", description: "Emergency-stop input active (simulated)." },
  { severity: "info", equipment: "Fan F-102", code: "FILTER-DP", description: "Filter differential pressure trending high (simulated)." },
];

const STATUS_PILL: Record<AlarmStatus, { cls: string; dot: string; label: string }> = {
  active: { cls: "bg-rose-500/15 text-rose-300 border border-rose-400/40", dot: "●", label: "ACTIVE" },
  acknowledged: { cls: "bg-amber-500/15 text-amber-300 border border-amber-400/40", dot: "◆", label: "ACKNOWLEDGED" },
  resolved: { cls: "bg-emerald-500/15 text-emerald-300 border border-emerald-400/40", dot: "✓", label: "RESOLVED" },
};

const HISTORY_DOT: Record<Severity | "normal", string> = {
  critical: "bg-rose-400 border-rose-200",
  warning: "bg-amber-400 border-amber-200",
  info: "bg-sky-400 border-sky-200",
  normal: "bg-emerald-400 border-emerald-200",
};

const WORKFLOW_STEPS: { step: string; pill: AlarmStatus | null; note: string }[] = [
  { step: "1 • ACTIVE", pill: "active", note: "Raised by the initial demo dataset or the generate button. Awaiting operator acknowledgement." },
  { step: "2 • ACKNOWLEDGED", pill: "acknowledged", note: "Operator has seen the alarm. It stays open and still counts toward unresolved criticals." },
  { step: "3 • RESOLVED", pill: "resolved", note: "Simulated condition cleared. The alarm remains visible until you clear it." },
  { step: "4 • CLEARED", pill: null, note: "Removed from the current alarm list; the historical timeline keeps the record." },
];

const SELECT_CLS =
  "bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-[11px] font-mono-tech text-slate-200";
const FILTER_LABEL_CLS = "block text-[10px] font-mono-tech text-slate-400 mb-1";
const ACTION_BTN_BASE =
  "px-2 py-1 rounded text-[10px] font-mono-tech border cursor-pointer transition";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatNow(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}:${pad2(d.getSeconds())}`;
}

function AlarmStatusPill({ status }: { status: AlarmStatus }) {
  const cfg = STATUS_PILL[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech font-semibold ${cfg.cls}`}>
      {cfg.dot} {cfg.label}
    </span>
  );
}

export function AlarmManagementDemo() {
  const [alarms, setAlarms] = useState<AlarmRecord[]>(INITIAL_ALARMS);
  const [history, setHistory] = useState<HistoryEvent[]>(INITIAL_HISTORY);
  const [severityFilter, setSeverityFilter] = useState<"ALL" | Severity>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AlarmStatus>("ALL");
  const [equipmentFilter, setEquipmentFilter] = useState("ALL");
  const alarmIdRef = useRef(105);
  const eventIdRef = useRef(209);
  const templateRef = useRef(0);

  const pushHistory = (
    kind: HistoryKind,
    severity: Severity | "normal",
    equipment: string,
    message: string,
  ) => {
    const entry: HistoryEvent = {
      id: `EVT-${eventIdRef.current++}`,
      time: formatNow(),
      kind,
      severity,
      equipment,
      message: `[DEMO] ${message}`,
    };
    setHistory((prev) => [entry, ...prev].slice(0, 40));
  };

  const generateAlarm = () => {
    const tpl = DEMO_TEMPLATES[templateRef.current % DEMO_TEMPLATES.length];
    templateRef.current += 1;
    const id = `ALM-${String(alarmIdRef.current++).padStart(3, "0")}`;
    const newAlarm: AlarmRecord = {
      id,
      severity: tpl.severity,
      equipment: tpl.equipment,
      code: tpl.code,
      description: tpl.description,
      timestamp: formatNow(),
      status: "active",
    };
    setAlarms((prev) => [newAlarm, ...prev].slice(0, 30));
    pushHistory("generate", tpl.severity, tpl.equipment, `${id} generated (demo) — ${tpl.description}`);
  };

  const acknowledgeAlarm = (id: string) => {
    const target = alarms.find((a) => a.id === id);
    if (!target || target.status !== "active") return;
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "acknowledged", ackBy: "You (demo operator)" } : a)),
    );
    pushHistory("ack", "info", target.equipment, `${id} acknowledged by You (demo operator)`);
  };

  const resolveAlarm = (id: string) => {
    const target = alarms.find((a) => a.id === id);
    if (!target || target.status === "resolved") return;
    setAlarms((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "resolved", ackBy: a.ackBy ?? "You (demo operator)", resolvedAt: formatNow() }
          : a,
      ),
    );
    pushHistory("resolve", "normal", target.equipment, `${id} resolved by You (demo operator) — simulated condition cleared`);
  };

  const clearResolved = (id?: string) => {
    const targets = (id ? alarms.filter((a) => a.id === id) : alarms).filter((a) => a.status === "resolved");
    if (targets.length === 0) return;
    setAlarms((prev) =>
      id ? prev.filter((a) => a.id !== id) : prev.filter((a) => a.status !== "resolved"),
    );
    const label = targets.length === 1 ? targets[0].id : `${targets.length} resolved alarms`;
    pushHistory(
      "clear",
      "info",
      targets.length === 1 ? targets[0].equipment : "Multiple assets",
      `${label} cleared from the current alarm list (history retained)`,
    );
  };

  const resetFilters = () => {
    setSeverityFilter("ALL");
    setStatusFilter("ALL");
    setEquipmentFilter("ALL");
  };

  const activeCount = alarms.filter((a) => a.status === "active").length;
  const ackCount = alarms.filter((a) => a.status === "acknowledged").length;
  const resolvedCount = alarms.filter((a) => a.status === "resolved").length;
  const unresolvedCritical = alarms.filter((a) => a.severity === "critical" && a.status !== "resolved").length;

  const filteredAlarms = alarms.filter(
    (a) =>
      (severityFilter === "ALL" || a.severity === severityFilter) &&
      (statusFilter === "ALL" || a.status === statusFilter) &&
      (equipmentFilter === "ALL" || a.equipment === equipmentFilter),
  );

  const summaryCards = [
    { label: "Active (Unacknowledged)", dot: "●", dotCls: "text-rose-300", value: activeCount, valueCls: "text-white", hint: "awaiting acknowledgement" },
    { label: "Acknowledged", dot: "◆", dotCls: "text-amber-300", value: ackCount, valueCls: "text-white", hint: "seen, still unresolved" },
    { label: "Resolved", dot: "✓", dotCls: "text-emerald-300", value: resolvedCount, valueCls: "text-white", hint: "ready to clear from list" },
    { label: "Unresolved Critical", dot: "■", dotCls: "text-rose-300", value: unresolvedCritical, valueCls: unresolvedCritical > 0 ? "text-rose-300" : "text-emerald-300", hint: `across ${alarms.length} demo alarms in list` },
  ];

  return (
    <>
      <div
        role="note"
        className="iiot-panel px-3 py-2 mb-3 flex items-start sm:items-center gap-2 text-[10px] sm:text-[11px] font-mono-tech tracking-wide text-amber-200/90"
      >
        <span className="text-amber-400 shrink-0">◆</span>
        <span>{DISCLAIMER}</span>
      </div>

      {/* Event count summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="iiot-kpi p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">{card.label}</span>
              <span className={`text-[10px] font-mono-tech ${card.dotCls}`}>{card.dot}</span>
            </div>
            <div className={`text-xl sm:text-2xl font-mono-tech font-semibold mt-1 ${card.valueCls}`}>{card.value}</div>
            <div className="text-[10px] font-mono-tech text-slate-500 mt-0.5">{card.hint}</div>
          </div>
        ))}
      </div>

      {/* Current alarms */}
      <div className="iiot-panel p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Current Alarms</h3>
            <span className="text-[10px] font-mono-tech text-slate-400">
              Showing {filteredAlarms.length} of {alarms.length}
            </span>
            <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded status-info">
              DEMO DATA • IN-MEMORY
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={generateAlarm}
              aria-label="Generate a new simulated demo alarm"
              className="px-2.5 py-1.5 rounded-md text-[11px] font-mono-tech font-medium bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/40 cursor-pointer transition"
            >
              + Generate demo alarm
            </button>
            <button
              type="button"
              onClick={() => clearResolved()}
              disabled={resolvedCount === 0}
              aria-label="Clear all resolved demo alarms from the current list"
              className="px-2.5 py-1.5 rounded-md text-[11px] font-mono-tech font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Clear resolved ({resolvedCount})
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-end gap-2.5 mb-3">
          <div>
            <label htmlFor="alarm-severity-filter" className={FILTER_LABEL_CLS}>SEVERITY</label>
            <select
              id="alarm-severity-filter"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as "ALL" | Severity)}
              className={SELECT_CLS}
            >
              <option value="ALL">All severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>
          <div>
            <label htmlFor="alarm-status-filter" className={FILTER_LABEL_CLS}>STATUS</label>
            <select
              id="alarm-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | AlarmStatus)}
              className={SELECT_CLS}
            >
              <option value="ALL">All statuses</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label htmlFor="alarm-equipment-filter" className={FILTER_LABEL_CLS}>EQUIPMENT</label>
            <select
              id="alarm-equipment-filter"
              value={equipmentFilter}
              onChange={(e) => setEquipmentFilter(e.target.value)}
              className={SELECT_CLS}
            >
              <option value="ALL">All equipment</option>
              {EQUIPMENT_LIST.map((eq) => (
                <option key={eq} value={eq}>{eq}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            aria-label="Reset all alarm filters"
            className="px-2.5 py-1.5 rounded-md text-[10px] font-mono-tech text-slate-300 bg-slate-800/70 border border-slate-700 hover:text-white cursor-pointer transition"
          >
            Reset filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px] min-w-[860px]">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-2">Severity</th>
                <th className="py-2 px-2">Alarm / Equipment</th>
                <th className="py-2 px-2">Description</th>
                <th className="py-2 px-2 font-mono-tech">Timestamp</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 pl-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredAlarms.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500 text-[11px]">
                    No demo alarms match the current filters.
                  </td>
                </tr>
              ) : (
                filteredAlarms.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.02] align-top">
                    <td className="py-2.5 pr-2 whitespace-nowrap">
                      <StatusBadge status={a.severity} />
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <div className="font-mono-tech text-slate-200">{a.id}</div>
                      <div className="text-[10px] text-slate-400">{a.equipment}</div>
                      <div className="text-[9px] font-mono-tech text-slate-500">{a.code}</div>
                    </td>
                    <td className="py-2.5 px-2 text-slate-300 min-w-[210px] leading-snug">{a.description}</td>
                    <td className="py-2.5 px-2 font-mono-tech whitespace-nowrap">
                      <div className="text-slate-300">{a.timestamp.slice(11)}</div>
                      <div className="text-[9px] text-slate-500">{a.timestamp.slice(0, 10)}</div>
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <AlarmStatusPill status={a.status} />
                      <div className="text-[10px] text-slate-500 mt-1">
                        {a.status === "resolved" && a.resolvedAt
                          ? `Resolved ${a.resolvedAt.slice(11)}`
                          : a.ackBy
                            ? `Ack: ${a.ackBy}`
                            : "Awaiting acknowledgement"}
                      </div>
                    </td>
                    <td className="py-2.5 pl-2 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {a.status === "active" ? (
                          <button
                            type="button"
                            onClick={() => acknowledgeAlarm(a.id)}
                            aria-label={`Acknowledge alarm ${a.id} for ${a.equipment}`}
                            className={`${ACTION_BTN_BASE} bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-400/35`}
                          >
                            Acknowledge
                          </button>
                        ) : null}
                        {a.status !== "resolved" ? (
                          <button
                            type="button"
                            onClick={() => resolveAlarm(a.id)}
                            aria-label={`Resolve alarm ${a.id} for ${a.equipment}`}
                            className={`${ACTION_BTN_BASE} bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-400/35`}
                          >
                            Resolve
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => clearResolved(a.id)}
                            aria-label={`Clear resolved demo alarm ${a.id} for ${a.equipment}`}
                            className={`${ACTION_BTN_BASE} bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700`}
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* History timeline + workflow notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Historical Event Timeline
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">
              {history.length} events logged (max 40)
            </span>
          </div>
          <div className="max-h-[330px] overflow-y-auto pr-1 custom-scroll">
            <ol className="relative border-l border-slate-800 ml-1.5 space-y-2.5">
              {history.map((ev) => (
                <li key={ev.id} className="ml-4 relative">
                  <span
                    className={`absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full border ${HISTORY_DOT[ev.severity]}`}
                  ></span>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] font-mono-tech text-slate-500">{ev.id}</span>
                    <StatusBadge status={ev.severity} />
                    <span className="text-[10px] font-mono-tech text-slate-400">{ev.equipment}</span>
                    <span className="text-[9px] font-mono-tech text-slate-500 ml-auto">{ev.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-200 mt-0.5 leading-snug">{ev.message}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Alarm Workflow &amp; Demo Notes
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Simulated</span>
          </div>
          <ol className="space-y-2 text-[11px]">
            {WORKFLOW_STEPS.map((item) => (
              <li key={item.step} className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] text-slate-200">{item.step}</span>
                  {item.pill ? (
                    <AlarmStatusPill status={item.pill} />
                  ) : (
                    <span className="text-[10px] font-mono-tech text-slate-400">Removed from list</span>
                  )}
                </div>
                <p className="text-slate-400 mt-1 leading-snug">{item.note}</p>
              </li>
            ))}
          </ol>
          <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
            All alarms, equipment names, timestamps and events are simulated demo data held in React state.
            Reloading restores the initial dataset. Generated alarms cycle through fixed demo templates
            and use your local clock for their timestamps.
          </p>
        </div>
      </div>
    </>
  );
}
