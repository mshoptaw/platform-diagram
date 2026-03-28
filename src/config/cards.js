/**
 * cards.js — Architecture Diagram Configuration
 * ════════════════════════════════════════════════════════════════════════════
 * TEMPLATE — this is the primary content file for each engagement.
 *
 * PRINCIPLES:
 *
 *  1. This is the only file you need to edit for card content changes.
 *     Labels, subtitles, phase assignments, and side panel descriptions all live here.
 *
 *  2. Channels, CSM, ITSM, AI Platform, and WDF use the INVENTORY model.
 *     Each card has an `enabled` field. Set enabled: false to hide it completely —
 *     the card won't appear in the diagram at all. Set enabled: true to show it.
 *     Disabled cards stay in the file so they're easy to re-activate for other engagements.
 *
 *  3. SOR (Systems of Record) is AD-HOC — no inventory.
 *     Add or remove objects from the sor array directly for each customer.
 *     These are always rendered (no enabled toggle needed).
 *
 *  4. Lane labels live in PLATFORM_ROWS below — rename a lane here, not in HTML.
 *
 *  5. Side panel detail lives in each card's `detail` field.
 *     Set detail to null for cards that don't need a side panel.
 *
 *  6. DIAGRAM STRUCTURE (two rows share the "Applications" outer label):
 *       Channels → Applications [ CSM row / Service Operations row ] → AI Platform → SOR
 *     The `itsm` row renders inside the Applications zone, below `csm`.
 *     Cards.js controls content; panel-vision.html controls the zone structure.
 *
 *  7. JOURNEYS (at the bottom of this file) define walk-through scenarios.
 *     Each journey is an array of steps — the journey walk tab and flow view
 *     accordions are rendered from this config automatically.
 *
 * WHAT NOT TO EDIT HERE:
 *  Row container structure, connectors, phase legend, WDF sidebar container.
 *  Those live in panel-vision.html and styles.css.
 * ════════════════════════════════════════════════════════════════════════════
 */

// ── PHASE DEFINITIONS ────────────────────────────────────────────────────────
// Single source of truth for phase labels used in the diagram legend,
// filter buttons, and side panel badges.
// TEMPLATE: rename these to match your engagement's terminology
//   e.g. "Wave 0 / Wave 1 / Wave 2" or "Foundation / Phase 1 / Phase 2+"
const PHASES = {
  0: { label: 'Phase 0',  desc: 'Active Now',  legendText: 'Phase 0 — Active Now' },
  1: { label: 'Phase 1',  desc: 'Next',        legendText: 'Phase 1 — Next'       },
  2: { label: 'Phase 2+', desc: 'Future',      legendText: 'Phase 2+ — Future'    },
};

// ── LANE LABELS ─────────────────────────────────────────────────────────────
// Edit these to rename a row without touching HTML.
const PLATFORM_ROWS = {
  channels: { label: 'Channels' },
  csm:      { label: 'Applications' },        // outer label — spans CSM + ITSM rows
  itsm:     { label: 'Service Operations' },   // sub-row label within Applications zone
  platform: { label: 'AI Platform' },
  sor:      { label: 'Systems of Record' },
};

