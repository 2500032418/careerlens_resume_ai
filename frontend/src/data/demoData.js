export const SCORING_WEIGHTS = [
  { key: 'technicalSkills', label: 'Technical Skills', weight: 35, color: '#3B82F6' },
  { key: 'projectRelevance', label: 'Project Relevance', weight: 25, color: '#7C3AED' },
  { key: 'experienceRelevance', label: 'Experience Relevance', weight: 20, color: '#06B6D4' },
  { key: 'education', label: 'Education & Qualifications', weight: 10, color: '#10B981' },
  { key: 'tools', label: 'Tools & Technologies', weight: 10, color: '#F59E0B' },
];

export const INITIAL_USER = {
  id: 'demo-user-01',
  name: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  role: 'Final-Year CS Student & Aspiring ML Engineer',
  location: 'Hyderabad, India',
  targetRole: 'Junior Machine Learning Engineer',
  isDemo: true,
  privacy: {
    storeHistory: true,
    allowAnonymizedAnalytics: false,
    autoDeleteAfterDays: 90,
  },
};

export const INITIAL_RESUMES = [
  {
    id: 'res-01',
    name: 'Ananya_Sharma_ML_Resume_2026.pdf',
    size: '248 KB',
    type: 'PDF',
    uploadedAt: '2026-12-18',
    pages: 1,
    isDefault: true,
    skillsCount: 16,
    summary:
      'Computer Science undergraduate with academic projects in predictive modeling, REST API development, and SQL analytics.',
  },
  {
    id: 'res-02',
    name: 'Ananya_Sharma_Software_Engineer.docx',
    size: '192 KB',
    type: 'DOCX',
    uploadedAt: '2026-12-10',
    pages: 1,
    isDefault: false,
    skillsCount: 14,
    summary:
      'Full-stack focused resume highlighting React, FastAPI, PostgreSQL, and campus hackathon projects.',
  },
];

