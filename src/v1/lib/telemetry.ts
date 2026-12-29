export type ChannelStatus = "normal" | "warning" | "critical" | "offline" | "info";
export type EventSeverity = "normal" | "warning" | "critical" | "info" | "offline";

export interface ChannelConfig {
  label: string;
  unit: string;
  min: number;
  max: number;
  normalMin: number;
  normalMax: number;
  warnLow?: number;
  warnHigh?: number;
  critLow?: number;
  critHigh?: number;
  initial: number;
  decimals?: number;
  volatility?: number;
}

export interface HistoryPoint {
  ts: number;
  value: number;
}

export interface ChannelState extends ChannelConfig {
  value: number;
  status: ChannelStatus;
  online: boolean;
  history: HistoryPoint[];
}

export type ChannelsMap = Record<string, ChannelState>;

export interface SimEvent {
  id: string;
  time: string;
  severity: EventSeverity;
  message: string;
}

export type CustomStepUpdater = (
  key: string,
  ch: ChannelState,
  engine: TelemetrySimulationEngine,
) => void;

export interface TelemetrySimulationOptions {
  channels: Record<string, ChannelConfig>;
  maxHistory?: number;
  tickMs?: number;
  onTick?: (engine: TelemetrySimulationEngine) => void;
}

/**
 * Reusable telemetry simulator ported from the standalone V1 page.
 * Keeps random-walk channels, status thresholds, a rolling history buffer,
 * an event log and pause / speed controls in one place.
 */
export class TelemetrySimulationEngine {
  channelConfigs: Record<string, ChannelConfig>;
  maxHistory: number;
  baseTickMs: number;
  speedMultiplier = 1; // 1 = Normal, 2.5 = Fast
  onTick: ((engine: TelemetrySimulationEngine) => void) | null;
  timerId: number | null = null;
  isRunning = true;
  events: SimEvent[] = [];
  channels: ChannelsMap = {};
  /** Wall-clock time (HH:MM:SS) of the most recent reset or telemetry step. */
  lastUpdated = "";

  constructor({
    channels,
    maxHistory = 80,
    tickMs = 1400,
    onTick,
  }: TelemetrySimulationOptions) {
    this.channelConfigs = channels;
    this.maxHistory = maxHistory;
    this.baseTickMs = tickMs;
    this.onTick = onTick ?? null;
    this.reset(false);
  }

  reset(emit = true): void {
    this.events = [];
    this.channels = {};
    const now = Date.now();
    Object.entries(this.channelConfigs).forEach(([key, cfg]) => {
      const history: HistoryPoint[] = [];
      let val = cfg.initial;
      // Pre-populate 36 historical readings with gentle realistic drift
      for (let i = 36; i >= 0; i--) {
        const step = (Math.random() - 0.5) * (cfg.volatility || (cfg.max - cfg.min) * 0.02);
        val = Math.max(cfg.normalMin, Math.min(cfg.normalMax, val + step));
        history.push({
          ts: now - i * this.baseTickMs,
          value: Number(val.toFixed(cfg.decimals ?? 1)),
        });
      }
      history[history.length - 1].value = cfg.initial;
      this.channels[key] = {
        ...cfg,
        value: cfg.initial,
        status: "normal",
        online: true,
        history,
      };
    });
    this.lastUpdated = new Date().toTimeString().split(" ")[0];
    this.logEvent("info", "Simulation initialized with baseline illustrative parameters.");
    if (emit && this.onTick) this.onTick(this);
  }

  logEvent(severity: EventSeverity, message: string): void {
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    this.events.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: timeStr,
      severity,
      message: `[DEMO] ${message}`,
    });
    if (this.events.length > 35) {
      this.events.length = 35;
    }
  }

  /** Install or clear the per-step callback (React bridge sets this on mount). */
  setTickHandler(handler: ((engine: TelemetrySimulationEngine) => void) | null): void {
    this.onTick = handler;
  }

  /** Overwrite channel values before a scenario step (demo warning / critical buttons). */
  applyValues(values: Record<string, number>): void {
    Object.keys(values).forEach((key) => {
      const ch = this.channels[key];
      if (ch) ch.value = values[key];
    });
  }

  evaluateChannelStatus(ch: ChannelState): ChannelStatus {
    if (!ch.online) return "offline";
    if (ch.critHigh !== undefined && ch.value >= ch.critHigh) return "critical";
    if (ch.critLow !== undefined && ch.value <= ch.critLow) return "critical";
    if (ch.warnHigh !== undefined && ch.value >= ch.warnHigh) return "warning";
    if (ch.warnLow !== undefined && ch.value <= ch.warnLow) return "warning";
    return "normal";
  }

  step(customUpdater?: CustomStepUpdater): void {
    const now = Date.now();
    this.lastUpdated = new Date(now).toTimeString().split(" ")[0];
    Object.entries(this.channels).forEach(([key, ch]) => {
      const prevStatus = ch.status;
      if (typeof customUpdater === "function") {
        customUpdater(key, ch, this);
      } else if (ch.online) {
        const span = ch.max - ch.min;
        const vol = ch.volatility ?? span * 0.018;
        // Gentle mean-reverting random walk toward initial baseline unless perturbed
        const pullToBase = (ch.initial - ch.value) * 0.045;
        const delta = (Math.random() - 0.5) * vol + pullToBase;
        const nextVal = Math.max(ch.min, Math.min(ch.max, ch.value + delta));
        ch.value = Number(nextVal.toFixed(ch.decimals ?? 1));
      }

      ch.status = this.evaluateChannelStatus(ch);
      ch.history.push({ ts: now, value: ch.value });
      if (ch.history.length > this.maxHistory) {
        ch.history.shift();
      }

      if (prevStatus !== ch.status && (ch.status === "warning" || ch.status === "critical")) {
        this.logEvent(
          ch.status,
          `${ch.label} entered ${ch.status.toUpperCase()} state (${ch.value} ${ch.unit})`,
        );
      } else if (
        (prevStatus === "warning" || prevStatus === "critical") &&
        ch.status === "normal"
      ) {
        this.logEvent("normal", `${ch.label} returned to NORMAL range (${ch.value} ${ch.unit})`);
      }
    });

    if (this.onTick) this.onTick(this);
  }

  start(customUpdater?: CustomStepUpdater): void {
    this.stop();
    this.isRunning = true;
    const interval = Math.max(350, Math.round(this.baseTickMs / this.speedMultiplier));
    this.timerId = window.setInterval(() => this.step(customUpdater), interval);
  }

  stop(): void {
    this.isRunning = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  setSpeed(mult: number, customUpdater?: CustomStepUpdater): void {
    this.speedMultiplier = mult;
    if (this.isRunning) {
      this.start(customUpdater);
    }
  }

  destroy(): void {
    this.stop();
    this.onTick = null;
  }
}
