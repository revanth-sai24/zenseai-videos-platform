// import {
//   HiDatabase,
//   HiChartBar,
//   HiShieldCheck,
//   HiGlobeAlt,
//   HiPlus,
//   HiLockClosed,
//   HiSquares2X2,
//   HiEye,
// } from "react-icons/hi";
// import {
//   HiArchiveBox,
//   HiListBullet,
//   HiMagnifyingGlass,
//   HiArrowDownTray,
//   HiArrowUpTray,
//   HiBolt,
//   HiCalendarDays,
//   HiCog6Tooth,
//   HiCpuChip,
//   HiDocumentCheck,
//   HiExclamationTriangle,
//   HiHome,
// } from "react-icons/hi2";
// import { MdDataObject } from "react-icons/md";
// import { MdPassword } from "react-icons/md";
// import { MdDataset } from "react-icons/md";
// import DataModelingIcon from "@/components/icons/DataModelingIcon";

// export const featureConfig = {
//   //     "home": {
//   //     slug: "",
//   //     title: "Home",
//   //     description: "",
//   //     badge: "",
//   //     icon: HiHome,
//   //     routes: [
//   //         { path: "/", name: "Overview", icon: HiEye },

//   //     ]
//   // },
//   "connection-manager": {
//     slug: "connection-manager",
//     title: "Connection Manager",
//     description:
//       "Unified interface for managing data source connections with GenAI-driven metadata insights. Simplifies connectivity and enhances visibility using intelligent automation.",
//     badge: "Core",
//     icon: MdDataObject,
//     routes: [{ path: "", name: "Overview", icon: HiEye }],
//   },
//   "source-metadata": {
//     slug: "source-metadata",
//     title: "Collect Source Metadata",
//     description:
//       "GenAI-powered automation for collecting and managing source system metadata. Delivers intelligent profiling and metadata discovery at scale.",
//     badge: "Metadata",
//     icon: HiDatabase,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/collection", name: "Auto Collection", icon: HiArrowDownTray },
//       { path: "/schema", name: "Schema Discovery", icon: HiMagnifyingGlass },
//       { path: "/lineage", name: "Data Lineage", icon: HiGlobeAlt },
//     ],
//   },
//   "data-ingestion": {
//     slug: "data-ingestion",
//     title: "Data Ingestion",
//     description: "Real-time data ingestion enhanced by GenAI for smart pipeline orchestration. Enables adaptive, efficient streaming and transformation workflows.",
//     badge: "Ingestion",
//     icon: HiArrowDownTray,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/streams", name: "Data Streams", icon: HiArrowDownTray },
//       { path: "/batch", name: "Batch Processing", icon: HiArrowUpTray },
//       { path: "/monitoring", name: "Ingestion Monitoring", icon: HiCpuChip },
//     ],
//   },
//   "data-masking": {
//     slug: "data-masking",
//     title: "Data Masking",
//     description:
//       "GenAI-enabled frameworks for advanced data privacy, masking, and compliance. Dynamically secures sensitive data with intelligent anonymization.",
//     badge: "Security",
//     icon: MdPassword,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/policies", name: "Masking Policies", icon: HiLockClosed },
//       { path: "/rules", name: "Security Rules", icon: HiShieldCheck },
//       { path: "/compliance", name: "Compliance", icon: HiDocumentCheck },
//     ],
//   },
//   "data-profiling": {
//     slug: "data-profiling",
//     title: "Data Profiling",
//     description:
//       "GenAI-powered profiling for intelligent data discovery and deep analysis. Automates metadata insights and statistical evaluations at scale.",
//     badge: "Analytics",
//     icon: HiChartBar,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/profiles", name: "Data Profiles", icon: HiChartBar },
//       { path: "/statistics", name: "Statistics", icon: HiCpuChip },
//       {
//         path: "/anomalies",
//         name: "Anomaly Detection",
//         icon: HiExclamationTriangle,
//       },
//     ],
//   },
//   "data-quality": {
//     slug: "data-quality",
//     title: "Data Quality",
//     description:
//       "Enhance ETL workflows using GenAI-driven data quality validation and repair. Visual tools combined with smart automation for clean, reliable data.",
//     badge: "ETL",
//     icon: HiBolt,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/pipelines", name: "ETL Pipelines", icon: HiBolt },
//       { path: "/transformations", name: "Transformations", icon: HiCog6Tooth },
//       { path: "/monitoring", name: "Pipeline Monitoring", icon: HiCpuChip },
//     ],
//   },
//   "data-validation": {
//     slug: "data-validation",
//     title: "Data Validation",
//     description: "GenAI-enabled validation frameworks for continuous data quality assurance. Performs intelligent rule checks and anomaly detection with precision.",
//     badge: "Quality",
//     icon: HiDocumentCheck,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/rules", name: "Validation Rules", icon: HiListBullet },
//       { path: "/tests", name: "Quality Tests", icon: HiDocumentCheck },
//       { path: "/reports", name: "Reports", icon: HiChartBar },
//     ],
//   },
//   "data-modeling": {
//     slug: "data-modeling",
//     title: "Data Modeling",
//     description: "GenAI-assisted data modeling for faster schema design and optimization. Automates structure mapping and enhances model consistency.",
//     badge: "Modeling",
//     icon: DataModelingIcon,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/models", name: "Data Models", icon: HiDatabase },
//       { path: "/schema", name: "Schema Design", icon: HiListBullet },
//       {
//         path: "/relationships",
//         name: "Entity Relationships",
//         icon: HiGlobeAlt,
//       },
//     ],
//   },
//   "data-archival": {
//     slug: "data-archival",
//     title: "Data Archival",
//     description: "GenAI-powered automation for data lifecycle and archival policies. Ensures smart retention, compliance, and storage efficiency.",
//     badge: "Governance",
//     icon: HiArchiveBox,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/policies", name: "Lifecycle Policies", icon: HiCalendarDays },
//       { path: "/archive", name: "Archive Management", icon: HiArchiveBox },
//       { path: "/retention", name: "Retention Rules", icon: HiShieldCheck },
//     ],
//   },