export const INITIAL_ANALYSES = [
  {
    id: 'analysis-01',
    jobTitle: 'Junior Machine Learning Engineer',
    company: 'NovaMetric Labs',
    date: '2026-12-18',
    resumeId: 'res-01',
    resumeName: 'Ananya_Sharma_ML_Resume_2026.pdf',
    overallScore: 78,
    scoreBreakdown: {
      technicalSkills: 82,
      projectRelevance: 86,
      experienceRelevance: 64,
      education: 90,
      tools: 68,
    },
    skills: {
      strong: [
        {
          name: 'Python',
          confidence: 95,
          evidence:
            'Used Python across Student Placement Prediction System and FastAPI backend coursework.',
        },
        {
          name: 'SQL & Relational Databases',
          confidence: 88,
          evidence:
            'Designed normalized PostgreSQL schema and ran aggregation queries in Campus Analytics project.',
        },
        {
          name: 'Scikit-learn',
          confidence: 86,
          evidence:
            'Trained and compared logistic regression and random forest classifiers on 4,200 student records.',
        },
        {
          name: 'Data Preprocessing',
          confidence: 84,
          evidence:
            'Handled missing values, categorical encoding, and train-test splits with pandas.',
        },
      ],
      partial: [
        {
          name: 'FastAPI / Model Serving',
          confidence: 62,
          evidence:
            'Built basic CRUD endpoints in FastAPI, but resume does not show ML model inference endpoints or request validation.',
        },
        {
          name: 'Model Evaluation Metrics',
          confidence: 58,
          evidence:
            'Mentioned prediction accuracy, but lacks precision/recall, ROC-AUC, or cross-validation evidence.',
        },
        {
          name: 'Git & Collaborative Workflows',
          confidence: 60,
          evidence:
            'Listed Git in skills section, but no mention of branching, pull requests, or code reviews.',
        },
      ],
      transferable: [
        {
          name: 'Experiment Tracking',
          confidence: 65,
          evidence:
            'Logged model runs in structured CSV notebooks — transferable to MLflow or Weights & Biases.',
        },
        {
          name: 'Stakeholder Communication',
          confidence: 72,
          evidence:
            'Presented hackathon project insights to faculty judges using charts and clear trade-offs.',
        },
        {
          name: 'API Integration',
          confidence: 70,
          evidence:
            'Connected frontend dashboards to REST endpoints — transferable to production ML pipeline integration.',
        },
      ],
      missing: [
        {
          name: 'Docker & Containerization',
          priority: 'High',
          evidence: 'No mention of containerization or reproducible deployment environments.',
        },
        {
          name: 'CI/CD Pipelines (GitHub Actions)',
          priority: 'Medium',
          evidence: 'No automated testing or deployment workflow documented in resume.',
        },
        {
          name: 'Cloud ML Platforms (AWS/GCP)',
          priority: 'Medium',
          evidence: 'No cloud hosting, S3/GCS storage, or managed compute services evidenced.',
        },
      ],
    },
    experienceRelevance: [
      {
        title: 'Student Placement Prediction System',
        type: 'Academic Project',
        relevance: 'High',
        score: 89,
        analysis:
          'Directly mirrors the end-to-end tabular ML workflow required by the role, from cleaning messy datasets to training baseline classifiers.',
        gap: 'Does not mention deployment, error analysis, or class-imbalance handling.',
      },
      {
        title: 'Campus Event Analytics Dashboard',
        type: 'Hackathon Project',
        relevance: 'High',
        score: 80,
        analysis:
          'Demonstrates SQL querying, API integration, and translating raw data into clear stakeholder metrics.',
        gap: 'Lacks explanation of data latency, query optimization, or your individual technical ownership.',
      },
      {
        title: 'Web Development Intern — SparkEdu',
        type: 'Internship',
        relevance: 'Moderate',
        score: 64,
        analysis:
          'Shows real-world software engineering habits, bug fixing, and working with an existing codebase.',
        gap: 'Description focuses on UI updates rather than data pipelines, testing, or backend API work.',
      },
    ],
    requirementsComparison: [
      {
        requirement: 'Strong proficiency in Python for data analysis and ML',
        type: 'Mandatory',
        evidence: 'Student Placement Prediction System & FastAPI coursework',
        status: 'Strong Match',
        explanation: 'Multiple projects show hands-on Python usage with pandas and scikit-learn.',
      },
      {
        requirement: 'Experience building and evaluating supervised ML models',
        type: 'Mandatory',
        evidence: 'Logistic regression & random forest comparison mentioned',
        status: 'Partial Match',
        explanation: 'Model training is clear, but evaluation beyond basic accuracy is missing.',
      },
      {
        requirement: 'REST API development for serving predictions',
        type: 'Mandatory',
        evidence: 'Built REST endpoints with FastAPI in hackathon project',
        status: 'Transferable',
        explanation: 'API experience exists, though not yet tied to serving ML inference workloads.',
      },
      {
        requirement: 'Familiarity with SQL and structured databases',
        type: 'Mandatory',
        evidence: 'PostgreSQL schema design and aggregation queries',
        status: 'Strong Match',
        explanation: 'Clearly demonstrated through Campus Event Analytics Dashboard.',
      },
      {
        requirement: 'Docker containerization for reproducible deployment',
        type: 'Preferred',
        evidence: 'No supporting evidence found',
        status: 'Missing',
        explanation: 'No container tooling appears anywhere in projects, skills, or internship notes.',
      },
      {
        requirement: 'Experiment tracking with MLflow or similar tools',
        type: 'Preferred',
        evidence: 'Tracked iterations manually in CSV/Jupyter logs',
        status: 'Transferable',
        explanation: 'Underlying habit exists; adopting a standard tracker will close this gap quickly.',
      },
    ],
    aiExplanation: {
      goodFit: [
        'Your core Python, SQL, and scikit-learn foundations align directly with the role’s mandatory requirements.',
        'Your Student Placement Prediction project shows practical end-to-end thinking on real-world tabular data.',
        'Your hackathon work proves you can connect backend logic to user-facing dashboards quickly.',
      ],
      needsImprovement: [
        'Evaluation rigor is under-communicated: specify which validation strategy and metrics guided model selection.',
        'Deployment readiness is the biggest technical gap—Docker and basic CI/CD will immediately strengthen credibility.',
      ],
      insufficientlyDemonstrated: [
        'Git collaboration workflows (PR reviews, branching, issue tracking) are listed without supporting project context.',
        'FastAPI is mentioned without describing schema validation, error handling, or latency considerations.',
      ],
      poorlyCommunicated: [
        'Your SparkEdu internship bullet points focus on layout changes instead of the backend integration and debugging work you likely supported.',
        'Your placement prediction summary reads like a course description rather than an engineering case study.',
      ],
    },
  },
  {
    id: 'analysis-02',
    jobTitle: 'Backend Python Developer (FastAPI)',
    company: 'CloudPulse Systems',
    date: '2026-12-12',
    resumeId: 'res-02',
    resumeName: 'Ananya_Sharma_Software_Engineer.docx',
    overallScore: 71,
    scoreBreakdown: {
      technicalSkills: 76,
      projectRelevance: 74,
      experienceRelevance: 65,
      education: 88,
      tools: 55,
    },
    skills: {
      strong: [
        { name: 'Python', confidence: 94, evidence: 'Core language across backend and ML projects.' },
        { name: 'PostgreSQL', confidence: 84, evidence: 'Schema modeling and SQL joins in campus analytics.' },
      ],
      partial: [
        { name: 'FastAPI', confidence: 68, evidence: 'Basic routes built; async patterns and auth unclear.' },
        { name: 'REST API Design', confidence: 66, evidence: 'Endpoints listed without OpenAPI or testing details.' },
      ],
      transferable: [
        { name: 'Frontend Integration', confidence: 76, evidence: 'Built React client consuming JSON APIs.' },
      ],
      missing: [
        { name: 'Redis Caching', priority: 'Medium', evidence: 'No caching layer mentioned.' },
        { name: 'Docker Compose', priority: 'High', evidence: 'No container orchestration evidence.' },
        { name: 'Pytest Automated Testing', priority: 'High', evidence: 'No unit or integration test evidence.' },
      ],
    },
    experienceRelevance: [
      {
        title: 'Campus Event Analytics Dashboard',
        type: 'Hackathon Project',
        relevance: 'High',
        score: 82,
        analysis: 'Strong match for REST API design and PostgreSQL data modeling.',
        gap: 'Does not document authentication, pagination, or automated test coverage.',
      },
    ],
    requirementsComparison: [
      {
        requirement: 'Python & FastAPI backend engineering',
        type: 'Mandatory',
        evidence: 'Coursework and hackathon REST APIs',
        status: 'Partial Match',
        explanation: 'Foundational skills are visible; production patterns need clearer evidence.',
      },
      {
        requirement: 'Relational database modeling (PostgreSQL)',
        type: 'Mandatory',
        evidence: 'Normalized schema in Campus Analytics project',
        status: 'Strong Match',
        explanation: 'Directly supported by project documentation.',
      },
      {
        requirement: 'Automated testing with pytest',
        type: 'Mandatory',
        evidence: 'No supporting evidence found',
        status: 'Missing',
        explanation: 'Testing practices are not evidenced in the resume.',
      },
    ],
    aiExplanation: {
      goodFit: ['Solid Python and PostgreSQL fundamentals give you a dependable base for backend API roles.'],
      needsImprovement: ['Automated testing (pytest) and containerization are expected in most Python backend roles.'],
      insufficientlyDemonstrated: ['FastAPI middleware, Pydantic validation, and error handling should be made explicit.'],
      poorlyCommunicated: ['Highlight the data flow and API architecture decisions in your hackathon project.'],
    },
  },
  {
    id: 'analysis-03',
    jobTitle: 'Data Analyst Intern',
    company: 'Veridian Retail',
    date: '2026-12-05',
    resumeId: 'res-01',
    resumeName: 'Ananya_Sharma_ML_Resume_2026.pdf',
    overallScore: 84,
    scoreBreakdown: {
      technicalSkills: 88,
      projectRelevance: 86,
      experienceRelevance: 72,
      education: 90,
      tools: 80,
    },
    skills: {
      strong: [
        { name: 'SQL', confidence: 90, evidence: 'Aggregation and reporting queries in PostgreSQL.' },
        { name: 'Python & pandas', confidence: 92, evidence: 'Data cleaning and feature preparation.' },
        { name: 'Data Visualization', confidence: 82, evidence: 'Built interactive analytics dashboard charts.' },
      ],
      partial: [
        { name: 'Statistical Hypothesis Testing', confidence: 60, evidence: 'Coursework knowledge inferred; not shown in projects.' },
      ],
      transferable: [
        { name: 'Predictive Modeling', confidence: 80, evidence: 'Classification models translate well to forecasting tasks.' },
      ],
      missing: [
        { name: 'Power BI / Tableau', priority: 'Medium', evidence: 'No dedicated BI tool listed.' },
      ],
    },
    experienceRelevance: [
      {
        title: 'Campus Event Analytics Dashboard',
        type: 'Hackathon Project',
        relevance: 'High',
        score: 91,
        analysis: 'Directly demonstrates KPI tracking, SQL aggregation, and stakeholder dashboards.',
        gap: 'Clarify dataset size and specific questions answered for event organizers.',
      },
    ],
    requirementsComparison: [
      {
        requirement: 'SQL querying and aggregation',
        type: 'Mandatory',
        evidence: 'PostgreSQL analytics queries',
        status: 'Strong Match',
        explanation: 'Clear project proof of relational data extraction.',
      },
      {
        requirement: 'Dashboarding in Tableau or Power BI',
        type: 'Preferred',
        evidence: 'No BI tool listed (built custom web charts)',
        status: 'Missing',
        explanation: 'Web visualization is transferable, though the named BI tool is missing.',
      },
    ],
    aiExplanation: {
      goodFit: ['You are already a strong fit on SQL, Python data cleaning, and presenting analytics visually.'],
      needsImprovement: ['Consider building one compact Power BI or Tableau dashboard to satisfy BI-tool screening.'],
      insufficientlyDemonstrated: ['Explicitly mention exploratory data analysis steps and business insights discovered.'],
      poorlyCommunicated: ['Frame project outcomes around decisions enabled rather than libraries imported.'],
    },
  },
];

