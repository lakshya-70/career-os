export type ActivityStyle =
  | "build"
  | "analyze"
  | "design"
  | "operate"
  | "product"
  | "secure";

export type ProjectSeed = {
  title: string;
  description: string;
  tech: string[];
  outcomes: string[];
};

export type RoleFamily = {
  id: string;
  label: string;
  keywords: string[];
  must: string[];
  should: string[];
  can: string[];
  activityStyle: ActivityStyle;
  projects: {
    Beginner: ProjectSeed;
    Intermediate: ProjectSeed;
    Advanced: ProjectSeed;
  };
};

export const ROLE_FAMILIES: RoleFamily[] = [
  {
    id: "fullstack",
    label: "Full Stack Developer",
    keywords: ["full stack", "fullstack", "full-stack", "software engineer", "software developer", "web developer", "sde"],
    must: ["JavaScript", "TypeScript", "React", "Node.js", "PostgreSQL", "REST APIs"],
    should: ["Next.js", "Tailwind CSS", "Authentication", "Docker", "Testing", "System Design"],
    can: ["GraphQL", "Redis", "CI/CD", "AWS", "WebSockets"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "Personal Task Manager",
        description:
          "Build a full-stack task manager with authentication, CRUD operations and a clean dashboard. Deploy it publicly and write a short README.",
        tech: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
        outcomes: ["End-to-end CRUD", "Auth flow", "Production deployment"],
      },
      Intermediate: {
        title: "SaaS Booking Platform",
        description:
          "Create a multi-user booking product with roles, email notifications, availability rules and a paid-plan mock checkout.",
        tech: ["Next.js", "PostgreSQL", "Stripe (test mode)", "Supabase Auth"],
        outcomes: ["Role-based access", "Payments integration", "Email workflows"],
      },
      Advanced: {
        title: "Real-time Collaboration Workspace",
        description:
          "Ship a collaborative document workspace with presence, live cursors, version history and horizontal scaling notes.",
        tech: ["Next.js", "WebSockets", "Redis", "PostgreSQL", "Docker"],
        outcomes: ["Real-time architecture", "Caching strategy", "Load testing report"],
      },
    },
  },
  {
    id: "frontend",
    label: "Frontend Developer",
    keywords: ["frontend", "front-end", "front end", "react developer", "ui developer"],
    must: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Git"],
    should: ["Next.js", "Tailwind CSS", "REST APIs", "Jest", "Accessibility", "Responsive Design"],
    can: ["Redux", "GraphQL", "Performance Optimization", "Storybook", "Web Animations"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "Responsive Portfolio Site",
        description:
          "Design and build a multi-section personal portfolio with responsive layouts, accessible navigation and a deployed live URL.",
        tech: ["HTML", "CSS", "JavaScript"],
        outcomes: ["Responsive layout", "Semantic HTML", "Live deployment"],
      },
      Intermediate: {
        title: "Movie Discovery App",
        description:
          "Build a React app that consumes a public movie API with search, filters, pagination, loading skeletons and error states.",
        tech: ["React", "TypeScript", "Tailwind CSS", "Public API"],
        outcomes: ["API integration", "State management", "UX edge cases"],
      },
      Advanced: {
        title: "Design System + Analytics Dashboard",
        description:
          "Create a reusable component library with tokens, docs and tests, then power a data-heavy dashboard with charts and filters.",
        tech: ["Next.js", "TypeScript", "Tailwind CSS", "Storybook", "Playwright"],
        outcomes: ["Component API design", "Accessibility audit", "Test coverage"],
      },
    },
  },
  {
    id: "backend",
    label: "Backend Developer",
    keywords: ["backend", "back-end", "back end", "api developer", "server developer", "node developer", "java developer", "python developer"],
    must: ["Node.js", "REST APIs", "PostgreSQL", "Git", "Authentication", "Error Handling"],
    should: ["Express", "Redis", "Docker", "System Design", "Testing", "SQL"],
    can: ["GraphQL", "Microservices", "Message Queues", "gRPC", "Kubernetes"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "URL Shortener API",
        description:
          "Build a documented REST API that creates short links, tracks click counts and validates input with clear error responses.",
        tech: ["Node.js", "Express", "PostgreSQL"],
        outcomes: ["API design", "Validation", "Rate limiting"],
      },
      Intermediate: {
        title: "Multi-tenant Notes API",
        description:
          "Add authentication, workspaces, role permissions and background jobs for exports to a notes API, then load-test it.",
        tech: ["Node.js", "PostgreSQL", "Redis", "Docker"],
        outcomes: ["Auth & authorization", "Background jobs", "Load test results"],
      },
      Advanced: {
        title: "Event-driven Order Service",
        description:
          "Design an order service with idempotency, an outbox pattern, queue consumers and observability dashboards.",
        tech: ["Node.js", "PostgreSQL", "Redis", "Docker", "OpenTelemetry"],
        outcomes: ["Event-driven design", "Failure handling", "Monitoring"],
      },
    },
  },
  {
    id: "data-analyst",
    label: "Data Analyst",
    keywords: ["data analyst", "business analyst", "analytics", "bi analyst", "data analytics", "mis"],
    must: ["SQL", "Excel", "Data Visualization", "Statistics", "Python", "Data Cleaning"],
    should: ["Power BI", "Tableau", "Pandas", "A/B Testing", "Dashboarding", "Business Communication"],
    can: ["dbt", "Snowflake", "Airflow", "Predictive Modeling"],
    activityStyle: "analyze",
    projects: {
      Beginner: {
        title: "Sales Performance Dashboard",
        description:
          "Clean a messy sales dataset with SQL and publish an interactive dashboard highlighting revenue, margin and regional trends.",
        tech: ["SQL", "Power BI", "Excel"],
        outcomes: ["Data cleaning", "KPI design", "Executive summary"],
      },
      Intermediate: {
        title: "Customer Churn Analysis",
        description:
          "Analyze subscription churn, quantify drivers with cohort analysis and present three prioritised retention recommendations.",
        tech: ["Python", "Pandas", "SQL", "Tableau"],
        outcomes: ["Cohort analysis", "Statistical reasoning", "Stakeholder readout"],
      },
      Advanced: {
        title: "End-to-End Analytics Pipeline",
        description:
          "Model raw event data with dbt, orchestrate daily refreshes and ship a governed dashboard with data-quality tests.",
        tech: ["dbt", "Snowflake", "Airflow", "Power BI"],
        outcomes: ["Dimensional modeling", "Pipeline reliability", "Data contracts"],
      },
    },
  },
  {
    id: "data-scientist",
    label: "Data Scientist",
    keywords: ["data scientist", "data science", "research scientist"],
    must: ["Python", "Statistics", "Pandas", "SQL", "Machine Learning", "Data Visualization"],
    should: ["scikit-learn", "Feature Engineering", "A/B Testing", "Jupyter", "Model Evaluation"],
    can: ["Deep Learning", "NLP", "MLOps", "Spark"],
    activityStyle: "analyze",
    projects: {
      Beginner: {
        title: "Exploratory Data Story",
        description:
          "Pick a public dataset, run a rigorous EDA and publish a notebook that turns findings into a clear business narrative.",
        tech: ["Python", "Pandas", "Matplotlib", "Jupyter"],
        outcomes: ["EDA workflow", "Visual storytelling", "Reproducible notebook"],
      },
      Intermediate: {
        title: "Churn Prediction Service",
        description:
          "Engineer features, compare baseline and gradient-boosted models, and expose the best model through a small API.",
        tech: ["Python", "scikit-learn", "FastAPI", "Pandas"],
        outcomes: ["Feature engineering", "Model evaluation", "Deployment"],
      },
      Advanced: {
        title: "Production ML Pipeline with Monitoring",
        description:
          "Build a retrainable pipeline with experiment tracking, drift monitoring and a documented model card.",
        tech: ["Python", "MLflow", "Docker", "Cloud Platform"],
        outcomes: ["MLOps fundamentals", "Drift detection", "Model governance"],
      },
    },
  },
  {
    id: "ml-engineer",
    label: "Machine Learning Engineer",
    keywords: ["machine learning", "ml engineer", "ai engineer", "deep learning", "artificial intelligence", "llm", "genai"],
    must: ["Python", "Machine Learning", "PyTorch", "SQL", "Docker", "Model Evaluation"],
    should: ["MLOps", "FastAPI", "Kubernetes", "Data Pipelines", "Cloud Platforms"],
    can: ["LLM Fine-tuning", "Vector Databases", "Distributed Training"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "Image Classifier API",
        description:
          "Train a CNN on a public dataset, evaluate it properly and serve predictions through a documented FastAPI endpoint.",
        tech: ["Python", "PyTorch", "FastAPI", "Docker"],
        outcomes: ["Model training", "Evaluation metrics", "API serving"],
      },
      Intermediate: {
        title: "RAG Knowledge Assistant",
        description:
          "Build a retrieval-augmented assistant over your own documents with chunking, embeddings, citations and evaluation.",
        tech: ["Python", "LLMs", "Vector Database", "FastAPI"],
        outcomes: ["Retrieval design", "Prompt evaluation", "Grounded answers"],
      },
      Advanced: {
        title: "Production ML Platform",
        description:
          "Create a pipeline that trains, versions, deploys and monitors a model with automated rollback on quality regression.",
        tech: ["Python", "Kubernetes", "MLflow", "Cloud Platform"],
        outcomes: ["CI/CD for ML", "Monitoring", "Cost analysis"],
      },
    },
  },
  {
    id: "devops",
    label: "DevOps Engineer",
    keywords: ["devops", "sre", "platform engineer", "cloud engineer", "infrastructure", "site reliability"],
    must: ["Linux", "Git", "Docker", "CI/CD", "Cloud Platforms", "Networking"],
    should: ["Kubernetes", "Terraform", "Monitoring", "Bash", "Security Basics"],
    can: ["Service Mesh", "Cost Optimization", "Chaos Engineering"],
    activityStyle: "operate",
    projects: {
      Beginner: {
        title: "CI/CD Pipeline for a Web App",
        description:
          "Containerise a small web app and build a pipeline that tests, builds and deploys it automatically with rollback.",
        tech: ["Docker", "GitHub Actions", "Linux"],
        outcomes: ["Containerisation", "Pipeline design", "Rollback strategy"],
      },
      Intermediate: {
        title: "Kubernetes Deployment with Monitoring",
        description:
          "Deploy a service to Kubernetes with health checks, autoscaling, ingress and dashboards for golden signals.",
        tech: ["Kubernetes", "Helm", "Prometheus", "Grafana"],
        outcomes: ["K8s workloads", "Observability", "Autoscaling"],
      },
      Advanced: {
        title: "Infrastructure as Code Platform",
        description:
          "Provision a multi-environment cloud platform with Terraform modules, policy checks and a cost and security review.",
        tech: ["Terraform", "AWS", "GitHub Actions", "OPA"],
        outcomes: ["Reusable modules", "Policy as code", "Cost/security audit"],
      },
    },
  },
  {
    id: "mobile",
    label: "Mobile App Developer",
    keywords: ["mobile", "android", "ios", "react native", "flutter", "app developer"],
    must: ["Mobile UI", "React Native", "JavaScript", "REST APIs", "State Management", "Git"],
    should: ["TypeScript", "Expo", "App Store Deployment", "Testing", "Offline Storage"],
    can: ["Flutter", "Native Modules", "Performance Profiling"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "Habit Tracker App",
        description:
          "Build a polished habit tracker with local persistence, streaks, notifications and a clean onboarding flow.",
        tech: ["React Native", "Expo", "AsyncStorage"],
        outcomes: ["Mobile UI patterns", "Local persistence", "Notifications"],
      },
      Intermediate: {
        title: "Offline-first Expense Tracker",
        description:
          "Create an expense app with sync, optimistic updates, conflict handling and category insights.",
        tech: ["React Native", "TypeScript", "Supabase", "Expo"],
        outcomes: ["Offline sync", "Data visualisation", "Release build"],
      },
      Advanced: {
        title: "Social Fitness App",
        description:
          "Ship a social fitness product with feed, realtime updates, push notifications and performance profiling.",
        tech: ["React Native", "Realtime API", "Push Notifications", "Sentry"],
        outcomes: ["Realtime features", "Performance tuning", "App store launch"],
      },
    },
  },
  {
    id: "ui-ux",
    label: "UI/UX Designer",
    keywords: ["ui/ux", "ui ux", "product designer", "ux designer", "ui designer", "interaction designer", "designer"],
    must: ["Figma", "UX Research", "Wireframing", "UI Design", "Prototyping", "Design Systems"],
    should: ["Accessibility", "Usability Testing", "Interaction Design", "Information Architecture", "Visual Hierarchy"],
    can: ["Motion Design", "Design Ops", "HTML/CSS"],
    activityStyle: "design",
    projects: {
      Beginner: {
        title: "Mobile App Redesign",
        description:
          "Audit a popular app's onboarding, redesign three screens in Figma and justify every decision with heuristics.",
        tech: ["Figma", "Heuristic Evaluation"],
        outcomes: ["Visual craft", "Design rationale", "Before/after case study"],
      },
      Intermediate: {
        title: "End-to-End Product Design Case Study",
        description:
          "Run five user interviews, synthesise insights, prototype a solution and validate it with a usability test.",
        tech: ["Figma", "User Interviews", "Maze"],
        outcomes: ["Research synthesis", "Prototype testing", "Portfolio case study"],
      },
      Advanced: {
        title: "Design System + Usability Study",
        description:
          "Build a token-driven design system with documentation and measure task success before and after adoption.",
        tech: ["Figma", "Design Tokens", "Storybook"],
        outcomes: ["System thinking", "Accessibility compliance", "Measured impact"],
      },
    },
  },
  {
    id: "product-manager",
    label: "Product Manager",
    keywords: ["product manager", "product owner", "product management", "associate product", "apm"],
    must: ["Product Strategy", "User Research", "Roadmapping", "User Stories", "Product Analytics", "Stakeholder Management"],
    should: ["Agile", "SQL", "A/B Testing", "Prioritization", "Go-to-Market"],
    can: ["Technical Architecture", "Pricing", "Growth Loops"],
    activityStyle: "product",
    projects: {
      Beginner: {
        title: "Feature Teardown + PRD",
        description:
          "Pick a product you use, identify a high-impact gap and write a crisp PRD with success metrics and scope boundaries.",
        tech: ["PRD", "Competitive Analysis", "Metrics Framework"],
        outcomes: ["Problem framing", "PRD writing", "Success metrics"],
      },
      Intermediate: {
        title: "0-to-1 Product Case Study",
        description:
          "Interview ten users, validate a problem, design an MVP and define a launch and measurement plan.",
        tech: ["User Interviews", "Figma", "Amplitude"],
        outcomes: ["Discovery", "MVP scoping", "Launch plan"],
      },
      Advanced: {
        title: "Product Analytics & Growth Plan",
        description:
          "Instrument a funnel, run an experiment, analyse results and present a prioritised growth roadmap to stakeholders.",
        tech: ["SQL", "Amplitude", "A/B Testing"],
        outcomes: ["Funnel analysis", "Experiment design", "Executive communication"],
      },
    },
  },
  {
    id: "cybersecurity",
    label: "Cybersecurity Analyst",
    keywords: ["security", "cyber", "penetration", "soc analyst", "information security", "ethical hacking"],
    must: ["Networking", "Linux", "Security Fundamentals", "OWASP Top 10", "Cryptography", "Incident Response"],
    should: ["Penetration Testing", "SIEM", "Cloud Security", "Scripting", "Threat Modeling"],
    can: ["Reverse Engineering", "Red Teaming", "Compliance"],
    activityStyle: "secure",
    projects: {
      Beginner: {
        title: "Vulnerable App Audit",
        description:
          "Audit an intentionally vulnerable app, document findings by severity and write remediation guidance with evidence.",
        tech: ["OWASP ZAP", "Burp Suite", "Linux"],
        outcomes: ["Vulnerability analysis", "Report writing", "Remediation"],
      },
      Intermediate: {
        title: "Home SOC Lab",
        description:
          "Build a small detection lab that ingests logs, alerts on simulated attacks and documents the incident timeline.",
        tech: ["Wazuh", "Splunk Free", "VirtualBox"],
        outcomes: ["Detection engineering", "Log analysis", "Incident response"],
      },
      Advanced: {
        title: "Cloud Security Assessment",
        description:
          "Assess a deliberately misconfigured cloud account, exploit findings safely and deliver an executive risk report.",
        tech: ["AWS", "Prowler", "Terraform"],
        outcomes: ["Cloud threat modeling", "Risk scoring", "Executive reporting"],
      },
    },
  },
  {
    id: "generic",
    label: "Target Role",
    keywords: [],
    must: ["Role Fundamentals", "Problem Solving", "Communication", "Git", "Project Management"],
    should: ["Data Literacy", "Collaboration", "Documentation", "Domain Tools"],
    can: ["Public Speaking", "Leadership", "Automation"],
    activityStyle: "build",
    projects: {
      Beginner: {
        title: "Role Foundations Mini-Project",
        description:
          "Pick one core task from a real job description for your target role and complete a small, documented version of it.",
        tech: ["Target role tools", "Documentation"],
        outcomes: ["Role clarity", "Hands-on proof", "Portfolio artifact"],
      },
      Intermediate: {
        title: "End-to-End Case Study",
        description:
          "Deliver a realistic case study that covers research, execution and measurable outcomes for your target role.",
        tech: ["Domain tools", "Analytics"],
        outcomes: ["Full workflow", "Measurable result", "Stakeholder summary"],
      },
      Advanced: {
        title: "Capstone Portfolio Project",
        description:
          "Ship a production-quality capstone with documentation, a demo video and a written reflection on trade-offs.",
        tech: ["Domain tools", "Cloud deployment"],
        outcomes: ["Production quality", "Demo storytelling", "Interview-ready narrative"],
      },
    },
  },
];