//   "data-migration": {
//     slug: "data-migration",
//     title: "Data Migration",
//     description: "Seamless data migration tools that leverage GenAI for intelligent mapping and validation. Ensure zero-downtime deployments with adaptive, AI-assisted workflows.",
//     badge: "Migration",
//     icon: HiGlobeAlt,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/projects", name: "Migration Projects", icon: HiListBullet },
//       { path: "/mapping", name: "Schema Mapping", icon: HiGlobeAlt },
//       {
//         path: "/validation",
//         name: "Migration Validation",
//         icon: HiDocumentCheck,
//       },
//     ],
//   },
//   "data-transformation": {
//     slug: "data-transformation",
//     title: "Data Transformation",
//     description: "Advanced data transformation and enrichment powered by GenAI-driven logic. Automates contextual mapping, cleansing, and formatting of complex datasets.",
//     badge: "Transformation",
//     icon: HiCog6Tooth,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/rules", name: "Transform Rules", icon: HiCog6Tooth },
//       { path: "/enrichment", name: "Data Enrichment", icon: HiPlus },
//       {
//         path: "/validation",
//         name: "Transform Validation",
//         icon: HiDocumentCheck,
//       },
//     ],
//   },
//   "knowledge-curation": {
//     slug: "knowledge-curation",
//     title: "Knowledge Curation",
//     description:
//       "Intelligent data curation and knowledge management enhanced by GenAI insights. Enables dynamic organization, tagging, and retrieval of enterprise content.",
//     badge: "Curation",
//     icon: HiCpuChip,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       { path: "/knowledge-base", name: "Knowledge Base", icon: HiCpuChip },
//       { path: "/ai-insights", name: "AI Insights", icon: HiEye },
//       { path: "/recommendations", name: "Recommendations", icon: HiListBullet },
//     ],
//   },
//   "tech-modernization": {
//     slug: "tech-modernization",
//     title: "Tech Modernization",
//     description:
//       "Modernize your technology stack with GenAI-enhanced solutions for efficiency and agility. Upgrade legacy systems through intelligent automation and scalable architecture.",
//     badge: "Modernization",
//     icon: HiShieldCheck,
//     routes: [
//       { path: "", name: "Overview", icon: HiEye },
//       {
//         path: "/assessment",
//         name: "System Assessment",
//         icon: HiMagnifyingGlass,
//       },
//       { path: "/roadmap", name: "Modernization Roadmap", icon: HiCalendarDays },
//       { path: "/migration", name: "Technology Migration", icon: HiArrowUpTray },
//     ],
//   },
// };


import {
  HiDatabase,
  HiChartBar,
  HiShieldCheck,
  HiGlobeAlt,
  HiPlus,
  HiLockClosed,
  HiSquares2X2,
  HiEye,
} from "react-icons/hi";
import {
  HiArchiveBox,
  HiListBullet,
  HiMagnifyingGlass,
  HiArrowDownTray,
  HiArrowUpTray,
  HiBolt,
  HiCalendarDays,
  HiCog6Tooth,
  HiCpuChip,
  HiDocumentCheck,
  HiExclamationTriangle,
  HiHome,
  HiSparkles, // <-- Added for Synthetic Data Generator icon
} from "react-icons/hi2";
import { MdDataObject } from "react-icons/md";
import { MdPassword } from "react-icons/md";
import { MdDataset } from "react-icons/md";
import DataModelingIcon from "@/components/icons/DataModelingIcon";