export const SCORE_TREND_DATA = [
  { date: 'Nov 18', role: 'Data Intern', score: 62 },
  { date: 'Nov 28', role: 'Python Dev', score: 68 },
  { date: 'Dec 05', role: 'Data Analyst', score: 84 },
  { date: 'Dec 12', role: 'Backend Dev', score: 71 },
  { date: 'Dec 18', role: 'ML Engineer', score: 78 },
];

export const INITIAL_HIDDEN_SKILLS = [
  {
    id: 'hs-01',
    skill: 'Feature Engineering',
    sourceProject: 'Student Placement Prediction System',
    evidence:
      '"Developed a student placement prediction system using Python and a dataset of academic and aptitude attributes."',
    relevance:
      'Transforming raw student records into model-ready inputs typically involves encoding, scaling, and selecting informative features—a core ML Engineer skill.',
    confidence: 'High',
    status: 'pending', // pending | confirmed | edited | rejected
    userNote: '',
  },
  {
    id: 'hs-02',
    skill: 'Regression & Classification Modeling',
    sourceProject: 'Student Placement Prediction System',
    evidence:
      '"Compared prediction models to estimate placement outcomes from historical student records."',
    relevance:
      'Directly maps to supervised machine learning responsibilities listed in the target Junior ML Engineer role.',
    confidence: 'High',
    status: 'pending',
    userNote: '',
  },
  {
    id: 'hs-03',
    skill: 'Data Cleaning & Imputation',
    sourceProject: 'Student Placement Prediction System',
    evidence:
      '"Prepared historical college dataset before feeding records into scikit-learn training scripts."',
    relevance:
      'Real-world datasets usually require missing-value handling, deduplication, and type normalization.',
    confidence: 'Medium',
    status: 'pending',
    userNote: '',
  },
  {
    id: 'hs-04',
    skill: 'RESTful Schema Validation',
    sourceProject: 'Campus Event Analytics Dashboard',
    evidence:
      '"Built FastAPI backend routes connecting PostgreSQL queries to the React analytics interface."',
    relevance:
      'FastAPI relies on typed Pydantic contracts for request/response validation, valuable for serving ML inference APIs reliably.',
    confidence: 'Medium',
    status: 'pending',
    userNote: '',
  },
  {
    id: 'hs-05',
    skill: 'Relational Data Modeling',
    sourceProject: 'Campus Event Analytics Dashboard',
    evidence:
      '"Designed PostgreSQL tables to store event registrations, attendance logs, and feedback entries."',
    relevance:
      'Demonstrates database normalization and analytical query readiness across multi-table schemas.',
    confidence: 'High',
    status: 'confirmed',
    userNote: 'Normalized 4 tables with foreign keys and indexed timestamp columns.',
  },
];

