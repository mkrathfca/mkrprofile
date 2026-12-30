/**
 * Professional Knowledge Hub content (V1).
 *
 * These are original knowledge notes written for this portfolio. Dates are
 * the site publication dates for these notes. No paper titles, journals, DOIs,
 * awards or externally published research outputs are claimed here.
 */

export interface KnowledgeSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  /** ISO date (site publication date for this knowledge note). */
  date: string;
  dateLabel: string;
  readMinutes: number;
  summary: string;
  sections: KnowledgeSection[];
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: "practical-applications-of-generative-ai",
    title: "Practical Applications of Generative AI",
    category: "Generative AI",
    date: "2026-01-18",
    dateLabel: "18 Jan 2026",
    readMinutes: 5,
    summary:
      "Where generative AI creates practical value in enterprises — summarisation, knowledge access, content drafting and structured extraction — and how to choose the right level of control.",
    sections: [
      {
        heading: "Start from the task, not the model",
        paragraphs: [
          "Generative AI is most useful when it is attached to a concrete, repeatable task: summarising a long document, drafting a first-pass response, extracting fields from an email, or answering a question from internal guidelines. Starting from the task keeps success measurable and makes it easier to choose between a simple template, a retrieval workflow or a model.",
        ],
        bullets: [
          "Knowledge access: answer questions from approved documents with source references.",
          "Document handling: summarise, classify and extract structure from unstructured inputs.",
          "Drafting assistance: accelerate first drafts while keeping a human reviewer in control.",
          "Conversational interfaces: let users query structured and unstructured data in natural language.",
        ],
      },
      {
        heading: "Design for grounding and review",
        paragraphs: [
          "A practical application should make the boundary between retrieved facts and generated text visible. Grounding answers in retrieved passages, showing sources and keeping a human approval step for high-impact actions are simple patterns that improve trust.",
          "Teams also benefit from clear failure handling: when evidence is missing, the system should say so rather than improvise. That single behaviour prevents many disappointing pilot experiences.",
        ],
      },
      {
        heading: "Keep the architecture simple",
        paragraphs: [
          "Many valuable use cases do not need an autonomous agent. A retrieval pipeline with a strong interface, or a prompt template with structured output validation, is often enough. Add complexity only when the task genuinely requires planning, multiple tools or multi-step reasoning.",
        ],
      },
    ],
  },
  {
    id: "agentic-ai-architecture",
    title: "Agentic AI Architecture",
    category: "Agentic AI",
    date: "2026-03-06",
    dateLabel: "6 Mar 2026",
    readMinutes: 6,
    summary:
      "A practical way to structure agentic AI systems: explicit planner, research, tool, validation and response stages with traceable state and human checkpoints.",
    sections: [
      {
        heading: "Agents are workflows with explicit roles",
        paragraphs: [
          "An agentic system is easiest to reason about when each agent has a narrow role and the hand-offs between them are explicit. A planner decomposes the task, a research stage gathers evidence, tool stages perform bounded actions, a validation stage checks the result, and a final stage assembles the response.",
        ],
        bullets: [
          "Planner: breaks the goal into ordered, checkable steps.",
          "Research / retrieval: gathers facts from approved sources.",
          "Tool execution: calls well-defined functions with typed inputs and outputs.",
          "Validation: checks completeness, consistency and policy constraints.",
          "Final response: produces the answer together with an execution trace.",
        ],
      },
      {
        heading: "State, traces and guardrails",
        paragraphs: [
          "Because agents take multiple steps, observability matters as much as model choice. Every step should record its input, output and decision so that failures can be diagnosed. State transitions should be explicit, and loops should have clear stopping conditions.",
          "Guardrails belong in the orchestration layer: allow-listed tools, bounded retries, schema validation and human approval before irreversible actions. These controls make agent behaviour predictable enough for enterprise use.",
        ],
      },
      {
        heading: "From deterministic simulation to production",
        paragraphs: [
          "Prototyping the workflow with deterministic steps first — as in the browser demonstration — makes the orchestration logic reviewable before any model is connected. Once the flow and contracts are stable, individual steps can be replaced with real models and tools without redesigning the whole pipeline.",
        ],
      },
    ],
  },
  {
    id: "rag-architecture-and-implementation",
    title: "RAG Architecture and Implementation",
    category: "Generative AI",
    date: "2026-02-14",
    dateLabel: "14 Feb 2026",
    readMinutes: 6,
    summary:
      "The retrieval-augmented generation pipeline explained stage by stage, from document extraction and chunking to embeddings, vector retrieval and grounded answers.",
    sections: [
      {
        heading: "The pipeline at a glance",
        paragraphs: [
          "Retrieval-augmented generation connects a language model to a body of documents. The pipeline has two halves: an ingestion path that turns documents into searchable chunks, and a query path that retrieves relevant chunks and gives them to the model as context.",
        ],
        bullets: [
          "Ingestion: document → extraction → chunking → embeddings → vector store.",
          "Query: question → embedding → top-K vector retrieval → context assembly → grounded answer with sources.",
        ],
      },
      {
        heading: "Design choices that matter",
        paragraphs: [
          "Chunking has an outsized effect on answer quality. Chunks should be large enough to contain a complete idea but small enough to keep retrieval precise. Preserving section headings and source metadata in each chunk makes citations and filtering much easier.",
          "Knowledge-base isolation is another practical lever. Keeping separate repositories for policy, engineering and operational content reduces cross-contamination and lets each corpus use appropriate chunk sizes and metadata.",
        ],
      },
      {
        heading: "Evaluate retrieval before generation",
        paragraphs: [
          "If the right passage is not retrieved, no amount of prompting will produce a reliable answer. Evaluating retrieval first — checking that known questions return the expected passages — gives a fast, low-cost signal. Only then does it make sense to tune answer generation and citation formatting.",
        ],
      },
    ],
  },
  {
    id: "industrial-iot-architecture",
    title: "Industrial IoT Architecture",
    category: "Industrial IoT",
    date: "2026-04-11",
    dateLabel: "11 Apr 2026",
    readMinutes: 6,
    summary:
      "A layered reference architecture for industrial telemetry — from sensors and PLCs through edge gateways and time-series storage to analytics and operator dashboards.",
    sections: [
      {
        heading: "From field signals to operational insight",
        paragraphs: [
          "Industrial IoT architectures connect physical equipment to decisions. The field layer acquires readings from sensors and controllers; an edge gateway handles protocol polling, buffering and normalisation; a communication layer transports telemetry securely; and ingestion, storage and analytics turn streams into actionable information.",
        ],
        bullets: [
          "Field layer: sensors, PLCs, meters and equipment controllers.",
          "Edge layer: gateways, protocol adaptation and store-and-forward buffering.",
          "Data layer: ingestion validation, time-series historian and asset metadata.",
          "Analytics layer: thresholds, health indices, OEE and anomaly indicators.",
          "Experience layer: dashboards, alerts and decision-support workflows.",
        ],
      },
      {
        heading: "Reliability starts at the edge",
        paragraphs: [
          "Industrial networks are not always perfect. Buffering at the gateway and tolerating short communication losses keeps data usable. Tag normalisation and quality flags at ingestion prevent unit mix-ups and silent null values from contaminating analytics later.",
          "Equally important is separating current state from history. Dashboards need fast latest-value access, while trend charts and investigations need well-indexed time-series history with bounded retention.",
        ],
      },
      {
        heading: "Start with one asset, design for many",
        paragraphs: [
          "A good approach is to prove the full path on one equipment type, then generalise the asset model, thresholds and alerting pattern. Keeping project configuration in a central registry makes adding the next asset a data exercise rather than a redesign.",
        ],
      },
    ],
  },
  {
    id: "predictive-maintenance-concepts",
    title: "Predictive Maintenance Concepts",
    category: "Industrial IoT",
    date: "2026-05-09",
    dateLabel: "9 May 2026",
    readMinutes: 5,
    summary:
      "Why condition monitoring is a spectrum — from transparent rules and thresholds to learned models — and how to begin with explainable indicators.",
    sections: [
      {
        heading: "Maintenance strategies form a spectrum",
        paragraphs: [
          "Reactive maintenance fixes equipment after failure; preventive maintenance follows fixed intervals; condition-based maintenance acts on measured signals; predictive maintenance forecasts the remaining useful life or probability of failure. Each step requires better data and more modelling maturity.",
        ],
      },
      {
        heading: "Begin with explainable rules",
        paragraphs: [
          "Many early wins come from simple, transparent rules: rising vibration trend, sustained temperature above a limit, increasing current draw under the same load. These rules are easy to validate with maintenance engineers and build trust before any machine-learning model is introduced.",
        ],
        bullets: [
          "Combine more than one signal before raising a critical alert to reduce noise.",
          "Make thresholds visible and versioned, and record why each alert fired.",
          "Track acknowledgement and outcome so rules can be tuned from evidence.",
        ],
      },
      {
        heading: "Know when to move to models",
        paragraphs: [
          "Learned models become worthwhile when there is enough labelled failure history and the cost of false alarms is well understood. Until then, rule-based health indices with clear reasoning usually outperform complex models in both adoption and maintainability.",
        ],
      },
    ],
  },
  {
    id: "energy-monitoring-systems",
    title: "Energy Monitoring Systems",
    category: "Industrial IoT",
    date: "2026-06-20",
    dateLabel: "20 Jun 2026",
    readMinutes: 5,
    summary:
      "What an industrial energy monitoring system measures, how to keep electrical metrics consistent, and how monitoring informs efficiency decisions.",
    sections: [
      {
        heading: "What to measure",
        paragraphs: [
          "An energy monitoring system typically tracks voltage, current, active and apparent power, power factor, frequency, cumulative energy and maximum demand. Feeder-level metering shows where energy is used and which loads drive peak demand.",
        ],
        bullets: [
          "Active power (kW): actual energy transfer rate.",
          "Apparent power (kVA) and power factor: how efficiently current is being used.",
          "Energy (kWh): consumption accumulated over time for billing and benchmarking.",
          "Maximum demand (kW): peak draw that often determines tariff charges.",
        ],
      },
      {
        heading: "Consistency builds confidence",
        paragraphs: [
          "Electrical values should be internally consistent: power factor should match the ratio of active to apparent power, and energy should accumulate consistently from power over time. Consistent synthetic values make a demonstration credible and, more importantly, reflect the checks a real system needs.",
        ],
      },
      {
        heading: "From monitoring to action",
        paragraphs: [
          "Monitoring becomes valuable when it triggers action: voltage imbalance investigation, power-factor correction, shifting loads away from peak windows, or prioritising feeders with abnormal consumption. The dashboard should support that decision rather than just display numbers.",
        ],
      },
    ],
  },
  {
    id: "ai-in-education",
    title: "AI in Education",
    category: "Education",
    date: "2026-07-18",
    dateLabel: "18 Jul 2026",
    readMinutes: 4,
    summary:
      "Practical, responsible ways AI can support teaching and learning — feedback, exploration and teacher productivity — while keeping judgement in human hands.",
    sections: [
      {
        heading: "Augment the teacher, not replace judgement",
        paragraphs: [
          "AI tools are most helpful in education when they reduce routine workload — drafting examples, generating practice variations, summarising material — while teachers retain responsibility for curriculum, assessment and student wellbeing.",
        ],
      },
      {
        heading: "Build AI literacy through doing",
        paragraphs: [
          "Students understand AI better when they build small, inspectable examples: a rule-based classifier, a retrieval assistant over class notes, or a sensor-driven alert. Hands-on work makes concepts like data quality, bias and verification concrete.",
        ],
        bullets: [
          "Discuss where the data came from and what the system cannot know.",
          "Require verification against sources for research tasks.",
          "Pair AI use with reflection on authorship and learning.",
        ],
      },
      {
        heading: "Keep access and equity in view",
        paragraphs: [
          "Not every learner has the same devices or connectivity. Low-bandwidth, browser-based simulations and offline classroom activities can give broader access to AI and IoT concepts than tools that depend on high-end hardware.",
        ],
      },
    ],
  },
  {
    id: "computational-thinking",
    title: "Computational Thinking",
    category: "Education",
    date: "2026-08-22",
    dateLabel: "22 Aug 2026",
    readMinutes: 4,
    summary:
      "Decomposition, pattern recognition, abstraction and algorithms — and why sensor-driven student projects make these ideas tangible.",
    sections: [
      {
        heading: "The core practices",
        paragraphs: [
          "Computational thinking is a way of framing problems so that a person or machine can work on them systematically. Decomposition breaks a problem into manageable parts; pattern recognition looks for regularities; abstraction focuses on what matters; algorithmic design expresses a solution as clear steps.",
        ],
      },
      {
        heading: "Make it tangible with sensors and robots",
        paragraphs: [
          "A light-following robot is a compact example of the full loop: read a sensor, compare with a threshold, decide, and drive motors. Students can trace each computational-thinking practice in a system they can see, then extend it with their own rules.",
        ],
        bullets: [
          "Decompose: sensing, decision, motion.",
          "Pattern: brighter light on one side means turn toward it.",
          "Abstraction: a threshold value hides raw sensor complexity.",
          "Algorithm: the ordered steps repeated in the control loop.",
        ],
      },
      {
        heading: "From blocks to text",
        paragraphs: [
          "Block-based environments such as Scratch and PictoBlox let beginners focus on logic without syntax friction. Moving to Python or C++ later is easier when learners already understand control flow, state and input/output from working projects.",
        ],
      },
    ],
  },
  {
    id: "robotics-and-embedded-systems",
    title: "Robotics and Embedded Systems",
    category: "Embedded Systems",
    date: "2026-09-19",
    dateLabel: "19 Sep 2026",
    readMinutes: 5,
    summary:
      "A practical introduction to embedded systems for robotics learners — inputs, processing, outputs, timing and the discipline of working within constraints.",
    sections: [
      {
        heading: "Inputs, processing, outputs",
        paragraphs: [
          "An embedded system repeatedly reads inputs, makes a decision and drives outputs under timing and resource constraints. Touch sensors, light sensors, distance sensors and buttons are common inputs; motors, buzzers, relays and small displays are common outputs.",
        ],
      },
      {
        heading: "Design habits that scale",
        paragraphs: [
          "Reliable embedded behaviour comes from simple habits: separate sensing from decision logic, define clear thresholds, avoid blocking delays where responsiveness matters, and give every output a safe default state.",
        ],
        bullets: [
          "Use non-blocking timing so multiple inputs stay responsive.",
          "Keep alert patterns distinct and purposeful — avoid alarm fatigue.",
          "Test each input and output independently before combining them.",
          "Document pin mappings and power requirements for repeatable builds.",
        ],
      },
      {
        heading: "Simulation before hardware",
        paragraphs: [
          "Simulating behaviour in a browser — like the touch-monitoring, smart clock and classroom lighting demonstrations here — lets learners test logic before connecting hardware. It also provides a safe environment to discuss edge cases and safety rules.",
        ],
      },
    ],
  },
  {
    id: "full-stack-ai-application-development",
    title: "Full-stack AI Application Development",
    category: "Engineering",
    date: "2026-10-17",
    dateLabel: "17 Oct 2026",
    readMinutes: 6,
    summary:
      "How frontend, backend, data and orchestration layers fit together in practical AI applications — and why observability and clean boundaries matter more than framework choice.",
    sections: [
      {
        heading: "Layered, boring architecture wins",
        paragraphs: [
          "A practical AI application separates concerns: an interface for interaction, an API layer for validation and authorisation, a workflow layer for orchestration, a retrieval/data layer for grounding, and an integration layer for external services. Clear boundaries make each part testable and replaceable as models and tools change.",
        ],
        bullets: [
          "Frontend: clear states for loading, streaming, errors and sources.",
          "Backend: request validation, rate limits, logging and secrets management.",
          "Orchestration: deterministic steps with explicit retries and fallbacks.",
          "Data: versioned documents, indexes and evaluation sets.",
        ],
      },
      {
        heading: "Treat prompts, models and tools as configuration",
        paragraphs: [
          "Prompts, model endpoints and tool definitions change faster than application code. Keeping them in versioned configuration — rather than scattered through components — makes experiments safe and rollbacks straightforward.",
        ],
      },
      {
        heading: "Instrument from day one",
        paragraphs: [
          "Log inputs, retrieved sources, tool calls, outputs and latency for every request so problems can be diagnosed from evidence. A simple evaluation set of representative tasks catches regressions far earlier than manual spot checks.",
        ],
      },
    ],
  },
];

export const KNOWLEDGE_CATEGORIES = Array.from(
  new Set(KNOWLEDGE_ARTICLES.map((article) => article.category)),
);

/**
 * Verified public research profile. Individual paper titles, journals, DOIs and
 * awards are intentionally NOT listed in this portfolio — only the public
 * Google Scholar profile is linked. Add approved outputs here only when they
 * have been explicitly cleared for public listing.
 */
export const APPROVED_PUBLICATIONS_NOTE =
  "Only approved public research outputs are listed on this portfolio. Peer-reviewed publications, citations and h-index can be reviewed on the verified Google Scholar profile below. Individual paper records, DOIs and awards are intentionally not reproduced here unless explicitly approved for public listing.";
