/**
 * Central project registry for the Technology Demonstration Studio (V1).
 *
 * Adding a project should only require appending an entry here plus wiring any
 * new `demoComponent` key in `ProjectDemoModal.tsx` and a matching
 * `architectureId` in `demo/ArchitectureDiagram.tsx`. Filters, search, cards,
 * counts and the case-study modal all read from this file.
 *
 * Content rules: no customer or organisation names, no invented deployments or
 * commercial results, and all simulations are clearly labelled as illustrative.
 */

export type ProjectCategory = "IIoT" | "GenAI" | "Analytics" | "STEM";

export type ProjectStatus =
  | "Interactive Demonstration"
  | "Prototype"
  | "Concept Architecture"
  | "Previously Developed Application";

export type ProjectType =
  | "interactive-dashboard"
  | "interactive-ai"
  | "interactive-pipeline"
  | "interactive-analytics"
  | "interactive-embedded"
  | "interactive-stem";

export type DemoComponentKey =
  | "sealPotDashboard"
  | "emsDashboard"
  | "cncDashboard"
  | "craneFleetDashboard"
  | "transformerDashboard"
  | "compressorDashboard"
  | "solarDashboard"
  | "equipmentMonitoringDemo"
  | "alarmManagementDemo"
  | "predictiveMaintenanceDemo"
  | "ragDemo"
  | "agenticWorkflowDemo"
  | "enterpriseKnowledgeAssistant"
  | "docPipelineDemo"
  | "aiBusinessAppsDemo"
  | "mmmDemo"
  | "businessAnalyticsDemo"
  | "decisionSupportDemo"
  | "smartClassroomDemo"
  | "esp32TouchDemo"
  | "unihikerClockDemo"
  | "stemDemo";

export type ArchitectureId =
  | "iiot-standard"
  | "crane-telematics"
  | "transformer-health"
  | "solar-energy"
  | "alarm-management"
  | "predictive-maintenance"
  | "ai-rag"
  | "ai-agentic"
  | "ai-doc"
  | "ai-business"
  | "analytics-flow"
  | "analytics-bi"
  | "analytics-decision"
  | "embedded-classroom"
  | "embedded-touch"
  | "embedded-clock"
  | "stem-flow";

export interface ProjectCaseStudy {
  /** General industrial or business problem context (no customer names). */
  problem: string;
  /** Proposed solution and important capabilities. */
  solution: string;
  /** Actual technical contribution, based on verified public profile information. */
  contribution: string;
  /** Potential operational relevance without fabricated financial results. */
  relevance: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  type: ProjectType;
  status: ProjectStatus;
  featured: boolean;
  summary: string;
  technologies: string[];
  demoComponent: DemoComponentKey;
  architectureId: ArchitectureId;
  useCases: string[];
  dataFlowSummary: string;
  caseStudy: ProjectCaseStudy;
}

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  IIoT: "Industrial IoT & Smart Manufacturing",
  GenAI: "Artificial Intelligence & Generative AI",
  Analytics: "Business Analytics & Optimisation",
  STEM: "Robotics, Embedded Systems & Smart Applications",
};