export const INITIAL_IMPROVEMENTS = [
  {
    id: 'imp-01',
    section: 'Project — Student Placement Prediction System',
    issue: 'Weak Action Verb & Missing Workflow Detail',
    original: 'Made a student placement prediction system using Python and a dataset.',
    improved:
      'Developed a Python-based student placement prediction pipeline using scikit-learn, handling dataset preprocessing and comparing multiple supervised classifiers to evaluate placement outcomes.',
    explanation:
      'Replaces the generic verb "Made" with "Developed" and highlights the actual pipeline steps already implied by your project—without inventing accuracy numbers or tools.',
    evidence: 'Grounded in original bullet: Python, prediction system, dataset.',
    missingEvidenceNote:
      'Add your actual validation method or metric (e.g., cross-validation, F1-score) only after verifying from your project notebook.',
    status: 'pending',
    keywordsAdded: ['Python', 'scikit-learn', 'supervised classifiers', 'preprocessing'],
  },
  {
    id: 'imp-02',
    section: 'Project — Campus Event Analytics Dashboard',
    issue: 'Unclear Technical Architecture',
    original: 'Worked on backend and frontend for campus event dashboard in a hackathon.',
    improved:
      'Built a full-stack campus event analytics dashboard connecting a FastAPI REST backend and PostgreSQL database to a responsive React interface for viewing event insights.',
    explanation:
      'Clarifies your concrete stack and how the layers communicate so recruiters and hiring engineers can immediately verify your technical relevance.',
    evidence: 'Grounded in resume skills and project summary: FastAPI, PostgreSQL, React, hackathon.',
    missingEvidenceNote:
      'Optional: specify which endpoints or charts you personally owned inside your hackathon team.',
    status: 'pending',
    keywordsAdded: ['FastAPI', 'REST backend', 'PostgreSQL', 'React'],
  },
  {
    id: 'imp-03',
    section: 'Internship — SparkEdu',
    issue: 'Passive Phrasing & Low Clarity',
    original: 'Helped the team fix website bugs and update pages during internship.',
    improved:
      'Collaborated with the engineering team to diagnose and resolve web application bugs and implement requested page updates within an existing codebase.',
    explanation:
      'Replaces "Helped" with collaborative engineering ownership while staying 100% faithful to your stated internship responsibilities.',
    evidence: 'Grounded in original internship bullet: team collaboration, bug fixes, page updates.',
    missingEvidenceNote:
      'No performance metrics or user counts were added. Include factual counts only if verified.',
    status: 'accepted',
    keywordsAdded: ['diagnose and resolve', 'web application', 'existing codebase'],
  },
  {
    id: 'imp-04',
    section: 'Technical Skills Summary',
    issue: 'Flat Unstructured Skill List',
    original: 'Skills: Python, SQL, HTML, CSS, Git, React, FastAPI, Machine Learning.',
    improved:
      'Languages & Data: Python, SQL | Frameworks & APIs: FastAPI, React | Data & ML: scikit-learn, pandas, Data Preprocessing | Tools: Git, PostgreSQL.',
    explanation:
      'Grouping skills by category improves human scanability in the first 6 seconds without adding any unverified technologies.',
    evidence: 'Grounded strictly in skills already listed on your uploaded resume.',
    missingEvidenceNote:
      'Only add confirmed Hidden Skills after verifying them on the Hidden Skill Discovery page.',
    status: 'pending',
    keywordsAdded: ['categorized layout', 'scanability'],
  },
];