// ── CARD INVENTORY & CONTENT ─────────────────────────────────────────────────
const PLATFORM_CARDS = {

  // ── CCaaS SATELLITE ───────────────────────────────────────────────────────
  // The external telephony/CCaaS platform — shown outside the SN boundary.
  // TEMPLATE: replace label with customer's CCaaS vendor (Genesys, NICE, Avaya, etc.)
  genesys: {
    id: 'genesys',
    label: 'CCaaS Platform',
    type: 'CCaaS',
    sub: 'Telephony infrastructure',
    phase: 0,
    persistent: true,
    detail: {
      name: 'CCaaS Platform',
      desc: 'TEMPLATE: describe the customer\'s CCaaS / telephony infrastructure. What stays in place, what integrates with ServiceNow via CTI.',
      tags: ['CCaaS', 'CTI', 'Telephony'],
      assumed: null
    }
  },

  // ── CHANNELS ROW ──────────────────────────────────────────────────────────
  // TEMPLATE: replace with customer's actual channel mix
  channels: [
    {
      id: 'voice', enabled: true,
      label: 'Voice / IVR', type: 'Channel', sub: 'CTI — CCaaS integration', phase: 0,
      extraClass: 'integration-partner',
      detail: {
        name: 'Voice / IVR',
        desc: 'Voice calls route through the CCaaS platform. ServiceNow connects via CTI — agents work in ServiceNow while calls route through the existing telephony infrastructure.',
        tags: ['Voice', 'CTI', 'IVR routing'],
        assumed: null
      }
    },
    {
      id: 'chat', enabled: true,
      label: 'Chat', type: 'Channel', sub: 'Virtual Agent + live fallback', phase: 1,
      detail: {
        name: 'Chat',
        desc: 'AI-first chat channel — Virtual Agent handles routine queries with fallback to live agents. Conversations thread into cases automatically.',
        tags: ['Virtual Agent', 'Live chat', 'AI-first'],
        assumed: null
      }
    },
    {
      id: 'email', enabled: true,
      label: 'Email', type: 'Channel', sub: 'Case creation + triage', phase: 1,
      detail: {
        name: 'Email',
        desc: 'Inbound email creates and triages cases in ServiceNow. AI classifies and routes to the right queue. Outbound replies threaded to the case.',
        tags: ['Email', 'Case creation', 'AI triage'],
        assumed: null
      }
    },
    {
      id: 'portal', enabled: true,
      label: 'Self-Service Portal', type: 'Channel', sub: 'Customer portal', phase: 1,
      detail: {
        name: 'Self-Service Portal',
        desc: 'Customer-facing portal for self-service: knowledge articles, case submission, status tracking. Reduces inbound volume to voice and email.',
        tags: ['Portal', 'Self-service', 'Knowledge'],
        assumed: null
      }
    },
    // ── Inventory: disabled by default, enable per engagement ──
    { id: 'text',                  enabled: false, label: 'SMS / Messaging',       type: 'Channel', sub: 'Two-way messaging',                phase: 1, detail: { name: 'SMS / Messaging', desc: 'Two-way SMS channel powered by ServiceNow. Customers initiate conversations or receive proactive notifications. AI-first, escalates to agent when needed.', tags: ['Messaging', 'Proactive outbound'], assumed: null } },
    { id: 'social',               enabled: false, label: 'Social',                type: 'Channel', sub: 'Social media channels',             phase: 1, detail: { name: 'Social', desc: 'Social media interactions routed into ServiceNow cases. Decision pending on whether existing social tool stays or ServiceNow native capabilities replace it.', tags: ['Social media', 'Decision pending'], assumed: null } },
    { id: 'mobile',               enabled: false, label: 'Mobile App',            type: 'Channel', sub: 'API layer — Phase 2+',              phase: 2, detail: { name: 'Mobile App', desc: 'ServiceNow APIs exposed to the customer mobile app for self-service actions. The mobile app itself is not replaced — ServiceNow provides the service layer via REST API.', tags: ['REST API', 'Phase 2+', 'Mobile'], assumed: null } },
    { id: 'virtual-agent',        enabled: false, label: 'Virtual Agent',         type: 'Channel', sub: 'AI-powered self-service agent',     phase: 1, detail: { name: 'Virtual Agent', desc: 'ServiceNow Virtual Agent — conversational AI for self-service resolution across any channel. Handles FAQs, case status, and guided flows without human involvement.', tags: ['Virtual Agent', 'Self-service', 'Conversational AI'], assumed: null } },
    { id: 'engagement-messenger', enabled: false, label: 'Engagement Messenger',  type: 'Channel', sub: 'Self-service on 3rd party portals', phase: 2, detail: { name: 'Engagement Messenger', desc: 'ServiceNow Engagement Messenger exposes self-service capabilities to third-party portals and websites without a full portal deployment.', tags: ['Engagement Messenger', '3rd party portals'], assumed: null } },
    { id: '3rd-party-messaging',  enabled: false, label: '3rd Party Messaging',   type: 'Channel', sub: 'WhatsApp, WeChat, etc.',            phase: 2, detail: { name: '3rd Party Messaging', desc: 'Integrate third-party messaging platforms (WhatsApp Business, WeChat, LINE, etc.) as inbound channels into ServiceNow.', tags: ['WhatsApp', 'Messaging', 'Phase 2+'], assumed: null } },
    { id: 'embeddables',          enabled: false, label: 'Embeddables',           type: 'Channel', sub: 'Widgets for external sites',         phase: 2, detail: { name: 'Embeddables', desc: 'ServiceNow embeddable components (chat widget, case forms, status trackers) for any external website or application.', tags: ['Embedded widget', 'Phase 2+'], assumed: null } },
  ],

  // ── CSM APPLICATIONS ROW ──────────────────────────────────────────────────
  // TEMPLATE: replace with customer's ServiceNow application scope
  csm: [
    {
      id: 'csm', enabled: true,
      label: 'CSM', type: 'Application', sub: 'Customer Service Management', phase: 1,
      detail: {
        name: 'Customer Service Management',
        desc: 'Core case management for customer interactions. Unified workspace for agents — cases, accounts, contacts, and entitlements in one view.',
        tags: ['Case management', 'Agent workspace', 'Accounts'],
        assumed: null
      }
    },
    {
      id: 'nowassistcsm', enabled: true,
      label: 'Now Assist for CSM', type: 'Capability', sub: 'Agent assist + summarization', phase: 1,
      detail: {
        name: 'Now Assist for CSM',
        desc: 'AI co-pilot for agents — suggests responses, summarizes cases on transfer, surfaces relevant knowledge articles, and auto-fills case notes.',
        tags: ['Now Assist', 'Agent assist', 'Case summarization'],
        assumed: null
      }
    },
    {
      id: 'agentdesk', enabled: true,
      label: 'Agent Workspace', type: 'Capability', sub: 'Unified agent desktop', phase: 1,
      detail: {
        name: 'Agent Workspace',
        desc: 'ServiceNow becomes the single agent desktop. Connected to telephony via CTI — agents see full context (case history, customer profile, AI suggestions) without switching tools.',
        tags: ['Unified workspace', 'CTI', 'Single pane of glass'],
        assumed: null
      }
    },
    {
      id: 'kb', enabled: true,
      label: 'Knowledge Management', type: 'Foundation', sub: 'Unified KB for agents + AI', phase: 1,
      detail: {
        name: 'Knowledge Management',
        desc: 'Single knowledge base used by both AI agents and human agents. Articles surface contextually during interactions. Customers access via portal.',
        tags: ['Knowledge', 'AI grounding', 'Self-service'],
        assumed: null
      }
    },
    // ── Inventory: disabled by default ──
    { id: 'claims',         enabled: false, label: 'Claims Management',   type: 'Capability',  sub: 'Structured claim workflows',          phase: 1, detail: { name: 'Claims Management', desc: 'Structured claim intake and resolution workflow. Automates eligibility assessment and tracks claims through resolution.', tags: ['Claims', 'Automation'], assumed: null } },
    { id: 'playbooks',      enabled: false, label: 'CSM Playbooks',       type: 'Capability',  sub: 'Guided resolution paths',             phase: 1, detail: { name: 'CSM Playbooks', desc: 'Playbooks guide agents through structured resolution paths for common case types. Combined with Flow Designer for automated orchestration.', tags: ['Playbooks', 'Automation'], assumed: null } },
    { id: 'b2b-b2c-data',   enabled: false, label: 'B2B & B2C Data Model',type: 'Capability', sub: 'External party data + portals',       phase: 2, detail: { name: 'B2B & B2C Data Model', desc: 'Controls what external parties (business accounts, individual customers) can see and do in portal and APIs.', tags: ['B2B', 'B2C', 'Portal'], assumed: null } },
    { id: 'proactive-case',  enabled: false, label: 'Proactive Case',     type: 'Capability',  sub: 'Auto-open cases from events',         phase: 2, detail: { name: 'Proactive Case', desc: 'Automatically creates cases based on system events before a customer calls in. Enables proactive communication for disruptions.', tags: ['Proactive', 'Event-driven'], assumed: null } },
    { id: 'task-intel',      enabled: false, label: 'Task Intelligence',   type: 'Capability',  sub: 'ML-based agent efficiency',           phase: 2, detail: { name: 'Task Intelligence', desc: 'ML trained on historical case data to suggest next actions, auto-populate fields, and predict resolution paths.', tags: ['ML', 'Agent efficiency'], assumed: null } },
    { id: 'fieldservice',    enabled: false, label: 'Field Service Mgmt',  type: 'Capability',  sub: 'Dispatching + work orders',           phase: 2, detail: { name: 'Field Service Management', desc: 'ServiceNow FSM for dispatching operations or maintenance work orders. Relevant when field operations are in scope.', tags: ['FSM', 'Work orders', 'Phase 2+'], assumed: null } },
    { id: 'hrsd',            enabled: false, label: 'HR Service Delivery', type: 'Application', sub: 'Employee-facing services',            phase: 2, detail: { name: 'HR Service Delivery', desc: 'HRSD extends ServiceNow to employee-facing workflows — onboarding, benefits, policy questions. Available on the same platform.', tags: ['HRSD', 'Employee experience', 'Phase 2+'], assumed: null } },
  ],

  // ── ITSM / SERVICE OPERATIONS ROW ─────────────────────────────────────────
  // TEMPLATE: enable if the engagement includes ITSM / ITOM scope.
  // Row is hidden by render.js when all cards are disabled.
  // Two sub-groups: IT Service Management + IT Operations Management
  itsm: [
    // ── IT Service Management ──
    { id: 'incident',             enabled: false, label: 'Incident',                  type: 'Capability', sub: 'IT incident management',        phase: 1, detail: { name: 'Incident', desc: 'ServiceNow Incident Management handles IT service disruptions from detection through resolution. CSM cases can link to incidents when customer impact is caused by a system outage.', tags: ['ITSM', 'Incident'], assumed: null } },
    { id: 'problem',              enabled: false, label: 'Problem',                   type: 'Capability', sub: 'Root cause analysis',            phase: 2, detail: { name: 'Problem', desc: 'Problem Management identifies and eliminates root causes of recurring incidents.', tags: ['ITSM', 'Problem', 'Root cause'], assumed: null } },
    { id: 'change',               enabled: false, label: 'Change',                    type: 'Capability', sub: 'Change control + CAB',           phase: 2, detail: { name: 'Change', desc: 'Change Management governs IT system changes through structured approval workflows (CAB).', tags: ['ITSM', 'Change', 'CAB'], assumed: null } },
    { id: 'request',              enabled: false, label: 'Request',                   type: 'Capability', sub: 'IT service requests',            phase: 2, detail: { name: 'Request', desc: 'Catalog-driven fulfillment of employee IT requests. Complements CSM (customer-facing) with ITSM (employee-facing).', tags: ['ITSM', 'Service catalog'], assumed: null } },
    // ── IT Operations Management ──
    { id: 'cloud-accelerate',     enabled: false, label: 'Cloud Accelerate',          type: 'Capability', sub: 'Cloud operations management',   phase: 2, detail: { name: 'Cloud Accelerate', desc: 'Cloud governance, cost optimization, and resource management across multi-cloud environments.', tags: ['ITOM', 'Cloud', 'FinOps'], assumed: null } },
    { id: 'itom-event',           enabled: false, label: 'Event',                     type: 'Capability', sub: 'IT event management',            phase: 2, detail: { name: 'Event', desc: 'Ingests and correlates IT infrastructure events to surface actionable incidents. Can trigger proactive cases when infrastructure events impact customers.', tags: ['ITOM', 'Event correlation', 'AIOps'], assumed: null } },
    { id: 'discovery',            enabled: false, label: 'Discovery',                 type: 'Capability', sub: 'IT asset + network discovery',   phase: 2, detail: { name: 'Discovery', desc: 'Automatically maps IT assets, applications, and network topology into the CMDB.', tags: ['ITOM', 'CMDB', 'Asset discovery'], assumed: null } },
    { id: 'service-graph-conn',   enabled: false, label: 'Service Graph Connectors',  type: 'Capability', sub: 'CMDB data ingestion',           phase: 2, detail: { name: 'Service Graph Connectors', desc: 'Populate the CMDB with data from third-party tools (AWS, Azure, Kubernetes, etc.) without manual data entry.', tags: ['ITOM', 'CMDB', 'Service Graph'], assumed: null } },
    { id: 'itom-health',          enabled: false, label: 'ITOM Health',               type: 'Capability', sub: 'AIOps + anomaly detection',     phase: 2, detail: { name: 'ITOM Health', desc: 'AIOps to proactively detect infrastructure anomalies before they cause incidents. Event correlation and noise reduction.', tags: ['ITOM', 'AIOps', 'Anomaly detection'], assumed: null } },
  ],

  // ── AI PLATFORM ROW ───────────────────────────────────────────────────────
  // TEMPLATE: adjust for the customer's AI/platform scope
  platform: [
    {
      id: 'ai-genai', enabled: true,
      label: 'GenAI & AI Agents', type: 'Foundation', sub: 'LLM orchestration + agentic runtime', phase: 1,
      detail: {
        name: 'GenAI & AI Agents',
        desc: 'Now Assist platform — LLM routing, prompt management, skill framework. Powers agent assist, virtual agents, and autonomous AI resolution.',
        tags: ['Now Assist', 'LLM', 'AI agents'],
        assumed: null
      }
    },
    {
      id: 'ai-awa', enabled: true,
      label: 'Advanced Work Assignment', type: 'Foundation', sub: 'Skill-based routing', phase: 1,
      detail: {
        name: 'Advanced Work Assignment',
        desc: 'Skill-based and capacity-based routing. Matches cases to the best-qualified available agent based on skills, capacity, and priority.',
        tags: ['AWA', 'Routing', 'Queue management'],
        assumed: null
      }
    },
    {
      id: 'ai-analytics', enabled: true,
      label: 'Analytics & Reporting', type: 'Foundation', sub: 'Dashboards + performance', phase: 1,
      detail: {
        name: 'Analytics & Reporting',
        desc: 'Performance Analytics dashboards, reporting, and KPI tracking across all channels and case types.',
        tags: ['Analytics', 'Dashboards', 'KPIs'],
        assumed: null
      }
    },
    {
      id: 'flow-designer', enabled: true,
      label: 'Flow Designer', type: 'Foundation', sub: 'Workflow orchestration', phase: 0,
      detail: {
        name: 'Flow Designer',
        desc: 'Visual workflow builder for multi-step processes. Orchestrates case routing, approvals, escalations, and integration sequences.',
        tags: ['Workflow', 'No-code', 'Automation'],
        assumed: null
      }
    },
    // ── Inventory: disabled by default ──
    { id: 'ai-slm',          enabled: false, label: 'Service Level Management',   type: 'Foundation', sub: 'SLA tracking + alerts',            phase: 1, detail: { name: 'Service Level Management', desc: 'Defines and enforces SLAs across all case types and channels. Generates alerts and escalations when thresholds are at risk.', tags: ['SLA', 'Escalation', 'Foundation'], assumed: null } },
    { id: 'ai-predictive',   enabled: false, label: 'Predictive Intelligence',    type: 'Foundation', sub: 'ML classification + routing',      phase: 2, detail: { name: 'Predictive Intelligence', desc: 'ML models trained on historical case data to predict category, priority, and resolution path.', tags: ['ML', 'Classification', 'Phase 2+'], assumed: null } },
    { id: 'ai-search',       enabled: false, label: 'AI Search',                  type: 'Foundation', sub: 'Semantic search across platform',   phase: 2, detail: { name: 'AI Search', desc: 'AI-powered semantic search across knowledge articles, cases, and catalog items.', tags: ['Search', 'AI', 'Knowledge', 'Phase 2+'], assumed: null } },
    { id: 'cmdb',            enabled: false, label: 'CMDB',                       type: 'Foundation', sub: 'Configuration management DB',       phase: 2, detail: { name: 'CMDB', desc: 'Configuration Management Database — authoritative inventory of IT assets, services, and relationships.', tags: ['CMDB', 'ITSM', 'Asset management'], assumed: null } },
    { id: 'notifications',   enabled: false, label: 'Notifications',              type: 'Foundation', sub: 'Cross-channel alert delivery',      phase: 1, detail: { name: 'Notifications', desc: 'Platform notification engine delivering alerts and updates across email, SMS, push, and in-portal channels.', tags: ['Notifications', 'Proactive comms'], assumed: null } },
    { id: 'approvals',       enabled: false, label: 'Approvals',                  type: 'Foundation', sub: 'Approval workflows + delegation',   phase: 1, detail: { name: 'Approvals', desc: 'Platform approval engine for multi-level sign-off on cases, changes, and requests.', tags: ['Approvals', 'Workflow'], assumed: null } },
    { id: 'translation',     enabled: false, label: 'Translation & Localization', type: 'Foundation', sub: 'Multi-language support',            phase: 2, detail: { name: 'Translation & Localization', desc: 'Translation and localization framework supporting multi-language deployments.', tags: ['Localization', 'Multi-language', 'Phase 2+'], assumed: null } },
    { id: 'sso',             enabled: false, label: 'IdM / Single Sign-On',       type: 'Foundation', sub: 'Identity + access management',      phase: 1, detail: { name: 'IdM / Single Sign-On', desc: 'Identity management and SSO integration for both agents (enterprise IdP) and customers (external authentication).', tags: ['SSO', 'Identity', 'Authentication'], assumed: null } },
  ],

  // ── SYSTEMS OF RECORD ROW ─────────────────────────────────────────────────
  // AD-HOC: add/remove entries for each customer's external systems.
  // These are outside the platform boundary — they integrate via API, not replaced.
  // TEMPLATE: replace with customer's actual systems of record
  sor: [
    {
      id: 'sor-crm',
      label: 'CRM', type: 'Integrates — API', sub: 'Customer data', phase: 1,
      detail: {
        name: 'CRM',
        desc: 'TEMPLATE: describe the customer\'s CRM system and integration approach — read/write, sync frequency, data model.',
        tags: ['System of Record', 'API', 'Customer data'],
        assumed: 'Vendor TBC'
      }
    },
    {
      id: 'sor-erp',
      label: 'ERP', type: 'Integrates — API', sub: 'Back office operations', phase: 1,
      detail: {
        name: 'ERP',
        desc: 'TEMPLATE: describe the ERP system and integration scope — order management, billing, inventory.',
        tags: ['System of Record', 'API', 'Back office'],
        assumed: 'Vendor TBC'
      }
    },
    {
      id: 'sor-legacy',
      label: 'Legacy System', type: 'Phase 2+ / TBD', sub: 'Scope TBD', phase: 2,
      detail: {
        name: 'Legacy System',
        phaseLabel: 'Phase 2+ — Scope TBD',
        desc: 'TEMPLATE: describe any Phase 2+ integration targets — systems that are in scope but not Phase 1.',
        tags: ['Phase 2+', 'Scope TBD'],
        assumed: 'Integration scope and timing not confirmed'
      }
    },
  ],

  // ── WORKFLOW DATA FABRIC SIDEBAR ──────────────────────────────────────────
  // TEMPLATE: adjust for integration scope
  wdf: [
    {
      id: 'wdf-inthub', enabled: true,
      label: 'IntegrationHub', type: 'Foundation', sub: 'API actions + spokes', phase: 0,
      extraClass: 'wdf-card',
      detail: {
        name: 'IntegrationHub',
        desc: 'API action framework for connecting to external systems. Pre-built spokes for common integrations, custom spokes for proprietary systems.',
        tags: ['IntegrationHub', 'REST', 'Spokes'],
        assumed: null
      }
    },
    { id: 'wdf-docint',      enabled: false, label: 'Document Intelligence', type: 'Foundation', sub: 'Extract data from docs',       phase: 1, extraClass: 'wdf-card', detail: { name: 'Document Intelligence', desc: 'AI-powered document extraction. Parses uploaded documents to extract structured data directly into case fields.', tags: ['Document extraction', 'AI'], assumed: null } },
    { id: 'wdf-zerocopy',   enabled: false, label: 'Zero Copy',             type: 'Foundation', sub: 'Query external data in place', phase: 2, extraClass: 'wdf-card', detail: { name: 'Zero Copy', desc: 'Query data in external systems (Salesforce, Snowflake, etc.) directly without replicating it into ServiceNow.', tags: ['Zero Copy', 'Phase 2+'], assumed: null } },
    { id: 'wdf-rpa',        enabled: false, label: 'RPA Hub',               type: 'Foundation', sub: 'Robotic process automation',    phase: 2, extraClass: 'wdf-card', detail: { name: 'RPA Hub', desc: 'RPA for automating legacy system interactions where APIs are not available.', tags: ['RPA', 'Legacy integration', 'Phase 2+'], assumed: null } },
    { id: 'wdf-stream',     enabled: false, label: 'Stream Connect',        type: 'Foundation', sub: 'Real-time event streaming',     phase: 2, extraClass: 'wdf-card', detail: { name: 'Stream Connect', desc: 'Real-time event streaming integrations (Kafka, AWS Kinesis, etc.) for high-volume operational event ingestion.', tags: ['Streaming', 'Kafka', 'Real-time', 'Phase 2+'], assumed: null } },
    { id: 'wdf-json',       enabled: false, label: 'JSON / Export',         type: 'Foundation', sub: 'Data export + copy patterns',   phase: 2, extraClass: 'wdf-card', detail: { name: 'JSON / Export', desc: 'Data export and JSON copy capabilities for bulk data movement and reporting feeds.', tags: ['Export', 'Data movement', 'Phase 2+'], assumed: null } },
    { id: 'wdf-connectors', enabled: false, label: 'Connectors',            type: 'Foundation', sub: 'Pre-built system connectors',   phase: 1, extraClass: 'wdf-card', detail: { name: 'Connectors', desc: 'Pre-built connectors for common enterprise systems (Salesforce, SAP, Workday, etc.). Accelerates integration setup.', tags: ['Connectors', 'Pre-built integration'], assumed: null } },
  ],

};

