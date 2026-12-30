import type { ArchitectureId } from "../../data/projects";

type NodeKind = "source" | "edge" | "network" | "data" | "ai" | "output";

interface ArchitectureNode {
  label: string;
  sub: string;
  kind: NodeKind;
}

interface ArchitectureSpec {
  title: string;
  subtitle: string;
  /** Optional callout rendered beneath the diagram. */
  note?: string;
  nodes: ArchitectureNode[];
}

const KIND_LABEL: Record<NodeKind, string> = {
  source: "Source",
  edge: "Edge",
  network: "Network",
  data: "Data",
  ai: "AI / Logic",
  output: "Output",
};

const KIND_STYLE: Record<NodeKind, string> = {
  source: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
  edge: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
  network: "border-sky-400/30 bg-sky-500/10 text-sky-300",
  data: "border-indigo-400/30 bg-indigo-500/10 text-indigo-300",
  ai: "border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300",
  output: "border-amber-400/30 bg-amber-500/10 text-amber-300",
};

const FLOW_COLOR: Record<NodeKind, string> = {
  source: "#34d399",
  edge: "#22d3ee",
  network: "#38bdf8",
  data: "#818cf8",
  ai: "#e879f9",
  output: "#fbbf24",
};

const DIAGRAMS: Record<ArchitectureId, ArchitectureSpec> = {
  "iiot-standard": {
    title: "Industrial IoT & Condition Monitoring Reference Architecture",
    subtitle:
      "Illustrative end-to-end telemetry pipeline from field sensors to real-time operator decision support",
    nodes: [
      { label: "Sensors / PLC / Equipment", sub: "Level, Pressure, Temperature, Energy, Vibration", kind: "source" },
      { label: "Edge Gateway / RTU", sub: "Protocol polling, local buffering & store-and-forward", kind: "edge" },
      { label: "Communication Layer", sub: "Secure MQTT / HTTPS / industrial LAN", kind: "network" },
      { label: "Telemetry Ingestion", sub: "Stream validation & tag normalisation", kind: "data" },
      { label: "Data Processing", sub: "Aggregation, unit alignment & quality checks", kind: "data" },
      { label: "Database / Time-Series Storage", sub: "Historian, relational metadata & event store", kind: "data" },
      { label: "Analytics & AI", sub: "Threshold rules, health index, OEE & anomaly indicators", kind: "ai" },
      { label: "Dashboard / Alerts / Decision Support", sub: "Operator trends, event timeline & maintenance prompts", kind: "output" },
    ],
  },
  "crane-telematics": {
    title: "Mobile Crane Fleet Telematics & Dispatch Architecture",
    subtitle: "Illustrative independent telematics ingestion and fleet utilisation workflow",
    nodes: [
      { label: "Crane Onboard Signals", sub: "GPS + engine status + engine hours + load sensor", kind: "source" },
      { label: "Telematics Device", sub: "Edge packaging, buffering & store-and-forward", kind: "edge" },
      { label: "Communication Network", sub: "Cellular / wireless telemetry link", kind: "network" },
      { label: "Data Processing", sub: "Geofencing, utilisation & duty-cycle calculation", kind: "data" },
      { label: "Fleet Management Database", sub: "Asset state, maintenance history & reservations", kind: "data" },
      { label: "Dashboard + Alerts + Reservation Interface", sub: "Schematic map, utilisation analytics & booking workflow", kind: "output" },
    ],
    note: "All fleet positions, loads and reservations in the demonstration are simulated and must not be used for real lifting decisions.",
  },
  "transformer-health": {
    title: "Transformer Condition Monitoring Architecture",
    subtitle:
      "Illustrative separation of continuous sensor telemetry from periodic offline BDV laboratory test records",
    nodes: [
      { label: "Continuous • Oil/Winding Temp & Load Sensors", sub: "Simulated thermal and loading telemetry", kind: "source" },
      { label: "Continuous • Edge Gateway", sub: "Local acquisition & buffering", kind: "edge" },
      { label: "Continuous • Telemetry Ingestion & Time-Series Store", sub: "Rolling sensor history & threshold checks", kind: "data" },
      { label: "Periodic • BDV, Moisture & Acidity Lab Tests", sub: "Offline test records entered at test intervals (not continuous telemetry)", kind: "source" },
      { label: "Periodic • Test Records & Maintenance History", sub: "Historical results, trends across tests & service log", kind: "data" },
      { label: "Condition Indicators & Asset Review", sub: "Combines thermal/load indicators with periodic test history", kind: "ai" },
      { label: "Transformer Health Dashboard", sub: "Trends, test table, condition indicators & recommendations", kind: "output" },
    ],
    note: "Periodic BDV test results are deliberately kept distinct from continuous sensor telemetry; all values shown are illustrative.",
  },
  "solar-energy": {
    title: "Solar Energy Monitoring Architecture",
    subtitle: "Illustrative photovoltaic generation monitoring from string sensors to energy analytics",
    nodes: [
      { label: "PV Arrays + Irradiance & Temperature Sensors", sub: "Weather and module-level inputs", kind: "source" },
      { label: "String Monitoring & Inverter", sub: "DC/AC conversion, inverter status & generation metering", kind: "edge" },
      { label: "Edge Gateway", sub: "Protocol adaptation & local buffering", kind: "edge" },
      { label: "Telemetry Ingestion", sub: "Validation, timestamping & normalisation", kind: "network" },
      { label: "Time-Series Store", sub: "Power, energy, irradiance & inverter state history", kind: "data" },
      { label: "Performance Analytics", sub: "Performance ratio, daily energy & condition indicators", kind: "ai" },
      { label: "Energy & Inverter Dashboard", sub: "Generation trends, distribution & simulated alerts", kind: "output" },
    ],
  },
  "alarm-management": {
    title: "Industrial Event & Alarm Management Architecture",
    subtitle: "Shared alert lifecycle showing how alarms are captured, acknowledged, resolved and audited",
    nodes: [
      { label: "Field Alarms & Threshold Rules", sub: "Equipment conditions crossing warning or critical limits", kind: "source" },
      { label: "Event Collector", sub: "Timestamped ingestion from dashboards and rule engines", kind: "edge" },
      { label: "Severity & Deduplication Logic", sub: "Normal / warning / critical / offline classification", kind: "network" },
      { label: "Alarm Management Service", sub: "Active alarm list, acknowledge & resolve state transitions", kind: "data" },
      { label: "Event History Store", sub: "Audit trail of alarms, acknowledgements & resolutions", kind: "data" },
      { label: "Operator Timeline & Alerts", sub: "Filterable event history, active alarms & counts", kind: "output" },
    ],
    note: "The shared event and alarm component is reused across the industrial dashboards; all alarms are synthetic demonstration records.",
  },
  "predictive-maintenance": {
    title: "Rule-Based Condition Monitoring Lab Architecture",
    subtitle:
      "Transparent simulated condition-monitoring logic — explicitly rule-based, not a trained machine-learning model",
    nodes: [
      { label: "Vibration / Temperature / Current Inputs", sub: "Simulated degradation scenarios applied to sensors", kind: "source" },
      { label: "Feature Normalisation", sub: "Bounded values aligned to illustrative baselines", kind: "edge" },
      { label: "Transparent Rule Engine", sub: "Explicit warning and critical thresholds (no learned model)", kind: "ai" },
      { label: "Health Index & Severity", sub: "Weighted rule-based indicator of equipment condition", kind: "data" },
      { label: "Maintenance Recommendation", sub: "Suggested inspection action by dominant degradation cause", kind: "ai" },
      { label: "Event History & Operator Review", sub: "Warnings, critical events and normal-vs-abnormal comparison", kind: "output" },
    ],
    note: "The health index and recommendations are computed from visible rules for teaching and demonstration purposes only.",
  },
  "ai-rag": {
    title: "Generative AI & RAG Reference Architecture",
    subtitle: "Illustrative multi-knowledge-base retrieval-augmented generation pipeline",
    nodes: [
      { label: "Documents / User Request", sub: "Preloaded corpora (PDF, DOCX, PPTX, TXT) and a natural-language question", kind: "source" },
      { label: "Extraction / Input Processing", sub: "Text extraction, layout handling & query normalisation", kind: "edge" },
      { label: "Chunking & Embeddings", sub: "Passage splitting and vector representation", kind: "data" },
      { label: "Vector Retrieval", sub: "Top-K similarity search within the selected knowledge base", kind: "ai" },
      { label: "Context Assembly", sub: "Ranked passages with source metadata and similarity scores", kind: "data" },
      { label: "LLM / Agent (Grounded Generation)", sub: "Answer composed from retrieved context only", kind: "ai" },
      { label: "Validation & Final Output", sub: "Answer with source references and transparent pipeline stages", kind: "output" },
    ],
    note: "The browser playground is a deterministic simulation using fictional documents; no live LLM or vector database is connected.",
  },
  "ai-agentic": {
    title: "Agentic AI Workflow Architecture",
    subtitle: "Illustrative multi-agent orchestration with planning, tool use, validation and execution trace",
    nodes: [
      { label: "User Task", sub: "Natural-language business or operational request", kind: "source" },
      { label: "Planner Agent", sub: "Decomposes the goal into ordered steps and required tools", kind: "ai" },
      { label: "Research / Retrieval Agent", sub: "Gathers reference facts from approved sources", kind: "ai" },
      { label: "Tool Execution Agent", sub: "Simulated calls to structured enterprise tools", kind: "network" },
      { label: "Validation Agent", sub: "Checks completeness, consistency and policy constraints", kind: "data" },
      { label: "Final Response & Execution Trace", sub: "Structured result with full step-by-step audit trail", kind: "output" },
    ],
    note: "The workflow is deterministic for demonstration; no live AI model or external tool/API is called.",
  },
  "ai-doc": {
    title: "Intelligent Document Processing Architecture",
    subtitle: "Illustrative staged pipeline from unstructured documents to validated structured output",
    nodes: [
      { label: "Document", sub: "Fictional sample specification, test report or work order", kind: "source" },
      { label: "Extraction", sub: "Page segmentation, table and key-value region detection", kind: "edge" },
      { label: "OCR", sub: "Illustrative text and table recognition stage", kind: "ai" },
      { label: "Structured Data", sub: "Field mapping to a typed document schema", kind: "data" },
      { label: "Validation", sub: "Required fields, units, ranges and anomaly checks", kind: "data" },
      { label: "Output", sub: "Validated JSON and knowledge-base ready content", kind: "output" },
    ],
    note: "OCR and extraction are simulated from preloaded sample text and are not connected to an external OCR engine.",
  },
  "ai-business": {
    title: "AI-assisted Business Application Architecture",
    subtitle: "Illustrative human-in-the-loop pattern for structured business assistance",
    nodes: [
      { label: "User Input / Sample Content", sub: "Proposal text, meeting notes or KPI figures", kind: "source" },
      { label: "Template & Rule Extraction", sub: "Deterministic parsing of sections, entities and actions", kind: "edge" },
      { label: "Structured Output Assembly", sub: "Summary, key points, owners, actions or narrative", kind: "data" },
      { label: "User Review & Edit", sub: "Human validates and adjusts the generated draft", kind: "ai" },
      { label: "Downstream Business Workflow", sub: "Copy, export or move into the team's own tools", kind: "output" },
    ],
    note: "The demonstration uses transparent template rules; no live generative model or API call is made.",
  },
  "analytics-flow": {
    title: "Marketing Mix Modelling & Decision Analytics Architecture",
    subtitle: "Illustrative econometric modelling and interactive budget optimisation flow",
    nodes: [
      { label: "Multi-Channel Data Sources", sub: "Media spend, impressions, sales & seasonality", kind: "source" },
      { label: "Data Platform & ETL", sub: "Fabric / Databricks / Snowflake / Redshift (conceptual)", kind: "data" },
      { label: "Feature & Adstock Transform", sub: "Lag decay & diminishing saturation curves", kind: "data" },
      { label: "Econometric MMM Engine", sub: "Channel attribution & response estimation (illustrative formula)", kind: "ai" },
      { label: "Budget Optimiser", sub: "Marginal-return reallocation for a fixed budget", kind: "ai" },
      { label: "Interactive ROI Simulator", sub: "What-if sliders, before/after allocation & assumptions", kind: "output" },
    ],
    note: "The simulator uses synthetic data and transparent saturation formulas; it is not a validated econometric model or client forecast.",
  },
  "analytics-bi": {
    title: "Business Performance Analytics Architecture",
    subtitle: "Illustrative semantic KPI layer feeding consistent interactive business dashboards",
    nodes: [
      { label: "Operational & Financial Sources", sub: "Orders, revenue, cost and cash-flow records", kind: "source" },
      { label: "ETL / Data Quality", sub: "Cleaning, reconciliation & period alignment", kind: "edge" },
      { label: "Analytical Warehouse", sub: "Modelled facts and dimensions (synthetic dataset)", kind: "data" },
      { label: "KPI Semantic Layer", sub: "Shared definitions for revenue, margin, orders & conversion", kind: "ai" },
      { label: "Interactive Performance Dashboard", sub: "Trends, segment filters & drill-down tables", kind: "output" },
    ],
    note: "All business figures are synthetic illustrations created for the demonstration.",
  },
  "analytics-decision": {
    title: "Interactive Decision Support Architecture",
    subtitle: "Transparent weighted-scoring and sensitivity analysis for explainable shortlisting",
    nodes: [
      { label: "Decision Options & Criteria", sub: "Candidate options and evaluation dimensions", kind: "source" },
      { label: "Normalised Scores", sub: "Scores aligned to a common 0–100 scale", kind: "data" },
      { label: "Stakeholder Weights", sub: "Adjustable importance per criterion", kind: "ai" },
      { label: "Weighted Ranking & Sensitivity", sub: "Live ranking with score breakdown and weight sensitivity", kind: "ai" },
      { label: "Recommendation Rationale", sub: "Explainable summary of why options rank as they do", kind: "output" },
    ],
    note: "Sample options, scores and weights are illustrative and intended for structured discussion support only.",
  },
  "embedded-classroom": {
    title: "Smart Classroom Energy Management Architecture",
    subtitle: "Illustrative row-wise occupancy-based lighting control and energy monitoring",
    nodes: [
      { label: "Entry / Exit Sensors", sub: "Simulated bidirectional people counting", kind: "source" },
      { label: "Occupancy Counter", sub: "Tracks total occupants and row-filling sequence", kind: "edge" },
      { label: "Row-Wise Occupancy Thresholds", sub: "Row lighting rules: on when that row is occupied", kind: "ai" },
      { label: "Relay Control Logic", sub: "Switches each row's lighting circuit", kind: "network" },
      { label: "Row Lights", sub: "Row 1 to Row N independently enabled or disabled", kind: "output" },
      { label: "Energy Monitoring & Savings View", sub: "Consumption and comparison against all-lights-on baseline", kind: "data" },
    ],
    note: "A browser simulation for teaching automation logic; no physical relays or sensors are connected.",
  },
  "embedded-touch": {
    title: "ESP32 Touch Monitoring & Alert System Architecture",
    subtitle: "Illustrative educational touch-zone classification and alert workflow",
    nodes: [
      { label: "Capacitive Touch Zones", sub: "Multiple simulated touch inputs", kind: "source" },
      { label: "ESP32 Classifier", sub: "Zone mapping and Good Touch / Bad Touch rules", kind: "edge" },
      { label: "Alert Decision Logic", sub: "Selects message, buzzer pattern and notification state", kind: "ai" },
      { label: "OLED Display + Buzzer", sub: "OLED-style message screen and audible alert indicator", kind: "output" },
      { label: "Simulated Mobile Notification", sub: "In-app alert preview only — no messaging service connected", kind: "output" },
    ],
    note: "The demonstration simulates the hardware behaviour in the browser; no physical ESP32 board or mobile notification service is connected.",
  },
  "embedded-clock": {
    title: "UNIHIKER K10 Smart Clock Architecture",
    subtitle: "Illustrative multi-mode educational IoT device with sensors, display and voice-command simulation",
    nodes: [
      { label: "Onboard Sensors & RTC", sub: "Simulated temperature, humidity, light and clock source", kind: "source" },
      { label: "Mode State Machine", sub: "Clock, Sensors, Message and Alarm screens", kind: "ai" },
      { label: "Button Input / Simulated Voice Command", sub: "On-screen button presses and preset voice commands", kind: "network" },
      { label: "Display Renderer", sub: "Analogue clock face, sensor readouts and messages", kind: "data" },
      { label: "OLED-Style Screen + Buzzer", sub: "Device bezel UI with simulated alarm tone indicator", kind: "output" },
    ],
    note: "A browser-based teaching demonstration; no UNIHIKER board or live microphone is connected.",
  },
  "stem-flow": {
    title: "STEM Robotics & Embedded Sensor Learning Architecture",
    subtitle: "Illustrative experiential hardware-software loop for computational thinking",
    nodes: [
      { label: "Environmental Sensors", sub: "LDR light, laser receiver, touch & ultrasonic", kind: "source" },
      { label: "Microcontroller / Interface", sub: "Analog-to-digital & digital input sampling", kind: "edge" },
      { label: "Computational Logic Layer", sub: "Scratch, PictoBlox blocks or Python scripts", kind: "ai" },
      { label: "Actuators & Alerts", sub: "DC motor PWM drive, buzzer & LED indicators", kind: "output" },
    ],
    note: "Interactive educational modules simulate the sensor-to-actuator loop; physical kits are used separately in classroom activities.",
  },
};