export const INITIAL_ROADMAP = [
  {
    id: 'rm-01',
    horizon: '7-day',
    skill: 'Model Evaluation Metrics',
    title: 'Upgrade your ML project evaluation notebook',
    description:
      'Revisit your placement prediction notebook and compute precision, recall, F1-score, and a confusion matrix using stratified k-fold cross-validation.',
    duration: '3 hours',
    priority: 'High',
    completed: true,
    resources: [
      { label: 'Scikit-learn Metrics & Scoring Guide', url: 'https://scikit-learn.org/stable/modules/model_evaluation.html' },
    ],
  },
  {
    id: 'rm-02',
    horizon: '7-day',
    skill: 'Git Collaboration Workflows',
    title: 'Document a clean Git PR workflow on your project repo',
    description:
      'Create a feature branch, add a concise README with architecture notes and setup steps, and open/merge a pull request with meaningful commit messages.',
    duration: '2 hours',
    priority: 'Medium',
    completed: false,
    resources: [
      { label: 'GitHub Docs: About Pull Requests', url: 'https://docs.github.com/en/pull-requests' },
    ],
  },
  {
    id: 'rm-03',
    horizon: '7-day',
    skill: 'FastAPI Validation',
    title: 'Add Pydantic request/response schemas to your API',
    description:
      'Wrap your ML prediction function in a FastAPI POST /predict route with strict input validation and structured error responses.',
    duration: '4 hours',
    priority: 'High',
    completed: false,
    resources: [
      { label: 'FastAPI Official Tutorial', url: 'https://fastapi.tiangolo.com/tutorial/' },
    ],
  },
  {
    id: 'rm-04',
    horizon: '15-day',
    skill: 'Docker & Containerization',
    title: 'Containerize your FastAPI ML inference service',
    description:
      'Write a minimal Dockerfile (python:3.11-slim), install pinned dependencies, expose port 8000, and test running the service identically on your machine.',
    duration: '5 hours',
    priority: 'High',
    completed: false,
    resources: [
      { label: 'Docker Get Started Guide', url: 'https://docs.docker.com/get-started/' },
    ],
  },
  {
    id: 'rm-05',
    horizon: '15-day',
    skill: 'Automated Testing (pytest)',
    title: 'Write unit tests for preprocessing and prediction routes',
    description:
      'Use pytest and FastAPI TestClient to verify valid inputs, missing fields, and edge cases in your data pipeline.',
    duration: '4 hours',
    priority: 'Medium',
    completed: false,
    resources: [
      { label: 'FastAPI Testing Docs', url: 'https://fastapi.tiangolo.com/tutorial/testing/' },
    ],
  },
  {
    id: 'rm-06',
    horizon: '15-day',
    skill: 'Experiment Tracking',
    title: 'Log model runs locally with MLflow',
    description:
      'Replace manual CSV logging with MLflow Tracking to compare hyperparameters, preprocessing choices, and evaluation metrics side by side.',
    duration: '4 hours',
    priority: 'Medium',
    completed: false,
    resources: [
      { label: 'MLflow Tracking Quickstart', url: 'https://mlflow.org/docs/latest/getting-started/index.html' },
    ],
  },
  {
    id: 'rm-07',
    horizon: '30-day',
    skill: 'CI/CD Pipelines',
    title: 'Automate tests and Docker build with GitHub Actions',
    description:
      'Configure a workflow YAML that runs linting, pytest, and builds your container image automatically on every push and pull request.',
    duration: '6 hours',
    priority: 'Medium',
    completed: false,
    resources: [
      { label: 'GitHub Actions Python Guide', url: 'https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-python' },
    ],
  },
  {
    id: 'rm-08',
    horizon: '30-day',
    skill: 'Cloud ML Deployment',
    title: 'Deploy your containerized ML API to Render or Cloud Run',
    description:
      'Host the API with environment variables, health check endpoints, and a short live-demo section inside your portfolio README.',
    duration: '8 hours',
    priority: 'High',
    completed: false,
    resources: [
      { label: 'Render Web Services Docs', url: 'https://docs.render.com/web-services' },
    ],
  },
];