export const featureConfig = {

  "connection-manager": {
    slug: "connection-manager",
    title: "Connection Manager",
    description:
      "Manage multiple source & target connections centrally.",
    badge: "Core",
    icon: MdDataObject,
    routes: [{ path: "", name: "Overview", icon: HiEye }],
  },

  // "source-metadata": {
  //   slug: "collect-source-metadata",
  //   title: "Metadata Sentinel",
  //   description:
  //     "GenAI delivered metadata collection, discovery and delivery at scale.",
  //   badge: "Metadata",
  //   icon: HiDatabase,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/collection", name: "Auto Collection", icon: HiArrowDownTray },
  //     { path: "/schema", name: "Schema Discovery", icon: HiMagnifyingGlass },
  //     { path: "/lineage", name: "Data Lineage", icon: HiGlobeAlt },
  //   ],
  // },

  "data-ingestion": {
    slug: "data-ingestion",
    title: "Smart Pipelines",
    description: "Smart Pipeline orchestration enhanced by GenAI . Enable adaptive, efficient streaming workflows.",
    badge: "Ingestion",
    icon: HiArrowDownTray,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/streams", name: "Data Streams", icon: HiArrowDownTray },
      { path: "/batch", name: "Batch Processing", icon: HiArrowUpTray },
      { path: "/monitoring", name: "Ingestion Monitoring", icon: HiCpuChip },
    ],
  },
  "data-validation": {
    slug: "data-validation",
    title: "Pipeline Validator Agent",
    description: "Automated Data Validation ensuring data completeness and accuracy.",
    badge: "Quality",
    icon: HiDocumentCheck,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/rules", name: "Validation Rules", icon: HiListBullet },
      { path: "/tests", name: "Quality Tests", icon: HiDocumentCheck },
      { path: "/reports", name: "Reports", icon: HiChartBar },
    ],
  },

  // "data-masking": {
  //   slug: "data-masking",
  //   title: "Mask Agent",
  //   description:
  //     "GenAI enabled advanced data masking, privacy, and compliance. Dynamically secure sensitive data with intelligent anonymization.",
  //   badge: "Security",
  //   icon: MdPassword,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/policies", name: "Masking Policies", icon: HiLockClosed },
  //     { path: "/rules", name: "Security Rules", icon: HiShieldCheck },
  //     { path: "/compliance", name: "Compliance", icon: HiDocumentCheck },
  //   ],
  // },

  "data-profiling": {
    slug: "data-profiling",
    title: "Data Profiling",
    description:
      "Automate Intelligent data exploration & insights powered by GenAI . Help in anomaly detection.",
    badge: "Analytics",
    icon: HiChartBar,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/profiles", name: "Data Profiles", icon: HiChartBar },
      { path: "/statistics", name: "Statistics", icon: HiCpuChip },
      {
        path: "/anomalies",
        name: "Anomaly Detection",
        icon: HiExclamationTriangle,
      },
    ],
  },
  // "data-quality": {
  //   slug: "data-quality",
  //   title: "DQ Agent",
  //   description:
  //     "Improve data quality by GenAI driven data validation rules. Visual tools combined with smart automation for clean, reliable data.",
  //   badge: "ETL",
  //   icon: HiBolt,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/pipelines", name: "ETL Pipelines", icon: HiBolt },
  //     { path: "/transformations", name: "Transformations", icon: HiCog6Tooth },
  //     { path: "/monitoring", name: "Pipeline Monitoring", icon: HiCpuChip },
  //   ],
  // },

  "data-modeling": {
    slug: "data-modeling",
    title: "Model IQ Agent",
    description: "GenAI assisted data modelling for faster schema design and optimization.",
    badge: "Modeling",
    icon: DataModelingIcon,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/models", name: "Data Models", icon: HiDatabase },
      { path: "/schema", name: "Schema Design", icon: HiListBullet },
      {
        path: "/relationships",
        name: "Entity Relationships",
        icon: HiGlobeAlt,
      },
    ],
  },

  "synthetic-data-generator": {
    slug: "synthetic-data-generator",
    title: "Synthetic Data Generator",
    description: "Advanced synthetic data generation tools for privacy-safe testing, ML, and analytics. Includes customizable data patterns and AI-driven data synthesis.",
    badge: "Synthetic",
    icon: HiSparkles,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
    ],
  },

  "tech-modernization": {
    slug: "tech-modernization",
    title: "Tech Modernization",
    description:
      "Modernize your technology stack with GenAI enhanced solutions for efficiency and agility. Upgrade legacy systems through intelligent automation and scalable architecture.",
    badge: "Modernization",
    icon: HiShieldCheck,
    routes: [],
  },

  "knowledge-curation": {
    slug: "knowledge-curation",
    title: "Knowledge Curation",
    description:
      "Intelligent data curation and knowledge management enhanced by GenAI insights. Enables dynamic organization, tagging, and retrieval of enterprise content.",
    badge: "Curation",
    icon: HiCpuChip,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/knowledge-base", name: "Knowledge Base", icon: HiCpuChip },
      { path: "/ai-insights", name: "AI Insights", icon: HiEye },
      { path: "/recommendations", name: "Recommendations", icon: HiListBullet },
    ],
  },

  "data-reconciliation": {
    slug: "data-reconciliation",
    title: "Data Reconciliation",
    description:
      "Automated data reconciliation powered by GenAI for ensuring data consistency across systems. Provides intelligent matching, discrepancy detection, and resolution workflows.",
    badge: "Reconciliation",
    icon: MdDataset,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/data-reconciliation", name: "Data Reconciliation", icon: MdDataset },
      { path: "/ai-insights", name: "AI Insights", icon: HiEye },
      { path: "/recommendations", name: "Recommendations", icon: HiListBullet },
    ],
  },

  // "data-migration": {
  //   slug: "data-migration",
  //   title: "History Flow Agent",
  //   description: "Seamless data migration tools that leverage GenAI for intelligent mapping and validation. Ensure zero-downtime deployments with adaptive, AI-assisted workflows.",
  //   badge: "Migration",
  //   icon: HiGlobeAlt,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/projects", name: "Migration Projects", icon: HiListBullet },
  //     { path: "/mapping", name: "Schema Mapping", icon: HiGlobeAlt },
  //     {
  //       path: "/validation",
  //       name: "Migration Validation",
  //       icon: HiDocumentCheck,
  //     },
  //   ],
  // },

   "History-flow-agent": {
    slug: "History-flow-agent",
    title: "History Flow Agent",
    description: "Seamless data migration tools that leverage GenAI for intelligent mapping and validation. Ensure zero-downtime deployments with adaptive, AI-assisted workflows.",
    badge: "Migration",
    icon: HiGlobeAlt,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/projects", name: "Migration Projects", icon: HiListBullet },
      { path: "/mapping", name: "Schema Mapping", icon: HiGlobeAlt },
      {
        path: "/validation",
        name: "Migration Validation",
        icon: HiDocumentCheck,
      },
    ],
  },

  "data-transformation": {
    slug: "data-transformation",
    title: "Data Transformation",
    description: "Advanced data transformation and enrichment powered by GenAI driven logic. Automates contextual mapping, cleansing, and formatting of complex datasets.",
    badge: "Transformation",
    icon: HiCog6Tooth,
    disabled: true,
    routes: [
      { path: "", name: "Overview", icon: HiEye },
      { path: "/rules", name: "Transform Rules", icon: HiCog6Tooth },
      { path: "/enrichment", name: "Data Enrichment", icon: HiPlus },
      {
        path: "/validation",
        name: "Transform Validation",
        icon: HiDocumentCheck,
      },
    ],
  },

  // "data-archival": {
  //   slug: "data-archival",
  //   title: "Archive Agent",
  //   description: "GenAI - powered automation for data lifecycle and archival policies. Ensures smart retention, compliance, and storage efficiency.",
  //   badge: "Governance",
  //   icon: HiArchiveBox,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/policies", name: "Lifecycle Policies", icon: HiCalendarDays },
  //     { path: "/archive", name: "Archive Management", icon: HiArchiveBox },
  //     { path: "/retention", name: "Retention Rules", icon: HiShieldCheck },
  //   ],
  // },


  // "data-secure-iq": {
  //   slug: "data-secure-iq",
  //   title: "Data Secure IQ",
  //   description: "GenAI powered security and access control for enterprise data assets.",
  //   badge: "Security",
  //   icon: HiShieldCheck,
  //   routes: [
  //     { path: "", name: "Overview", icon: HiEye },
  //     { path: "/policies", name: "Security Policies", icon: HiLockClosed },
  //     { path: "/monitoring", name: "Security Monitoring", icon: HiCpuChip },
  //   ],
  // },

}
