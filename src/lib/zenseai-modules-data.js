/**
 * ZenseAI Modules Data
 * Structured data for ZenseAI.Data modules organized by use case categories
 */

import { HiDatabase, HiShieldCheck, HiChartBar } from "react-icons/hi";
import { 
  HiCpuChip, 
  HiDocumentCheck, 
  HiArrowDownTray,
  HiMagnifyingGlass,
  HiBolt,
  HiGlobeAlt,
  HiCog6Tooth
} from "react-icons/hi2";
import { MdDataObject, MdPassword } from "react-icons/md";

export const zenseAIModules = {
  "ZenseAI.Data Governance": {
    description: "Ensure data quality and compliance with AI-powered governance solutions",
    modules: [
      {
        id: "metadata-augmentation",
        name: "Autonomous Metadata Augmentation",
        description: "Deploys intelligent agents to scan new and existing datasets, extracting schema details, data relationships, and business context. Generate rich, standardized metadata—complete with definitions, tags, and lineage links. Self learning agents to refine metadata accuracy and relevance",
        videoLink: "/videos/ZenseAI.Data%20%20Metadata%20Augmentation.mp4",
        icon: HiDatabase
      },
      {
        id: "data-structures-agent",
        name: "Data Structures Agent",
        description: "Gen AI enabled advanced data masking, privacy and compliance. Dynamically secure sensitive data with intelligent anonymization.",
        videoLink: "/videos/ZenseAI.Data%20%20Data%20Structures%20Agent.mp4",
        icon: MdPassword
      },
      {
        id: "dq-agent",
        name: "DQ Agent",
        description: "The DQ Agent autonomously creates, manages, and enforces data quality rules throughout the data lifecycle. It moves beyond static rule definitions to implement an adaptive quality framework that evolves with your data. By integrating directly with the Smart Pipeline, the DQ Agent ensures that quality checks are embedded in each medallion layer, preventing bad data from propagating through the system.",
        videoLink: "/videos/ZenseAI.Data%20%20DQ%20Agent.mp4",
        icon: HiDocumentCheck
      }
    ]
  },
  "ZenseAI.Data Engineering": {
    description: "Transform your data ecosystem with autonomous, Gen AI powered agent-driven solutions that streamline the entire data lifecycle",
    modules: [
      {
        id: "connection-manager",
        name: "Connection Manager",
        description: "Place to manage multiple source & target connections centrally. Provides the ability to manage database connections & data sources",
        videoLink: "/videos/ZenseAI.Data%20%20Connection%20Manager.mp4",
        icon: MdDataObject
      },
      {
        id: "smart-pipelines",
        name: "Smart Pipelines",
        description: "The Smart Pipeline leverages the Metadata-Driven Data Ingestion (MDD) framework to automatically generate and optimize data pipelines based on source metadata. The Smart Pipeline implements the medallion architecture pattern across cloud platforms. AI agents automatically determine the appropriate processing for each layer based on data characteristics.",
        videoLink: "/videos/ZenseAI.Data%20%20Smart%20Pipelines.mp4",
        icon: HiArrowDownTray
      },
      {
        id: "pipeline-validator-agent",
        name: "Pipeline Validator Agent",
        description: "Pipeline Validator ensures data integrity throughout the pipeline by performing comprehensive validation between source and target systems. It goes beyond simple row counts to verify that transformations have been applied correctly and data remains consistent. By automating validation processes, it eliminates error-prone manual checks and provides auditable evidence of data accuracy. AI determines the optimal validation approach based on: Data volume and velocity, Criticality of the dataset, Historical error patterns, Transformation complexity.",
        videoLink: "/videos/ZenseAI.Data%20%20Pipeline%20Data%20Validator.mp4",
        icon: HiDocumentCheck
      },
      {
        id: "data-profiler",
        name: "Data Profiler",
        description: "The Data Profiler module delivers comprehensive statistical and semantic analysis of your data assets, providing both technical and business perspectives. Using advanced AI techniques, it goes beyond basic statistics to reveal hidden patterns, relationships, and quality issues that impact business decisions.",
        videoLink: "/videos/ZenseAI.Data%20%20Technical%20Profiling.mp4",
        icon: HiChartBar
      },
      {
        id: "model-iq-agent",
        name: "Model IQ Agent",
        description: "Model IQ agents transform raw data structures into optimized, business-ready data models that support analytics and reporting needs. By understanding both technical schema details and business requirements, these agents bridge the gap between IT capabilities and business outcomes.",
        videoLink: "/videos/ZenseAI.Data%20%20Model%20IQ%20Agent.mp4",
        icon: HiCpuChip
      },
      {
        id: "tech-modernizer",
        name: "Tech Modernizer",
        description: "The Tech Modernizer leverages agentic AI to facilitate seamless migration from legacy systems to modern cloud platforms. By deeply understanding existing code and data structures, it automates the conversion process while preserving business logic and optimizing for cloud-native capabilities.",
        videoLink: "/videos/ZenseAI.Data%20%20Tech%20Modernizer.mp4",
        icon: HiShieldCheck
      },
      {
        id: "knowledge-curation",
        name: "Knowledge Curation",
        description: "The Knowledge Curation module leverages generative AI to transform technical artifacts into comprehensive documentation that captures both explicit and implicit knowledge about data systems. By analyzing code, configurations, and user interactions, it creates living documentation that remains synchronized with the actual implementation.",
        videoLink: "/videos/ZenseAI.Data%20%20Knowledge%20Curation.mp4",
        icon: HiCpuChip
      },
      {
        id:"nfum",
        name:"AI Compliance Sentry Automating FCA Compliance for UK Insurance Comopany on RingCentral",
        description:"A compliance monitoring and Real‑time Agent Assist solution for RingCentral calls, built on the Databricks Lakehouse which ingests call recordings and/or live audio, generates transcripts, redacts PII, and applies an agentic compliance engine that blends deterministic rules with grounded AI to produce evidence‑backed findings and real‑time coaching.",
        videoLink:"/videos/NFMU.mp4",
        icon: HiGlobeAlt
      },
      {
        id:"assurant",
        name:"Provide risk scores for lifestyle claims : Scaling Explainable Fraud Detection for Mobile Insurance Claims on the Databricks Lakehouse",
        description:"Transformed mobile protection fraud detection by moving from static rules to ML-driven risk scoring on the Databricks Lakehouse. Processing over 350,000 claims per month, the solution uses supervised learning, graph-based features, and SHAP explainability to score 100% of claims with transparency and trust.",
        videoLink:"/videos/Assurant.mp4",
        icon: HiBolt
      }
    ]
  },
  "ZenseAI.Data Insights": {
    description: "Unlock intelligent insights from your data with advanced agentic AI analytics",
    modules: [
      {
        id: "auto-data-visualizer",
        name: "Auto Data Visualizer",
        description: "Automatically translates raw data into impactful, dynamic visualizations tailored to the context and audience. Recommends optimal charts and dashboards, enabling instant insights without manual configuration. Understands data distributions, outliers, and relationships to generate interactive dashboards",
        videoLink: "/videos/ZenseAI.Data%20%20Auto%20Data%20Visualizer.mp4",
        icon: HiChartBar
      },
      {
        id: "agentic-ai-data-explorer",
        name: "Agentic AI Data Explorer",
        description: "Interactive data exploration with AI assisted querying and smart data discovery capabilities.",
        videoLink: "/videos/ZenseAI.Data%20%20Data%20Explorer.mp4",
        icon: HiMagnifyingGlass
      },
      {
        id: "report-usage-agent",
        name: "Report Usage Agent",
        description: "Analyzes report consumption patterns. Delivers recommendations for optimization and automates archiving. Identifies underutilized or redundant assets & provides actionable recommendations. Highlights high-value reports & alerts for shifting consumption patterns",
        videoLink: "/videos/ZenseAI.Data%20%20Report%20Usage%20Agent.mp4",
        icon: HiChartBar
      },
      {
        id: "reporting-hub-iq",
        name: "Reporting Hub IQ",
        description: "Orchestrates discovery, management, and distribution of insights. Automates report cataloging, recommendation, and personalization. Proactive alerts and usage insights that fosters collaboration and drives the continuous improvement of reporting assets.",
        videoLink: "/videos/ZenseAI.Data%20%20Reporting%20Hub%20IQ.mp4",
        icon: HiChartBar
      },
      {
        id: "document-explorer",
        name: "Document Explorer",
        description: "AI-powered document analysis and exploration with intelligent content extraction and insights generation.",
        videoLink: "/videos/ZenseAI.Data%20%20Document%20Explorer.mp4",
        icon: HiDatabase
      }
    ]
  },
  "ZenseAI.Data AMS": {
    description: "Application Management Services enhanced with AI capabilities",
    modules: [
      {
        id: "business-user-faq",
        name: "Business User FAQ",
        description: "Business users asking questions to BOT - User FAQ BOT",
        videoLink: "/videos/ZenseAI.Data%20%20User%20FAQ%20Bot.mp4",
        icon: HiCog6Tooth
      },
      {
        id: "productivity-agent-view",
        name: "Productivity (Agent View)",
        description: "Access agent tools including Incident resolution, agent assistant BOT, similarity engine and Knowledge management hub",
        videoLink: "/videos/ZenseAI.Data%20%20Productivity%20Improvement%20(Agent%20View).mp4",
        icon: HiCog6Tooth
      },
      {
        id: "productivity-manager-view",
        name: "Productivity (Manager View)",
        description: "Manager dashboard for monitoring team productivity, tracking incident resolution metrics, and accessing analytics on agent performance and knowledge base effectiveness",
        videoLink: "/videos/ZenseAI.Data%20%20Productivity%20Improvement%20(Manager%20View).mp4",
        icon: HiCog6Tooth
      }
    ]
  }
};

export const getAllModules = () => {
  const allModules = [];
  Object.entries(zenseAIModules).forEach(([category, data]) => {
    data.modules.forEach(module => {
      allModules.push({
        ...module,
        category
      });
    });
  });
  return allModules;
};

export const getModulesByCategory = (category) => {
  if (category === "all") {
    return getAllModules();
  }
  return zenseAIModules[category]?.modules.map(module => ({
    ...module,
    category
  })) || [];
};

export const getCategories = () => {
  return Object.keys(zenseAIModules);
};
