import type { ArchitectureId } from "../../data/projects";

interface ArchitectureNode {
  label: string;
  sub: string;
}

interface ArchitectureSpec {
  title: string;
  subtitle: string;
  nodes: ArchitectureNode[];
}

const DIAGRAMS: Record<ArchitectureId, ArchitectureSpec> = {
  "iiot-standard": {
    title: "Industrial IoT & Condition Monitoring Reference Architecture",
    subtitle:
      "Illustrative end-to-end telemetry pipeline from field sensors to real-time operator analytics",
    nodes: [
      { label: "Sensors / PLC / Equipment", sub: "Level, Pressure, Temp, Energy, Vibration" },
      { label: "Edge Gateway / RTU", sub: "Protocol Polling & Local Buffering" },
      { label: "Communication Layer", sub: "Secure MQTT / HTTPS / Industrial LAN" },
      { label: "Telemetry Ingestion", sub: "Stream Validation & Tag Normalization" },
      { label: "Time-Series Storage", sub: "Historian & Relational Metadata" },
      { label: "Analytics & Alert Engine", sub: "Threshold Rules, Health Index & OEE" },
      { label: "Operator Dashboard", sub: "Real-Time Trends, Schematics & Logs" },
    ],
  },
  "crane-telematics": {
    title: "Mobile Crane Fleet Telematics & Dispatch Architecture",
    subtitle: "Illustrative independent telematics ingestion and fleet utilization workflow",
    nodes: [
      { label: "Crane Onboard Signals", sub: "GPS, Engine Status, Engine Hours, Load Sensor" },
      { label: "Independent Telematics Unit", sub: "Edge Packaging & Store-and-Forward" },
      { label: "Communication Network", sub: "Cellular / Wireless Telemetry Link" },
      { label: "Cloud / On-Premises Integration", sub: "API Gateway & Device Authentication" },
      { label: "Telemetry Processing", sub: "Geofencing, Utilization & Duty-Cycle Calc" },
      { label: "Fleet Management Database", sub: "Asset State, Service Logs & Reservations" },
      { label: "Fleet Operations Console", sub: "Live Map, Alerts & Dispatch Scheduling" },
    ],
  },
  "ai-rag": {
    title: "Generative AI, RAG & Agentic Workflow Architecture",
    subtitle: "Illustrative multi-knowledge-base semantic retrieval and tool-calling pipeline",
    nodes: [
      { label: "Enterprise Documents", sub: "PDF, DOCX, PPTX, TXT & Operational Logs" },
      { label: "Document Extraction & OCR", sub: "Mistral OCR / LlamaParse Layout Parsing" },
      { label: "Chunking & Embedding", sub: "SentenceTransformers / Foundation Embeddings" },
      { label: "Vector Database", sub: "FAISS / Qdrant / ChromaDB / PgVector" },
      { label: "Semantic Retriever", sub: "Top-K Similarity & Metadata Filtering" },
      { label: "LLM / Agent Orchestrator", sub: "LangGraph / Gemini / OpenAI / Local Ollama" },
      { label: "Grounded Contextual Output", sub: "Cited Answers & Structured Enterprise Actions" },
    ],
  },
  "analytics-flow": {
    title: "Marketing Mix Modelling & Decision Analytics Architecture",
    subtitle: "Illustrative econometric modeling and interactive budget optimization flow",
    nodes: [
      { label: "Multi-Channel Data Sources", sub: "Media Spend, Impressions, Sales & Seasonality" },
      { label: "Data Platform & ETL", sub: "Fabric / Databricks / Snowflake / Redshift" },
      { label: "Feature & Adstock Transform", sub: "Lag Decay & Diminishing Saturation Curves" },
      { label: "Econometric MMM Engine", sub: "Channel Attribution & Elasticity Estimation" },
      { label: "LangGraph Analytical Agent", sub: "Scenario Synthesis & Natural Language Insights" },
      { label: "Interactive ROI Simulator", sub: "What-If Budget Reallocation Console" },
    ],
  },
  "stem-flow": {
    title: "STEM Robotics & Embedded Sensor Learning Architecture",
    subtitle: "Illustrative experiential hardware-software loop for computational thinking",
    nodes: [
      { label: "Environmental Sensors", sub: "LDR Light, Laser Receiver, Touch & Ultrasonic" },
      { label: "Microcontroller / Interface", sub: "Analog-to-Digital & Digital Input Sampling" },
      { label: "Computational Logic Layer", sub: "Scratch, PictoBlox Blocks or Python Scripts" },
      { label: "Actuators & Alerts", sub: "DC Motor PWM Drive, Buzzer & LED Indicators" },
    ],
  },
};

export function ArchitectureDiagram({ architectureId }: { architectureId: ArchitectureId }) {
  const spec = DIAGRAMS[architectureId] ?? DIAGRAMS["iiot-standard"];

  return (
    <div className="iiot-panel p-4 sm:p-6">
      <div className="mb-5">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-400">
          Illustrative Reference Architecture
        </span>
        <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">{spec.title}</h3>
        <p className="text-xs text-slate-400 mt-1">{spec.subtitle}</p>
      </div>

      <div className="flex flex-col items-center max-w-xl mx-auto">
        {spec.nodes.map((node, idx) => (
          <div key={node.label} className="contents">
            <div className="w-full rounded-xl bg-slate-900/95 border border-sky-400/25 px-4 py-3 flex items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono-tech text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-white">{node.label}</div>
                  <div className="text-[11px] text-slate-400">{node.sub}</div>
                </div>
              </div>
              <span className="text-[10px] font-mono-tech text-emerald-400 shrink-0">● Active Node</span>
            </div>
            {idx < spec.nodes.length - 1 ? (
              <svg className="w-6 h-7 shrink-0" viewBox="0 0 24 28" aria-hidden="true">
                <line
                  x1="12"
                  y1="0"
                  x2="12"
                  y2="22"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  className="arch-flow-line"
                />
                <polygon points="7,19 17,19 12,27" fill="#38bdf8" />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
