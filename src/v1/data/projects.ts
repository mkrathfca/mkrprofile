export type ProjectCategory = "IIoT" | "GenAI" | "Analytics" | "STEM";

export type DemoComponentKey =
  | "sealPotDashboard"
  | "emsDashboard"
  | "cncDashboard"
  | "craneFleetDashboard"
  | "ragDemo"
  | "agenticDemo"
  | "docPipelineDemo"
  | "mmmDemo"
  | "stemDemo";

export type ArchitectureId =
  | "iiot-standard"
  | "crane-telematics"
  | "ai-rag"
  | "analytics-flow"
  | "stem-flow";

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  type: string;
  status: string;
  featured: boolean;
  summary: string;
  technologies: string[];
  demoComponent: DemoComponentKey;
  architectureId: ArchitectureId;
  useCases: string[];
  dataFlowSummary: string;
}

export const PORTFOLIO_PROJECTS: Project[] = [
  {
    id: "seal-pot",
    title: "Seal-pot Monitoring System",
    category: "IIoT",
    categoryLabel: "Industrial IoT",
    type: "interactive-dashboard",
    status: "Simulated Telemetry",
    featured: true,
    summary:
      "Real-time process equipment telemetry monitoring seal-pot liquid level, process pressure, fluid temperature, sensor health, and illustrative alarm thresholds.",
    technologies: [
      "Industrial IoT",
      "Telemetry",
      "Process Sensors",
      "Condition Monitoring",
      "JavaScript",
    ],
    demoComponent: "sealPotDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Continuous mechanical seal barrier fluid health supervision in rotating process equipment",
      "Early detection of seal leakage, pressure surge, or cooling loop thermal drift",
      "Automated operator alerting and historical telemetry audit trails",
    ],
    dataFlowSummary:
      "Level/Pressure/Temp Sensors → Edge PLC/RTU → Industrial Gateway → Telemetry Ingestion → Time-Series Store → Threshold & Alert Engine",
  },
  {
    id: "ems",
    title: "Energy Management System (EMS)",
    category: "IIoT",
    categoryLabel: "Industrial IoT",
    type: "interactive-dashboard",
    status: "Simulated Telemetry",
    featured: true,
    summary:
      "Industrial electrical monitoring & energy analytics tracking 3-phase voltage, current, active/apparent power, power factor, frequency, and feeder-level kWh distribution.",
    technologies: [
      "Energy Analytics",
      "Smart Metering",
      "SCADA / IIoT",
      "Demand Tracking",
      "JavaScript",
    ],
    demoComponent: "emsDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Plant-wide electrical load profiling and maximum demand (kW) peak control",
      "Feeder-by-feeder energy attribution and power factor penalty prevention",
      "Detection of voltage sags, phase imbalances, and abnormal consumption spikes",
    ],
    dataFlowSummary:
      "Multifunction Energy Meters → Modbus/Edge Concentrator → Telemetry Stream → Aggregation & Tariff Analytics → Feeder Dashboard & Alert Engine",
  },
  {
    id: "cnc",
    title: "CNC Machine Monitoring & OEE",
    category: "IIoT",
    categoryLabel: "Industrial IoT",
    type: "interactive-dashboard",
    status: "Simulated Telemetry",
    featured: true,
    summary:
      "Read-only CNC machine intelligence tracking spindle RPM, feed rate, spindle load, thermal drift, vibration, cycle progress, part counts, and utilization states.",
    technologies: [
      "CNC Telemetry",
      "Predictive Maintenance",
      "OEE Analytics",
      "Edge Sensors",
      "JavaScript",
    ],
    demoComponent: "cncDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Real-time visibility into Running, Idle, Setup, Maintenance, and Alarm states",
      "Spindle load and vibration trend monitoring for early tool-wear and bearing diagnostics",
      "Shift-level cycle time tracking and target-vs-actual part count reconciliation",
    ],
    dataFlowSummary:
      "CNC Controller & Vibration/Temp Sensors → Edge Data Collector → Telemetry Buffer → State & Cycle Analyzer → Production & Maintenance Console",
  },
  {
    id: "mobile-crane-fleet",
    title: "Mobile Crane Fleet Operations",
    category: "IIoT",
    categoryLabel: "Industrial IoT",
    type: "interactive-dashboard",
    status: "Simulated Telemetry",
    featured: true,
    summary:
      "Centralized mobile crane fleet monitoring & reservation simulation featuring interactive spatial grid, engine hours, simulated load indicators, and dispatch workflows.",
    technologies: [
      "Fleet Telematics",
      "GPS Simulation",
      "Asset Utilization",
      "Scheduling UI",
      "JavaScript",
    ],
    demoComponent: "craneFleetDashboard",
    architectureId: "crane-telematics",
    useCases: [
      "Multi-site crane availability tracking, engine-hour balancing, and utilization analytics",
      "Simulated job reservation and dispatch planning across active project zones",
      "Preventive maintenance scheduling and simulated load/ignition event logging",
    ],
    dataFlowSummary:
      "GPS + Engine Status + Engine Hours + Load Sensor → Independent Telematics Unit → Wireless Network → Telemetry Processor → Fleet DB & Reservation Console",
  },
  {
    id: "multi-kb-rag",
    title: "Multi-Knowledge-Base RAG Application",
    category: "GenAI",
    categoryLabel: "GenAI & Agentic",
    type: "interactive-ai",
    status: "Interactive Simulation",
    featured: true,
    summary:
      "Document-based conversational AI supporting multiple isolated knowledge repositories (PDF, DOCX, PPTX, TXT) with semantic embedding retrieval and grounded answers.",
    technologies: [
      "Python",
      "Streamlit",
      "FAISS",
      "Hugging Face",
      "SentenceTransformers",
      "LLM APIs",
    ],
    demoComponent: "ragDemo",
    architectureId: "ai-rag",
    useCases: [
      "Cross-repository enterprise policy, engineering manual, and research paper Q&A",
      "Source-grounded answer synthesis with transparent chunk similarity scores",
      "Scoped knowledge isolation across technical, operational, and academic corpora",
    ],
    dataFlowSummary:
      "Multi-Format Docs → Text Extraction & Chunking → Embedding Generation → FAISS Vector Store → Semantic Retriever → Context-Grounded LLM Response",
  },
  {
    id: "agentic-workflow",
    title: "Agentic AI & Multi-Agent Orchestration",
    category: "GenAI",
    categoryLabel: "GenAI & Agentic",
    type: "interactive-ai",
    status: "Interactive Simulation",
    featured: false,
    summary:
      "Autonomous tool-using AI agents built with LangChain and LangGraph for multi-step reasoning, enterprise API integration, structured outputs, and human-in-the-loop review.",
    technologies: [
      "LangGraph",
      "LangChain",
      "Google Gemini",
      "OpenAI",
      "Azure AI Foundry",
      "Python",
    ],
    demoComponent: "agenticDemo",
    architectureId: "ai-rag",
    useCases: [
      "Multi-step analytical and operational workflows with deterministic state graphs",
      "Tool-calling agents querying internal databases, documents, and business APIs",
      "Human-in-the-loop approval checkpoints for high-stakes enterprise decisions",
    ],
    dataFlowSummary:
      "Task Trigger → Planner Agent → Tool & Retriever Execution → State Verification → Human-in-the-Loop Gate → Structured Enterprise Output",
  },
  {
    id: "doc-intelligence",
    title: "Intelligent Document Processing & OCR",
    category: "GenAI",
    categoryLabel: "GenAI & Agentic",
    type: "interactive-pipeline",
    status: "Interactive Pipeline",
    featured: false,
    summary:
      "End-to-end document ingestion pipeline transforming unstructured PDFs, invoices, and technical specifications into validated JSON schemas and searchable knowledge bases.",
    technologies: [
      "Mistral OCR",
      "LlamaParse",
      "Structured Outputs",
      "Python",
      "Vector DBs",
    ],
    demoComponent: "docPipelineDemo",
    architectureId: "ai-rag",
    useCases: [
      "Automated extraction of tables, technical parameters, and key-value fields",
      "Schema validation and anomaly flagging prior to ERP or knowledge-base ingestion",
      "Accelerating technical documentation digitization and compliance indexing",
    ],
    dataFlowSummary:
      "Document Ingestion → Layout & OCR Parsing → Semantic Chunking → Schema Extraction → Validation Rules → Structured JSON & Knowledge Base",
  },
  {
    id: "mmm-roi",
    title: "Marketing Mix Modelling & ROI Platform",
    category: "Analytics",
    categoryLabel: "Analytics",
    type: "interactive-analytics",
    status: "Interactive Simulator",
    featured: true,
    summary:
      "AI-assisted marketing analytics and budget allocation simulator combining econometric saturation curves with LangGraph workflows for ROI optimization.",
    technologies: ["React / Vite", "Django", "LangGraph", "Econometric MMM", "Python"],
    demoComponent: "mmmDemo",
    architectureId: "analytics-flow",
    useCases: [
      "Cross-channel media spend attribution across digital, search, broadcast, and field channels",
      "Interactive what-if budget reallocation to maximize marginal return on investment",
      "Automated executive decision narratives generated via analytical agent workflows",
    ],
    dataFlowSummary:
      "Multi-Channel Spend & Sales Data → Feature & Adstock Transform → Econometric MMM Engine → Budget Optimizer → Interactive ROI Simulator",
  },
  {
    id: "industrial-health-scada",
    title: "Compressor, Transformer & SCADA Health",
    category: "IIoT",
    categoryLabel: "Industrial IoT",
    type: "interactive-dashboard",
    status: "Simulated Telemetry",
    featured: false,
    summary:
      "Unified condition monitoring architecture for industrial compressors, power transformers, and SCADA telemetry—tracking thermal, electrical, and acoustic health indices.",
    technologies: [
      "SCADA Integration",
      "Condition Monitoring",
      "Predictive Maintenance",
      "Azure / Edge",
    ],
    demoComponent: "sealPotDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Continuous winding temperature, oil level, and load monitoring for distribution transformers",
      "Compressor discharge pressure, vibration, and duty-cycle health indexing",
      "Unified on-premises SCADA to cloud operational intelligence dashboards",
    ],
    dataFlowSummary:
      "Asset Sensors & SCADA Tags → Edge Protocol Adapter → Time-Series Historian → Health Index Scoring → Maintenance & Alert Console",
  },
  {
    id: "stem-robotics-lab",
    title: "STEM Robotics & Computational Thinking Lab",
    category: "STEM",
    categoryLabel: "STEM & Robotics",
    type: "interactive-stem",
    status: "Interactive Lab",
    featured: true,
    summary:
      "Hands-on educational robotics and sensor demonstrations including light-following robots, laser security alarms, touch-based alerts, and computational thinking modules.",
    technologies: [
      "Robotics",
      "Embedded Sensors",
      "Python",
      "PictoBlox",
      "Scratch",
      "STEM Education",
    ],
    demoComponent: "stemDemo",
    architectureId: "stem-flow",
    useCases: [
      "Experiential STEM learning through light-following autonomous robot simulations",
      "Interactive laser tripwire security alarm and touch-sensor logic demonstrations",
      "Bridging block-based computational thinking (Scratch/PictoBlox) with Python & hardware",
    ],
    dataFlowSummary:
      "LDR / Laser / Touch Sensors → Microcontroller Logic → Threshold & Actuator Rules → Motor Drive / Buzzer / Visual Feedback",
  },
];

export interface CategoryFilter {
  value: "ALL" | ProjectCategory;
  label: string;
}

export const CATEGORY_FILTERS: CategoryFilter[] = [
  { value: "ALL", label: "All (10)" },
  { value: "IIoT", label: "Industrial IoT" },
  { value: "GenAI", label: "GenAI & Agentic" },
  { value: "Analytics", label: "Analytics" },
  { value: "STEM", label: "STEM & Robotics" },
];