export const PORTFOLIO_PROJECTS: Project[] = [
  /* ====================================================================== */
  /* A. Industrial IoT & Smart Manufacturing                                */
  /* ====================================================================== */
  {
    id: "seal-pot",
    title: "Seal-pot Monitoring System",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Process equipment condition monitoring for a seal-pot: liquid level, process pressure, fluid temperature, equipment status, sensor health and illustrative alarm thresholds.",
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
      "Continuous mechanical seal barrier-fluid health supervision in rotating process equipment",
      "Early detection of seal leakage, pressure surge, or cooling-loop thermal drift",
      "Automated operator alerting and historical telemetry audit trails",
    ],
    dataFlowSummary:
      "Level/Pressure/Temp Sensors → Edge PLC/RTU → Industrial Gateway → Telemetry Ingestion → Time-Series Store → Threshold & Alert Engine → Operator Dashboard",
    caseStudy: {
      problem:
        "Rotating process equipment depends on a mechanical seal and barrier-fluid system; unnoticed level loss, pressure drift or thermal rise can lead to leakage, unplanned downtime and product loss.",
      solution:
        "A sensor-to-dashboard architecture that samples level, pressure and temperature at the edge, streams normalised telemetry to a time-series store and applies threshold rules to raise operator alerts.",
      contribution:
        "Defined the telemetry model, illustrative alarm thresholds and dashboard interaction, and implemented the browser-based simulator and reference architecture for demonstration.",
      relevance:
        "Illustrates how early condition visibility can support preventive maintenance and reduce unplanned process interruptions. The simulator is illustrative and is not connected to live equipment.",
    },
  },
  {
    id: "ems",
    title: "Energy Management System (EMS)",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Industrial electrical monitoring and energy analytics tracking 3-phase voltage, current, active/apparent power, power factor, frequency, maximum demand and feeder-level kWh distribution.",
    technologies: [
      "Energy Analytics",
      "Smart Metering",
      "SCADA / IIoT",
      "Demand Tracking",
      "Telemetry",
      "JavaScript",
    ],
    demoComponent: "emsDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Plant-wide electrical load profiling and maximum demand (kW) peak control",
      "Feeder-by-feeder energy attribution and power factor penalty prevention",
      "Detection of voltage sags, phase imbalance and abnormal consumption spikes",
    ],
    dataFlowSummary:
      "Multifunction Energy Meters → Modbus/Edge Concentrator → Telemetry Stream → Aggregation & Tariff Analytics → Feeder Dashboard & Alert Engine",
    caseStudy: {
      problem:
        "Industrial facilities need feeder-level visibility of electrical demand, power factor and consumption to avoid demand penalties and identify inefficient loads.",
      solution:
        "An illustrative feeder monitoring layer that normalises meter readings into consistent electrical metrics, tracks demand against thresholds and presents consumption analysis by feeder.",
      contribution:
        "Designed the dashboard information hierarchy, synthetic feeder model and internally consistent electrical calculations used by the interactive simulation.",
      relevance:
        "Demonstrates the type of operational visibility used for energy efficiency and demand management programmes; values shown are simulated.",
    },
  },
  {
    id: "cnc",
    title: "CNC Machine Monitoring & OEE",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Read-only CNC machine intelligence tracking spindle RPM, feed rate, spindle load, thermal drift, vibration, cycle progress, part counts and operating states.",
    technologies: [
      "CNC Telemetry",
      "Condition Monitoring",
      "OEE Analytics",
      "Edge Sensors",
      "Telemetry",
      "JavaScript",
    ],
    demoComponent: "cncDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Real-time visibility into Running, Idle, Setup, Maintenance and Alarm states",
      "Spindle load and vibration trend monitoring for early tool-wear and bearing diagnostics",
      "Shift-level cycle tracking and target-versus-actual part count reconciliation",
    ],
    dataFlowSummary:
      "CNC Controller & Vibration/Temp Sensors → Edge Data Collector → Telemetry Buffer → State & Cycle Analyzer → Production & Maintenance Console",
    caseStudy: {
      problem:
        "Machine shops often lack real-time visibility of machine states, utilisation and early mechanical degradation signals across production shifts.",
      solution:
        "A read-only monitoring architecture combining controller signals with vibration and temperature sensors to derive utilisation, part counts, downtime and maintenance indicators.",
      contribution:
        "Modelled the operating states, production counters, synthetic sensor behaviour and the read-only dashboard experience for the interactive demonstration.",
      relevance:
        "Shows how machine-level telemetry can support OEE analysis and maintenance planning without implementing direct machine control.",
    },
  },
  {
    id: "mobile-crane-fleet",
    title: "Mobile Crane Fleet Operations",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Centralised mobile crane fleet monitoring and reservation simulation with an interactive schematic map, engine hours, simulated load indicators and a fictional booking workflow.",
    technologies: [
      "Fleet Telematics",
      "GPS Simulation",
      "Asset Utilization",
      "Scheduling UI",
      "Telemetry",
      "JavaScript",
    ],
    demoComponent: "craneFleetDashboard",
    architectureId: "crane-telematics",
    useCases: [
      "Multi-site crane availability tracking, engine-hour balancing and utilisation analytics",
      "Simulated job reservation and dispatch planning across fictional project zones",
      "Preventive maintenance scheduling and simulated load/ignition event logging",
    ],
    dataFlowSummary:
      "GPS + Engine Status + Engine Hours + Load Sensor → Telematics Device → Communication Network → Telemetry Processing → Fleet Management Database → Dashboard + Alerts + Reservation Interface",
    caseStudy: {
      problem:
        "Distributed mobile equipment fleets are difficult to track manually, leading to unclear availability, uneven utilisation and missed maintenance windows.",
      solution:
        "An independent telematics pipeline feeding a fleet database, with a dashboard for map visibility, utilisation analytics and a demonstration reservation workflow.",
      contribution:
        "Built the simulated fleet model, interactive map selection, reservation state machine and telematics reference architecture for the showcase.",
      relevance:
        "Demonstrates how telematics data can support fleet coordination and utilisation planning. All locations, loads and reservations are simulated and must not be used for real lifting decisions.",
    },
  },
  {
    id: "transformer-health",
    title: "Transformer Health Monitoring",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Condition dashboard for distribution transformers combining simulated oil and winding temperature telemetry with periodic BDV (breakdown voltage) laboratory test records, moisture, acidity and maintenance history.",
    technologies: [
      "Transformer Diagnostics",
      "Condition Monitoring",
      "Telemetry",
      "BDV Test Records",
      "SCADA / IIoT",
      "JavaScript",
    ],
    demoComponent: "transformerDashboard",
    architectureId: "transformer-health",
    useCases: [
      "Continuous thermal and load supervision from simulated sensors alongside offline test history",
      "Clear separation of periodic BDV laboratory test records from continuous telemetry",
      "Condition indicators and maintenance history review for asset health planning",
    ],
    dataFlowSummary:
      "Oil/Winding Temp & Load Sensors → Edge Gateway → Telemetry Ingestion → Time-Series Storage → Condition Indicators; Periodic BDV Lab Tests (offline records) → Maintenance History & Analytics",
    caseStudy: {
      problem:
        "Transformer condition depends on both slow laboratory diagnostics, such as oil breakdown voltage tests, and continuous thermal and loading behaviour; mixing the two can mislead maintenance decisions.",
      solution:
        "A dashboard that keeps periodic BDV test records separate from simulated continuous sensor telemetry and combines them through transparent condition indicators.",
      contribution:
        "Designed the distinction between periodic test records and continuous telemetry, the illustrative condition indicators and the interactive monitoring experience.",
      relevance:
        "Shows how asset teams can review thermal trends together with insulation test history to prioritise maintenance; all readings and test records are illustrative.",
    },
  },
  {
    id: "compressor-monitoring",
    title: "Pneumatic Compressor Monitoring",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Condition monitoring for pneumatic compressors covering vibration, motor current, voltage, discharge pressure and temperature with equipment condition and rule-based predictive maintenance indicators.",
    technologies: [
      "Pneumatic Systems",
      "Vibration Analysis",
      "Condition Monitoring",
      "Predictive Maintenance",
      "Telemetry",
    ],
    demoComponent: "compressorDashboard",
    architectureId: "iiot-standard",
    useCases: [
      "Early identification of bearing wear and electrical imbalance through vibration and current trends",
      "Discharge pressure and temperature supervision for compressor efficiency",
      "Rule-based condition indicators supporting planned maintenance intervention",
    ],
    dataFlowSummary:
      "Vibration, Current, Voltage, Pressure & Temperature Sensors → Edge Gateway → Telemetry Ingestion → Time-Series Store → Condition Indicators → Maintenance Console",
    caseStudy: {
      problem:
        "Compressed-air systems are energy-intensive and failures in bearings, motors or cooling can stop production; abnormal vibration and current draw are useful early indicators.",
      solution:
        "A monitoring dashboard that combines electrical and mechanical telemetry into condition indicators and explicit, rule-based maintenance prompts.",
      contribution:
        "Defined the sensor set, synthetic degradation behaviour, health-index logic and dashboard layout for the interactive demonstration.",
      relevance:
        "Illustrates a practical condition-monitoring approach for utility equipment; thresholds and indicators are illustrative and rule-based.",
    },
  },
  {
    id: "solar-energy",
    title: "Solar Energy Monitoring",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Solar photovoltaic monitoring dashboard tracking irradiance, power generation, daily energy, inverter condition, performance ratio and illustrative daily generation distribution.",
    technologies: [
      "Solar PV",
      "Inverter Monitoring",
      "Energy Analytics",
      "Irradiance Sensors",
      "Telemetry",
    ],
    demoComponent: "solarDashboard",
    architectureId: "solar-energy",
    useCases: [
      "Tracking generation against irradiance to observe performance ratio behaviour",
      "Inverter status and condition monitoring with warning and critical indicators",
      "Daily generation review to understand production patterns and energy distribution",
    ],
    dataFlowSummary:
      "PV Arrays + Irradiance/Temperature Sensors → String Monitoring & Inverter → Edge Gateway → Telemetry Ingestion → Time-Series Store → Performance Analytics → Energy Dashboard",
    caseStudy: {
      problem:
        "Solar plant operators need to relate power generation to irradiance and inverter health to spot underperformance or equipment issues quickly.",
      solution:
        "An illustrative monitoring layout that combines inverter and weather telemetry to report generation, performance ratio and condition status with clear simulated disclaimers.",
      contribution:
        "Created the synthetic irradiance-to-power response model, inverter condition states and generation visualisations for the showcase.",
      relevance:
        "Demonstrates the metrics used in photovoltaic performance monitoring; generation values are illustrative and not connected to a real plant.",
    },
  },
  {
    id: "equipment-monitoring",
    title: "Industrial Equipment Monitoring",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Multi-asset condition monitoring overview across illustrative pumps, fans, compressors, conveyors and chillers with per-asset baselines, condition telemetry and health indicators.",
    technologies: [
      "Industrial IoT",
      "Multi-Asset Monitoring",
      "Condition Monitoring",
      "Health Index",
      "SCADA / IIoT",
      "Dashboard",
    ],
    demoComponent: "equipmentMonitoringDemo",
    architectureId: "iiot-standard",
    useCases: [
      "Plant-wide overview of asset condition and prioritisation of attention",
      "Asset-specific telemetry baselines rather than identical generic charts",
      "Shared alerting and event history across multiple equipment types",
    ],
    dataFlowSummary:
      "Asset Sensors & PLC Tags → Edge Protocol Adapter → Telemetry Ingestion → Time-Series Historian → Health Index Scoring → Asset Overview & Alert Console",
    caseStudy: {
      problem:
        "Maintenance teams need a single view of equipment condition across mixed asset types while still being able to inspect the specific behaviour of each machine.",
      solution:
        "A multi-asset monitoring pattern where each asset carries its own baseline and thresholds, feeding an overview screen and a shared alerting model.",
      contribution:
        "Defined the asset profiles, synthetic baselines and interaction pattern for the multi-asset monitoring demonstration.",
      relevance:
        "Shows how a common telemetry platform can serve diverse equipment types; asset names, readings and thresholds are illustrative.",
    },
  },
  {
    id: "alarm-management",
    title: "Industrial Event & Alarm Management",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Shared alert and event-management workspace with current alarms, severity, equipment association, acknowledgement, resolution workflow, filtering and a historical event timeline.",
    technologies: [
      "Alarm Management",
      "Event Logging",
      "Operations Dashboard",
      "Condition Monitoring",
      "JavaScript",
    ],
    demoComponent: "alarmManagementDemo",
    architectureId: "alarm-management",
    useCases: [
      "Prioritising active alarms by severity and equipment association",
      "Acknowledge and resolve workflows with clear state transitions",
      "Historical event review and filtering without excessive alarm popups",
    ],
    dataFlowSummary:
      "Field Alarms & Threshold Rules → Event Collector → Alarm Management Service → Acknowledgement & Resolution State → Event History Store → Operator Timeline",
    caseStudy: {
      problem:
        "Unmanaged alarm streams cause operator fatigue; teams need clear severity, ownership and acknowledgement state alongside a reliable event history.",
      solution:
        "A reusable event and alarm component pattern with severity levels, acknowledgement and resolution actions, filters and a timeline that other dashboards can share.",
      contribution:
        "Modelled the alarm lifecycle, severity colour system and event-timeline interaction used across the industrial demonstrations.",
      relevance:
        "Illustrates good alarm-handling hygiene that supports safer operations; all alarms are synthetic demonstration records.",
    },
  },
  {
    id: "predictive-maintenance",
    title: "Industrial Predictive Maintenance Lab",
    category: "IIoT",
    categoryLabel: CATEGORY_LABELS.IIoT,
    type: "interactive-dashboard",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Interactive condition-monitoring lab that simulates equipment degradation, health-index change, warning and critical conditions and maintenance recommendations using transparent rule-based logic.",
    technologies: [
      "Condition Monitoring",
      "Rule-Based Diagnostics",
      "Vibration Analysis",
      "Thermal Monitoring",
      "Maintenance Planning",
    ],
    demoComponent: "predictiveMaintenanceDemo",
    architectureId: "predictive-maintenance",
    useCases: [
      "Simulating rising vibration, temperature and load to observe equipment health response",
      "Comparing normal and abnormal operating signatures in a controlled sandbox",
      "Generating explainable maintenance recommendations from transparent rules",
    ],
    dataFlowSummary:
      "Vibration / Temperature / Current Inputs → Feature Normalisation → Transparent Rule Engine → Health Index & Severity → Maintenance Recommendation → Event History",
    caseStudy: {
      problem:
        "Condition-based maintenance decisions require understandable indicators that link sensor trends to actionable maintenance recommendations.",
      solution:
        "A simulation lab that exposes degradation scenarios and shows exactly how rule-based thresholds drive health index, alarms and recommendations. It is explicitly not presented as a trained ML model.",
      contribution:
        "Designed the degradation scenarios, transparent scoring rules, recommendation logic and interactive lab experience.",
      relevance:
        "Demonstrates explainable condition-monitoring logic and the data needed before more advanced modelling is considered; all logic is illustrative and rule-based.",
    },
  },

  /* ====================================================================== */
  /* B. Artificial Intelligence & Generative AI                             */
  /* ====================================================================== */
  {
    id: "multi-kb-rag",
    title: "Multi-Knowledge-Base RAG Application",
    category: "GenAI",
    categoryLabel: CATEGORY_LABELS.GenAI,
    type: "interactive-ai",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Document question-answering playground across multiple isolated knowledge repositories, showing a visible retrieval pipeline from document extraction and chunking to grounded answers with source references.",
    technologies: [
      "RAG",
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
      "Cross-repository policy, engineering manual and applied AI Q&A with scoped knowledge isolation",
      "Source-grounded answer synthesis with transparent chunk similarity scores",
      "Demonstrating the full retrieval-augmented generation pipeline step by step",
    ],
    dataFlowSummary:
      "Multi-Format Documents → Extraction → Chunking → Embeddings → Vector Retrieval → Context Assembly → Grounded Answer with Sources",
    caseStudy: {
      problem:
        "Knowledge workers spend significant time searching isolated document repositories, and ungrounded generative answers are difficult to trust without traceable sources.",
      solution:
        "A multi-knowledge-base RAG pattern that keeps repositories isolated, retrieves relevant chunks with similarity scores and composes answers only from retrieved context.",
      contribution:
        "Defined the retrieval pipeline stages, chunking and scoring approach and implemented the deterministic browser playground that simulates the workflow with fictional documents.",
      relevance:
        "Shows how grounded, source-referenced answers can improve knowledge access; the browser demo uses preloaded fictional content and does not call a live LLM or vector database.",
    },
  },
  {
    id: "agentic-workflow",
    title: "Agentic AI & Multi-Agent Workflow Orchestration",
    category: "GenAI",
    categoryLabel: CATEGORY_LABELS.GenAI,
    type: "interactive-ai",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Orchestration interface with Planner, Research, Tool Execution, Validation and Final Response agents, showing execution sequence, simulated tool calls, intermediate outputs and an execution trace.",
    technologies: [
      "Agentic AI",
      "LangGraph",
      "LangChain",
      "Tool Calling",
      "Google Gemini",
      "OpenAI",
      "Python",
    ],
    demoComponent: "agenticWorkflowDemo",
    architectureId: "ai-agentic",
    useCases: [
      "Multi-step analytical and operational tasks decomposed into traceable agent steps",
      "Simulated tool-calling agents producing structured intermediate outputs",
      "Validation checkpoints and human-reviewable execution traces before final responses",
    ],
    dataFlowSummary:
      "User Task → Planner Agent → Research / Retrieval Agent → Tool Execution Agent → Validation Agent → Final Response & Execution Trace",
    caseStudy: {
      problem:
        "Complex business tasks require more than a single model call; they need planning, tool use, verification and an auditable trace of what happened.",
      solution:
        "An agent-orchestration pattern with distinct planner, research, tool, validation and response stages, with pause-safe deterministic execution for demonstration.",
      contribution:
        "Defined the agent roles, state transitions, simulated tool-call contracts and execution-trace UI, and built the deterministic browser simulation with Run, Pause and Reset controls.",
      relevance:
        "Illustrates how agentic workflows can be structured and inspected before integrating real models or enterprise tools; the demo makes no live AI model or API calls.",
    },
  },
  {
    id: "enterprise-knowledge-assistant",
    title: "Enterprise Knowledge Assistant",
    category: "GenAI",
    categoryLabel: CATEGORY_LABELS.GenAI,
    type: "interactive-ai",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Miniature enterprise assistant using predefined sample content with selectable knowledge bases, suggested questions, retrieved evidence, grounded responses and source references.",
    technologies: [
      "Enterprise Search",
      "RAG",
      "Knowledge Management",
      "Python",
      "Vector DBs",
    ],
    demoComponent: "enterpriseKnowledgeAssistant",
    architectureId: "ai-rag",
    useCases: [
      "Answering workplace policy, engineering SOP and lessons-learned questions from curated content",
      "Showing retrieved evidence alongside every grounded response",
      "Demonstrating a self-contained assistant pattern without external API dependencies",
    ],
    dataFlowSummary:
      "Curated Knowledge Base → Query Understanding → Evidence Retrieval → Grounded Response Assembly → Source References → Employee Interface",
    caseStudy: {
      problem:
        "Employees need fast, reliable answers from policies and standard operating procedures without guessing which document version is current.",
      solution:
        "A scoped assistant design that searches predefined sample content and returns a grounded response with the supporting evidence passages and source references.",
      contribution:
        "Created the sample knowledge bases, deterministic retrieval logic and evidence-first interface for the self-contained demonstration.",
      relevance:
        "Demonstrates an evidence-first assistant pattern for internal knowledge access; the demo is a browser simulation with fictional sample content.",
    },
  },
  {
    id: "doc-intelligence",
    title: "Intelligent Document Processing & OCR",
    category: "GenAI",
    categoryLabel: CATEGORY_LABELS.GenAI,
    type: "interactive-pipeline",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Document ingestion pipeline transforming fictional sample documents through extraction, OCR, structured field mapping, validation rules and JSON output with an illustrative OCR stage.",
    technologies: [
      "Mistral OCR",
      "LlamaParse",
      "Structured Outputs",
      "Python",
      "Vector DBs",
    ],
    demoComponent: "docPipelineDemo",
    architectureId: "ai-doc",
    useCases: [
      "Illustrative extraction of tables, technical parameters and key-value fields from sample documents",
      "Schema validation and anomaly flagging before downstream ingestion",
      "Understanding how OCR feeds structured data and knowledge-base indexing",
    ],
    dataFlowSummary:
      "Document → Extraction → OCR → Structured Data → Validation → Output (JSON / Knowledge Base)",
    caseStudy: {
      problem:
        "Technical documents arrive as unstructured PDFs and scans, making reliable data capture slow and error-prone.",
      solution:
        "A staged document pipeline that separates extraction, OCR, field mapping, validation and structured output so each stage can be inspected independently.",
      contribution:
        "Defined the pipeline stages, sample documents, extracted field schemas and validation outcomes, and built the step-through browser demonstration.",
      relevance:
        "Shows where document intelligence fits in enterprise data workflows; OCR and extraction are simulated from preloaded sample text and are not connected to an external OCR engine.",
    },
  },
  {
    id: "ai-business-apps",
    title: "AI-assisted Business Applications",
    category: "GenAI",
    categoryLabel: CATEGORY_LABELS.GenAI,
    type: "interactive-ai",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Interactive mini-applications illustrating deterministic, template-based assistance for proposal summarisation, meeting notes to action items and business KPI narratives.",
    technologies: [
      "Generative AI",
      "Prompt Engineering",
      "Structured Outputs",
      "Python",
      "REST APIs",
    ],
    demoComponent: "aiBusinessAppsDemo",
    architectureId: "ai-business",
    useCases: [
      "Summarising an RFP or proposal into structured sections and next steps",
      "Converting meeting notes into owners, decisions and action items",
      "Turning KPI figures into a short, readable business narrative",
    ],
    dataFlowSummary:
      "User Input / Sample Content → Template & Rule Extraction → Structured Output Assembly → Review & Edit by User",
    caseStudy: {
      problem:
        "Many business writing tasks follow repeatable structures that can be standardised with transparent assistance rather than opaque automation.",
      solution:
        "A set of small business mini-applications that show the input, the deterministic processing logic and a structured, editable output with clear disclaimers.",
      contribution:
        "Defined the mini-app scenarios, transparent rule-based extraction logic and structured output formats for the interactive demonstration.",
      relevance:
        "Illustrates practical AI-assisted business patterns that keep the user in control; the demo is template-based and makes no live model or API call.",
    },
  },

  /* ====================================================================== */
  /* C. Business Analytics & Optimisation                                   */
  /* ====================================================================== */
  {
    id: "mmm-roi",
    title: "Marketing Mix Modelling & ROI Platform",
    category: "Analytics",
    categoryLabel: CATEGORY_LABELS.Analytics,
    type: "interactive-analytics",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Illustrative marketing analytics and budget optimisation simulator with configurable channels, saturation response curves, what-if sliders, optimisation scenario and before/after allocation.",
    technologies: [
      "Econometric MMM",
      "Budget Optimisation",
      "React / Vite",
      "Django",
      "LangGraph",
      "Python",
    ],
    demoComponent: "mmmDemo",
    architectureId: "analytics-flow",
    useCases: [
      "Cross-channel media spend exploration across television, digital, search, social, print and custom channels",
      "Interactive what-if budget reallocation to explore marginal returns and blended ROI",
      "Comparing current and optimised allocation scenarios with stated analytical assumptions",
    ],
    dataFlowSummary:
      "Multi-Channel Spend & Sales Data → Feature & Adstock Transform → Econometric MMM Engine → Budget Optimiser → Interactive ROI Simulator",
    caseStudy: {
      problem:
        "Marketing leaders must allocate finite budgets across channels with diminishing returns, where gut-feel reallocation can reduce overall contribution.",
      solution:
        "A transparent, illustrative marketing-mix simulator using saturation response curves and a marginal-roi optimisation scenario, with assumptions stated alongside the outputs.",
      contribution:
        "Defined the synthetic response model, optimisation approach, channel configuration and before/after scenario interface for the interactive demonstration.",
      relevance:
        "Demonstrates quantitative budget exploration and assumption-aware reporting; outputs are synthetic illustrations and not a validated econometric model or client forecast.",
    },
  },
  {
    id: "business-performance",
    title: "Business Performance Analytics",
    category: "Analytics",
    categoryLabel: CATEGORY_LABELS.Analytics,
    type: "interactive-analytics",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Illustrative business performance dashboard with revenue and margin KPIs, quarterly trend view, configurable segment filters and drill-down performance tables using synthetic data.",
    technologies: [
      "Business Intelligence",
      "KPI Analytics",
      "Data Visualisation",
      "Python",
      "SQL",
    ],
    demoComponent: "businessAnalyticsDemo",
    architectureId: "analytics-bi",
    useCases: [
      "Monitoring revenue, margin, orders and cash conversion across illustrative business segments",
      "Comparing actual versus target performance and drilling into segment contributions",
      "Understanding how a semantic KPI layer supports consistent business reporting",
    ],
    dataFlowSummary:
      "Operational & Financial Sources → ETL → Analytical Warehouse → KPI Semantic Layer → Interactive Performance Dashboard & Drill-Down",
    caseStudy: {
      problem:
        "Business performance discussions stall when KPIs are inconsistent across reports and teams cannot drill into what drives a variance.",
      solution:
        "A semantic KPI dashboard pattern with synthetic quarterly data, segment filtering and reconciliation of headline metrics to underlying segment contributions.",
      contribution:
        "Defined the KPI definitions, synthetic dataset, interaction model and visual design for the performance analytics demonstration.",
      relevance:
        "Shows how consistent KPI definitions and drill-downs support management review; all figures are synthetic illustrations.",
    },
  },
  {
    id: "decision-support",
    title: "Interactive Decision Support",
    category: "Analytics",
    categoryLabel: CATEGORY_LABELS.Analytics,
    type: "interactive-analytics",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Transparent multi-criteria decision-support workspace where criteria weights and option scores can be adjusted to see ranking, sensitivity and rationale update live.",
    technologies: [
      "Decision Analysis",
      "Multi-Criteria Scoring",
      "Scenario Planning",
      "ReactJS",
      "Data Visualisation",
    ],
    demoComponent: "decisionSupportDemo",
    architectureId: "analytics-decision",
    useCases: [
      "Structured evaluation of technology or supplier options against weighted criteria",
      "Sensitivity exploration to see how ranking changes with stakeholder priorities",
      "Documenting rationale for shortlisting decisions",
    ],
    dataFlowSummary:
      "Decision Options & Criteria → Normalised Scores → Stakeholder Weights → Weighted Ranking & Sensitivity → Recommendation Rationale",
    caseStudy: {
      problem:
        "Technology and investment decisions often involve competing criteria and stakeholders, making the rationale behind a shortlist hard to explain.",
      solution:
        "An interactive weighted-scoring model that keeps criteria, scores and weights visible so decision sensitivity can be explored transparently.",
      contribution:
        "Designed the scoring model, scenarios, sensitivity interactions and explainability view for the decision-support demonstration.",
      relevance:
        "Supports structured, explainable shortlisting discussions; sample options, scores and weights are illustrative.",
    },
  },

  /* ====================================================================== */
  /* D. Robotics, Embedded Systems & Smart Applications                     */
  /* ====================================================================== */
  {
    id: "smart-classroom",
    title: "Smart Classroom Energy Management",
    category: "STEM",
    categoryLabel: CATEGORY_LABELS.STEM,
    type: "interactive-embedded",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Interactive classroom simulation demonstrating row-wise occupancy-based lighting with simulated entry/exit counting, per-row lights, energy consumption and energy-savings comparison.",
    technologies: [
      "ESP32",
      "Occupancy Sensing",
      "Energy Management",
      "Automation Logic",
      "IoT",
    ],
    demoComponent: "smartClassroomDemo",
    architectureId: "embedded-classroom",
    useCases: [
      "Demonstrating row-wise lighting control driven by occupancy counting",
      "Visualising energy savings compared with an all-lights-on baseline",
      "Teaching sensor-driven automation logic for educational buildings",
    ],
    dataFlowSummary:
      "Entry / Exit Sensors → Occupancy Counter → Row-Wise Occupancy Thresholds → Relay Control Logic → Row Lights → Energy Monitoring",
    caseStudy: {
      problem:
        "Classrooms often keep all lighting circuits on regardless of how many rows are occupied, wasting energy outside fully occupied periods.",
      solution:
        "A row-wise occupancy rule where students fill rows in sequence and each row's light switches on only when that row is occupied, reducing simulated consumption.",
      contribution:
        "Designed the occupancy model, row-wise lighting rules and energy comparison interface, and built the interactive browser simulation for STEM teaching.",
      relevance:
        "Demonstrates practical sensing and automation logic for educational buildings; the simulation is illustrative and not connected to physical hardware.",
    },
  },
  {
    id: "esp32-touch-monitor",
    title: "ESP32-based Touch Monitoring & Alert System",
    category: "STEM",
    categoryLabel: CATEGORY_LABELS.STEM,
    type: "interactive-embedded",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Educational touch-monitoring demonstration with multiple touch zones, Good Touch and Bad Touch classification, OLED-style messages, buzzer indication and simulated mobile alerts.",
    technologies: [
      "ESP32",
      "Capacitive Touch",
      "OLED Display",
      "Buzzer",
      "Embedded Systems",
      "IoT",
    ],
    demoComponent: "esp32TouchDemo",
    architectureId: "embedded-touch",
    useCases: [
      "Teaching good-touch and bad-touch awareness through an interactive electronics scenario",
      "Demonstrating touch-zone classification, buzzer alerts and OLED message states",
      "Showing how embedded alerts can be simulated in a browser without physical hardware",
    ],
    dataFlowSummary:
      "Capacitive Touch Zones → ESP32 Classifier → Good / Bad Touch Decision → OLED Display + Buzzer → Simulated Mobile Notification",
    caseStudy: {
      problem:
        "Child-safety education benefits from tangible technology examples that make good-touch and bad-touch awareness concepts easy to discuss in classrooms.",
      solution:
        "A simulated ESP32 touch-monitoring application with clear zone classification and immediate local alert feedback, backed by a browser-based teaching interface.",
      contribution:
        "Defined the touch-zone taxonomy, classification rules, OLED message content and alert-indicator behaviour for the demonstration.",
      relevance:
        "Supports electronics and safety-awareness education; no physical ESP32 board or mobile notification service is connected.",
    },
  },
  {
    id: "unihiker-clock",
    title: "UNIHIKER K10 Smart Clock",
    category: "STEM",
    categoryLabel: CATEGORY_LABELS.STEM,
    type: "interactive-embedded",
    status: "Interactive Demonstration",
    featured: false,
    summary:
      "Multi-mode educational IoT clock demonstration with a retro analogue clock face, simulated temperature/humidity/light sensors, screen modes, button-based switching and simulated voice commands.",
    technologies: [
      "UNIHIKER K10",
      "Embedded Sensors",
      "OLED Display",
      "Voice Commands",
      "IoT Education",
    ],
    demoComponent: "unihikerClockDemo",
    architectureId: "embedded-clock",
    useCases: [
      "Exploring how sensors, display modes and button input combine in an educational IoT device",
      "Teaching event-driven button handling and display-state management",
      "Introducing simulated voice-command interaction without a live microphone",
    ],
    dataFlowSummary:
      "Onboard Sensors & RTC → Mode State Machine → Display Renderer → Buttons / Simulated Voice Commands → OLED-Style Screen + Buzzer",
    caseStudy: {
      problem:
        "Embedded IoT learning is more engaging when students can see how multiple sensors, display modes and inputs cooperate inside one small device.",
      solution:
        "A browser simulation of a multi-mode smart clock that switches between clock, sensor, message and alarm screens using buttons or simulated voice commands.",
      contribution:
        "Designed the screen-mode state machine, analogue clock rendering and simulated sensor and voice-command interactions for the educational demonstration.",
      relevance:
        "Supports embedded programming and IoT education; the demo is simulated and not connected to a UNIHIKER board or microphone.",
    },
  },
  {
    id: "stem-robotics-lab",
    title: "STEM Robotics & Computational Thinking Lab",
    category: "STEM",
    categoryLabel: CATEGORY_LABELS.STEM,
    type: "interactive-stem",
    status: "Interactive Demonstration",
    featured: true,
    summary:
      "Hands-on educational robotics and sensor demonstrations including a light-following robot, automatic morning and laser alarms, touch-sensor alert logic and computational thinking modules.",
    technologies: [
      "Robotics",
      "Embedded Sensors",
      "Electronics",
      "Python",
      "PictoBlox",
      "Scratch",
      "STEM Education",
    ],
    demoComponent: "stemDemo",
    architectureId: "stem-flow",
    useCases: [
      "Experiential STEM learning through light-following autonomous robot simulations",
      "Interactive laser tripwire alarm and touch-sensor logic demonstrations",
      "Bridging block-based computational thinking (Scratch/PictoBlox) with Python and hardware concepts",
    ],
    dataFlowSummary:
      "LDR / Laser / Touch Sensors → Microcontroller Logic → Threshold & Actuator Rules → Motor Drive / Buzzer / Visual Feedback",
    caseStudy: {
      problem:
        "STEM learners benefit from seeing sensor inputs drive immediate, visible actuator responses before moving on to physical hardware builds.",
      solution:
        "An interactive lab that exposes the sensor-to-logic-to-actuator loop for light following, automatic alarms and touch-triggered alerts.",
      contribution:
        "Designed and delivered hands-on robotics, sensor and computational-thinking learning activities and built the browser-based demonstration lab.",
      relevance:
        "Supports practical electronics, robotics and computational thinking education; the lab is a simulated teaching demonstration.",
    },
  },
];