const SHORT_KEYWORDS = new Set(["pm", "sre", "apm", "mis", "ai", "qa"]);

function matchesKeyword(role: string, keyword: string) {
  if (SHORT_KEYWORDS.has(keyword)) {
    return new RegExp(`(^|[^a-z])${keyword}([^a-z]|$)`, "i").test(role);
  }
  return role.includes(keyword);
}

export function detectRoleFamily(targetRole: string): RoleFamily {
  const role = targetRole.toLowerCase().trim();
  for (const family of ROLE_FAMILIES) {
    if (family.id === "generic") continue;
    if (family.keywords.some((keyword) => matchesKeyword(role, keyword))) {
      return family;
    }
  }
  return ROLE_FAMILIES[ROLE_FAMILIES.length - 1];
}

const ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  reactjs: "react",
  "react.js": "react",
  nextjs: "next.js",
  nodejs: "node.js",
  node: "node.js",
  postgres: "postgresql",
  "postgres sql": "postgresql",
  ml: "machine learning",
  "machine-learning": "machine learning",
  dl: "deep learning",
  nlp: "nlp",
  llm: "llms",
  "large language models": "llms",
  gcp: "gcp",
  "google cloud": "gcp",
  "amazon web services": "aws",
  "microsoft azure": "azure",
  k8s: "kubernetes",
  cicd: "ci/cd",
  "ci cd": "ci/cd",
  html5: "html",
  css3: "css",
  "rest api": "rest apis",
  restful: "rest apis",
  api: "rest apis",
  "tailwind": "tailwind css",
  "tailwindcss": "tailwind css",
  ui: "ui design",
  ux: "ux research",
  figma: "figma",
  "power-bi": "power bi",
  "powerbi": "power bi",
  "scikit learn": "scikit-learn",
  sklearn: "scikit-learn",
  "github actions": "github actions",
  "unit testing": "testing",
  "test automation": "testing",
  jest: "testing",
  "system-design": "system design",
  auth: "authentication",
  "data visualisation": "data visualization",
  "data viz": "data visualization",
  statistics: "statistics",
  "stats": "statistics",
};

export function canonicalSkill(skill: string): string {
  const normalized = skill
    .toLowerCase()
    .replace(/[^\w\s+#./-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[normalized] ?? normalized;
}

export function skillMatches(a: string, b: string) {
  return canonicalSkill(a) === canonicalSkill(b);
}

export function isKnownSkill(skill: string): boolean {
  const target = canonicalSkill(skill);
  return ROLE_FAMILIES.some(
    (family) =>
      [...family.must, ...family.should, ...family.can].some(
        (entry) => canonicalSkill(entry) === target,
      ),
  );
}