export const INITIAL_PROJECT_BLUEPRINTS = [
  {
    id: 'proj-sample-01',
    projectTitle: 'Student Placement Prediction System',
    currentStage: 'Notebook Prototype Only',
    estimatedCompletionPct: 45,
    missingPillars: [
      'Inference API / UI Demo',
      'Automated Testing',
      'Live Deployment & Reproducibility',
      'Portfolio README & Architecture',
    ],
    milestones: [
      {
        id: 'pm-s1',
        phase: 'Finish Core',
        title: 'Refactor notebook logic into modular Python scripts',
        description:
          'Split data cleaning, feature engineering, training, and prediction out of a single Jupyter notebook into clean src/ modules.',
        deliverable: 'src/preprocess.py, src/train.py, src/predict.py',
        estimatedHours: '3 hrs',
        priority: 'High',
        completed: true,
      },
      {
        id: 'pm-s2',
        phase: 'Finish Core',
        title: 'Add stratified evaluation metrics & baseline comparison',
        description:
          'Log precision, recall, F1-score, and a confusion matrix alongside a simple baseline model so interviewers trust your rigor.',
        deliverable: 'Saved evaluation chart & comparison table in README',
        estimatedHours: '3 hrs',
        priority: 'High',
        completed: false,
      },
      {
        id: 'pm-s3',
        phase: 'Make It Reliable',
        title: 'Wrap model inference inside a validated FastAPI route',
        description:
          'Create a POST /predict endpoint with Pydantic input schemas and clear error messages for invalid student records.',
        deliverable: 'Working app/main.py tested via /docs',
        estimatedHours: '3–4 hrs',
        priority: 'High',
        completed: false,
      },
      {
        id: 'pm-s4',
        phase: 'Make It Reliable',
        title: 'Add pytest checks for preprocessing & API edge cases',
        description:
          'Verify valid payloads, missing fields, and out-of-range grades so the project runs cleanly on every commit.',
        deliverable: 'Passing tests/test_pipeline.py',
        estimatedHours: '2 hrs',
        priority: 'Medium',
        completed: false,
      },
      {
        id: 'pm-s5',
        phase: 'Package & Showcase',
        title: 'Containerize with Docker & deploy live demo',
        description:
          'Add a minimal Dockerfile and deploy to Render/Railway (or record a 60s walkthrough demo GIF).',
        deliverable: 'Live demo URL or demo GIF in repo',
        estimatedHours: '3–4 hrs',
        priority: 'High',
        completed: false,
      },
      {
        id: 'pm-s6',
        phase: 'Package & Showcase',
        title: 'Publish portfolio-grade GitHub README',
        description:
          'Document problem framing, dataset caveats, architecture diagram, quick-start commands, and real measured metrics.',
        deliverable: 'Complete README.md on GitHub',
        estimatedHours: '1–2 hrs',
        priority: 'Medium',
        completed: false,
      },
    ],
    folderStructure: `student-placement-predictor/\n├── data/                   # Dataset schema & sample CSV\n├── notebooks/              # EDA & confusion matrix plots\n├── src/\n│   ├── preprocess.py       # Cleaning & encoding pipeline\n│   ├── train.py            # Training & evaluation script\n│   └── predict.py          # Reusable inference function\n├── app/main.py             # FastAPI /predict service\n├── tests/test_pipeline.py  # pytest validation suite\n├── Dockerfile\n├── requirements.txt\n└── README.md`,
    readmeTemplate: `# Student Placement Prediction System\n\n## Problem Statement\nPredict student placement readiness from academic and aptitude records using a reproducible, modular ML pipeline.\n\n## Architecture & Tech Stack\n- Data & ML: Python, pandas, scikit-learn\n- Serving: FastAPI + Pydantic validation\n- Quality & Ops: pytest, Docker\n\n## Quick Start\n\`\`\`bash\npip install -r requirements.txt\npython src/train.py\nuvicorn app.main:app --reload\n\`\`\`\n\n## Verified Results\n- Cross-validation F1-score: [fill in real measured score]\n- Automated tests passing: [fill in actual count]\n- Live demo: [paste URL after deploying]`,
    showcaseBullets: [
      {
        bulletTemplate:
          'Refactored Student Placement Prediction System into modular Python training and preprocessing pipelines with stratified cross-validation and baseline comparison.',
        unlockRequirement: 'Complete "Finish Core" milestones.',
        truthGuardNote: 'Only add after moving logic out of your draft notebook.',
      },
      {
        bulletTemplate:
          'Deployed a validated FastAPI inference endpoint backed by [X] pytest checks, achieving [your actual measured F1/ROC-AUC] on held-out student records.',
        unlockRequirement: 'Complete "Make It Reliable" milestones with real metrics.',
        truthGuardNote: 'Replace placeholders strictly with outputs you personally measured.',
      },
      {
        bulletTemplate:
          'Containerized and published the project with reproducible Docker setup, architecture docs, and a [live demo / walkthrough GIF].',
        unlockRequirement: 'Complete "Package & Showcase" milestones.',
        truthGuardNote: 'Add a live link only when deployed and working.',
      },
    ],
    analysisMode: 'demo_heuristic',
    modeNotice: 'Sample blueprint pre-loaded to demonstrate Project Finisher Studio.',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Does CareerLens AI guarantee that I will get hired?',
    answer:
      'No. The match score is an indicative resume-to-job relevance score based on weighted skill, project, experience, and education evidence. It is not a probability of getting hired and should be used to prioritize your preparation.',
  },
  {
    question: 'Will AI invent fake metrics or skills on my resume?',
    answer:
      'Never. Resume Truth Guard strictly prohibits fabricating experience, projects, certifications, skills, or performance metrics. Every rewrite traces back to your original content or additions you explicitly confirm.',
  },
  {
    question: 'How does Hidden Skill Discovery work?',
    answer:
      'When your project or internship descriptions imply relevant technical abilities that are not explicitly listed in your skills section, CareerLens AI flags them as "AI-inferred" alongside the exact source evidence. You decide whether to Confirm, Edit, or Reject each one.',
  },
  {
    question: 'What is Demo Mode?',
    answer:
      'When the FastAPI backend or Google Gemini API key is not configured, the frontend runs in an explicitly labeled DEMO MODE with realistic sample data so you can explore every workflow safely. Real AI analysis runs once connected to the backend.',
  },
  {
    question: 'Which resume formats are supported?',
    answer:
      'CareerLens AI supports PDF and DOCX files up to 5 MB. On the backend, PyMuPDF and python-docx extract structured text cleanly, with an OCR fallback path planned for scanned PDFs.',
  },
];