/* -------------------------------------------------------------------------- */
/* Filter metadata                                                            */
/* -------------------------------------------------------------------------- */

export interface CategoryFilter {
  value: "ALL" | ProjectCategory;
  label: string;
  shortLabel: string;
}

export const CATEGORY_FILTERS: CategoryFilter[] = [
  { value: "ALL", label: `All (${PORTFOLIO_PROJECTS.length})`, shortLabel: "All" },
  { value: "IIoT", label: "Industrial IoT & Smart Manufacturing", shortLabel: "Industrial IoT" },
  { value: "GenAI", label: "AI & Generative AI", shortLabel: "AI & GenAI" },
  { value: "Analytics", label: "Business Analytics & Optimisation", shortLabel: "Analytics" },
  { value: "STEM", label: "Robotics, Embedded & Smart Apps", shortLabel: "Robotics & STEM" },
];

export interface TypeFilter {
  value: "ALL" | ProjectType;
  label: string;
}

export const TYPE_FILTERS: TypeFilter[] = [
  { value: "ALL", label: "All project types" },
  { value: "interactive-dashboard", label: "IIoT Dashboard" },
  { value: "interactive-ai", label: "AI Application" },
  { value: "interactive-pipeline", label: "AI Pipeline" },
  { value: "interactive-analytics", label: "Analytics Simulator" },
  { value: "interactive-embedded", label: "Embedded / IoT Lab" },
  { value: "interactive-stem", label: "STEM Lab" },
];