// ── JOURNEY DEFINITIONS ─────────────────────────────────────────────────────
// Each journey is a walk-through scenario shown in the Journeys tab and
// as an accordion in the Flow View. Steps reference card IDs to highlight
// in the architecture diagram during the walk.
//
// TEMPLATE: replace with 2-3 customer-specific journeys.
// Each step needs:
//   label   — short step title
//   detail  — narration text for the presenter
//   cards   — array of card IDs to highlight in the diagram
//   human   — (optional) true if this step involves a human agent
const JOURNEYS = {

  support: {
    title: '🎫 "I need help with my account"',
    subtitle: 'Customer support request — from first contact to resolution',
    steps: [
      {
        label: 'Customer contacts via any channel',
        detail: 'Customer reaches out through voice, chat, email, or portal. AI agent responds immediately — no queue wait for routine queries.',
        cards: ['voice', 'chat', 'email', 'portal'],
      },
      {
        label: 'AI authenticates and gathers context',
        detail: 'AI verifies the customer identity, pulls account context from CRM, and determines intent. Most of this happens before a human agent is involved.',
        cards: ['ai-genai', 'sor-crm', 'wdf-inthub'],
      },
      {
        label: 'AI resolves or routes to agent',
        detail: 'If the query is routine, AI resolves directly — status update, knowledge article, or simple action. Complex cases route to a human agent with full context pre-populated.',
        cards: ['csm', 'nowassistcsm', 'kb'],
      },
      {
        label: 'Agent resolves in unified workspace',
        detail: 'Agent sees everything in one screen — case history, customer profile, AI-suggested actions. No tool-switching, no re-asking the customer for context.',
        cards: ['agentdesk', 'nowassistcsm'],
        human: true,
      },
    ],
  },

};