export function ArchitectureDiagram({ architectureId }: { architectureId: ArchitectureId }) {
  const spec = DIAGRAMS[architectureId] ?? DIAGRAMS["iiot-standard"];

  return (
    <div className="iiot-panel p-4 sm:p-6" data-arch-id={architectureId}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-400">
            Conceptual Reference Architecture
          </span>
          <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">{spec.title}</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">{spec.subtitle}</p>
        </div>
        <span className="text-[9px] font-mono-tech uppercase tracking-wider px-2 py-1 rounded bg-amber-500/10 border border-amber-400/25 text-amber-300 shrink-0">
          Conceptual · Illustrative
        </span>
      </div>

      <ol className="flex flex-col items-stretch max-w-2xl mx-auto" aria-label={spec.title}>
        {spec.nodes.map((node, idx) => (
          <li key={`${node.kind}-${node.label}`} className="flex flex-col items-center">
            <div className="w-full rounded-xl bg-slate-900/95 border border-sky-400/20 hover:border-sky-400/45 transition px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-6 h-6 rounded-md border font-mono-tech text-xs flex items-center justify-center shrink-0 ${KIND_STYLE[node.kind]}`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                    {node.label}
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-slate-400 leading-snug mt-0.5">
                    {node.sub}
                  </div>
                </div>
              </div>
              <span
                className={`hidden sm:inline-flex text-[9px] font-mono-tech uppercase tracking-wider px-1.5 py-0.5 rounded border shrink-0 ${KIND_STYLE[node.kind]}`}
              >
                {KIND_LABEL[node.kind]}
              </span>
            </div>
            {idx < spec.nodes.length - 1 ? (
              <svg
                className="w-6 h-7 shrink-0"
                viewBox="0 0 24 28"
                aria-hidden="true"
              >
                <line
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="22"
                  stroke={FLOW_COLOR[spec.nodes[idx + 1].kind]}
                  strokeWidth="2"
                  className="arch-flow-line"
                />
                <polygon
                  points="7,19 17,19 12,27"
                  fill={FLOW_COLOR[spec.nodes[idx + 1].kind]}
                />
              </svg>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-1.5 max-w-2xl mx-auto">
        {spec.note ? <p className="text-[11px] text-slate-400 leading-relaxed">{spec.note}</p> : null}
        <p className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-500">
          Conceptual reference architecture — illustrative only; not a verified deployment.
        </p>
      </div>
    </div>
  );
}