export interface TechnologyFilter {
  value: string;
  label: string;
  /** Case-insensitive substrings matched against technologies, title and summary. */
  keywords: string[];
}

export const TECHNOLOGY_FILTERS: TechnologyFilter[] = [
  { value: "ALL", label: "All technologies", keywords: [] },
  {
    value: "telemetry",
    label: "Telemetry & SCADA",
    keywords: ["telemetry", "scada", "industrial iot", "iiot", "smart metering", "process sensors"],
  },
  {
    value: "genai",
    label: "Generative AI & RAG",
    keywords: [
      "generative ai",
      "genai",
      "rag",
      "llm",
      "langchain",
      "langgraph",
      "sentence-transformers",
      "faiss",
      "hugging face",
      "vector",
      "prompt",
      "ollama",
      "gemini",
      "openai",
    ],
  },
  {
    value: "analytics",
    label: "Analytics & Optimisation",
    keywords: [
      "analytics",
      "optimisation",
      "econometric",
      "mmm",
      "roi",
      "decision analysis",
      "business intelligence",
      "kpi",
      "scenario planning",
      "data visualisation",
    ],
  },
  {
    value: "embedded",
    label: "Embedded, IoT & Robotics",
    keywords: [
      "esp32",
      "embedded",
      "sensor",
      "microcontroller",
      "electronics",
      "oled",
      "robotics",
      "scratch",
      "pictoblox",
      "unihiker",
      "occupancy",
      "iot",
      "capacitive touch",
      "buzzer",
    ],
  },
  {
    value: "cloud",
    label: "Software & Data Platforms",
    keywords: [
      "python",
      "django",
      "react",
      "vite",
      "javascript",
      "typescript",
      "sql",
      "docker",
      "azure",
      "databricks",
      "fabric",
      "snowflake",
      "redshift",
      "streamlit",
      "rest apis",
    ],
  },
  {
    value: "energy",
    label: "Energy & Sustainability",
    keywords: [
      "energy",
      "solar",
      "inverter",
      "power",
      "pneumatic",
      "irradiance",
      "energy management",
    ],
  },
  {
    value: "maintenance",
    label: "Condition Monitoring & Maintenance",
    keywords: [
      "condition monitoring",
      "predictive maintenance",
      "vibration",
      "health index",
      "oee",
      "maintenance",
      "transformer",
      "compressor",
      "asset utilization",
      "alarm management",
      "fleet telematics",
    ],
  },
];
