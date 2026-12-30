import type { CurriculumTrack } from './types';

export const DEVOPS_TRACK: CurriculumTrack = {
  id: 'devops',
  name: 'DevOps',
  group: 'IT & Tech Stacks',
  tagline: 'Modern delivery & operations — Linux, Bash, Git, CI/CD, Docker, Kubernetes, Terraform IaC & Monitoring.',
  audience: 'IT Professionals, SREs, Cloud Engineers & Backend Developers',
  weeks: [
    {
      week: 1,
      title: 'Linux, Shell & Networking Operations',
      level: 'Beginner',
      goal: 'Navigate production Linux servers confidently with commands, permissions, processes, and SSH.',
      lessons: [
        {
          id: 'dev-w1-1',
          week: 1,
          order: 1,
          title: 'Essential Linux Commands, Permissions & Process Inspection',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Inspect logs, manage file permissions (`chmod`/`chown`), and troubleshoot stuck ports/services.',
          explanation: [
            'Virtually every cloud server and Docker container runs Linux. Mastering file navigation (`ls`, `cd`, `find`, `grep`), log tailing (`tail -f`), and permissions (`r=4, w=2, x=1`) is non-negotiable for DevOps.',
            'Use `ps aux`, `top`/`htop`, `ss -tulpn` (check open ports), and `systemctl status <service>` to diagnose why an app stopped responding.',
          ],
          analogy: 'Linux permissions (`chmod 644`) are like office keycards — Owner can edit (6), Group and Others can only read (4).',
          keyPoints: [
            'chmod 755 = executable script/dir; chmod 600 = private SSH key.',
            'Pipe commands together: `cat app.log | grep ERROR | wc -l`.',
            'Use `curl -I https://...` to quickly check HTTP status headers.',
          ],
          code: `# Common production troubleshooting commands
ls -la
grep -rn "ERROR" /var/log/app.log | tail -n 10
chmod 600 ~/.ssh/id_ed25519
ss -tulpn | grep 8080
systemctl status nginx`,
          output: `Active: active (running) — nginx listening on 0.0.0.0:80
0.0.0.0:8080LISTEN (java/node service)`,
          commonMistakes: [
            'Running `chmod 777` blindly to fix permission errors — huge security vulnerability!',
            'Running daily workloads as `root` instead of a least-privilege user with `sudo`.',
          ],
          practicePrompt: 'Which command counts how many lines in `server.log` contain `"500"`?',
          practiceSolution: '`grep -c "500" server.log` (or `grep "500" server.log | wc -l`).',
        },
      ],
    },
    {
      week: 2,
      title: 'Git Workflows & CI/CD Pipelines',
      level: 'Intermediate',
      goal: 'Automate building, testing, and deploying every commit safely with GitHub Actions.',
      lessons: [
        {
          id: 'dev-w2-1',
          week: 2,
          order: 1,
          title: 'CI/CD Concepts & GitHub Actions Pipeline Anatomy',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Understand triggers, jobs, runners, secrets, and automated lint → test → build → deploy gates.',
          explanation: [
            '**CI (Continuous Integration)** automatically builds and tests every Pull Request so broken code never reaches `main`. **CD (Continuous Delivery/Deployment)** ships verified artifacts to staging or production reliably without manual SSH steps.',
            'In GitHub Actions, YAML files in `.github/workflows/` define `on` (triggers), `jobs`, and `steps`. Store API keys strictly in GitHub **Secrets** — never hardcode them in YAML!',
          ],
          analogy: 'CI/CD is an automated car-inspection assembly line: every new part is stress-tested automatically before the car rolls off the factory floor.',
          keyPoints: [
            'Use `npm ci` (not `npm install`) in CI for deterministic lockfile installs.',
            'Keep pipelines fast with dependency caching.',
            'Protect `main` with branch rules requiring passing CI checks.',
          ],
          code: `name: CI
on: [push, pull_request]
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm test
      - run: npm run build`,
          output: `✓ verify job passed in 28s (lint, tests, build green)`,
          commonMistakes: [
            'Committing `.env` secrets instead of using CI secret vaults.',
            'Skipping automated rollback or health checks after deploy.',
          ],
          practicePrompt: 'Why is `npm ci` preferred over `npm install` inside CI pipelines?',
          practiceSolution: '`npm ci` installs exact versions from `package-lock.json` cleanly and fails if the lockfile is out of sync.',
        },
      ],
    },
    {
      week: 3,
      title: 'Docker & Containerization',
      level: 'Intermediate',
      goal: 'Eliminate "works on my machine" forever using lightweight container images and multi-stage builds.',
      lessons: [
        {
          id: 'dev-w3-1',
          week: 3,
          order: 1,
          title: 'Images, Containers, Dockerfile & Multi-Stage Builds',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Package apps + runtimes cleanly into reproducible images that start in milliseconds.',
          explanation: [
            'An **Image** is a read-only layered template (like a class). A **Container** is a running isolated instance (like an object). Unlike heavy Virtual Machines, containers share the host OS kernel — starting in seconds and using far less RAM.',
            '**Multi-stage builds** compile code in a large builder image and copy ONLY the final binary/bundle into a tiny runtime image (e.g. `node:22-alpine`), shrinking attack surface and image size by 80%!',
          ],
          analogy: 'Docker is a standardized shipping container — cranes lift the exact same steel box onto any ship, train, or truck anywhere in the world.',
          keyPoints: [
            'Put `COPY package*.json ./` + `npm ci` BEFORE `COPY . .` to maximize Docker layer caching.',
            'Always include a `.dockerignore` (exclude `node_modules`, `.git`, `.env`).',
            'Persist database data using named **Volumes**, not inside container layers.',
          ],
          code: `# Multi-stage Dockerfile for a Node/Vite app
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80`,
          output: `Built tiny production image (~24 MB instead of ~450 MB!)`,
          commonMistakes: [
            'Running containers as `root` or copying `.env` secrets inside the image layer.',
            'Storing uploaded files inside an ephemeral container instead of a volume or object storage.',
          ],
          practicePrompt: 'What is the difference between a Docker image and a Docker container?',
          practiceSolution: 'An image is the immutable blueprint; a container is a live running instance created from that image.',
        },
      ],
    },
    {
      week: 4,
      title: 'Kubernetes, Terraform (IaC) & Observability',
      level: 'Advanced',
      goal: 'Orchestrate resilient clusters, define infrastructure as code, and monitor health with metrics & logs.',
      lessons: [
        {
          id: 'dev-w4-1',
          week: 4,
          order: 1,
          title: 'Kubernetes Core Objects & Terraform IaC Basics',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Understand Pods, Deployments, Services, autoscaling, and declarative cloud provisioning.',
          explanation: [
            '**Kubernetes (K8s)** automates running containers across multiple servers: a **Pod** wraps 1+ containers, a **Deployment** ensures `N` healthy replicas stay running (self-healing), and a **Service** gives them a stable DNS name & load balancing.',
            '**Terraform (IaC)** defines servers, VPCs, and databases in version-controlled `.tf` files so environments (Dev/Staging/Prod) stay identical and repeatable.',
            'Close the loop with **Observability’s 3 Pillars**: **Logs** (what happened), **Metrics** (CPU/latency/error rate via Prometheus/Grafana), and **Traces** (following one request across microservices).',
          ],
          analogy: 'Kubernetes is an orchestra conductor — if one violinist drops out (pod crashes), another steps in immediately without breaking the song.',
          keyPoints: [
            'Always set CPU/memory `requests` and `limits` plus `livenessProbe` / `readinessProbe`.',
            'Never edit Terraform-managed cloud resources manually in the console (causes drift).',
            'Store Terraform state remotely (S3/GCS + locking) for team collaboration.',
          ],
          code: `apiVersion: apps/v1
kind: Deployment
metadata: { name: student-hub-web }
spec:
  replicas: 3
  selector: { matchLabels: { app: student-hub } }
  template:
    metadata: { labels: { app: student-hub } }
    spec:
      containers:
        - name: web
          image: ghcr.io/example/student-hub:1.0
          ports: [{ containerPort: 80 }]`,
          output: `deployment.apps/student-hub-web created (3/3 replicas healthy)`,
          commonMistakes: [
            'Using `:latest` image tags in production (makes rollbacks unpredictable).',
            'Skipping resource limits, letting one runaway pod starve the whole node.',
          ],
          practicePrompt: 'Name the 3 pillars of modern production observability.',
          practiceSolution: 'Logs, Metrics, and Distributed Traces.',
        },
      ],
    },
  ],
};

export const AI_TRACK: CurriculumTrack = {
  id: 'ai',
  name: 'AI & GenAI',
  group: 'IT & Tech Stacks',
  tagline: 'From ML fundamentals to modern GenAI — supervised learning, neural nets, transformers, embeddings, RAG & prompt engineering.',
  audience: 'Students, Data/ML Aspirants & Software Engineers Building AI Apps',
  weeks: [
    {
      week: 1,
      title: 'AI/ML Foundations & Data Hygiene',
      level: 'Beginner',
      goal: 'Distinguish AI, ML, Deep Learning, and GenAI clearly — and avoid classic data leakage bugs.',
      lessons: [
        {
          id: 'ai-w1-1',
          week: 1,
          order: 1,
          title: 'AI vs ML vs Deep Learning vs GenAI & Train/Test Split',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Understand how models learn patterns from data rather than hand-coded if/else rules.',
          explanation: [
            '**AI** is the broad umbrella. **Machine Learning (ML)** learns statistical patterns from historical data (predicting house prices, spam detection). **Deep Learning** uses multi-layer neural networks (vision, speech). **Generative AI (LLMs)** predicts tokens to create text, code, or images.',
            'Always split data into **Train** (fit model), **Validation** (tune hyperparameters), and **Test** (final unseen score). Evaluating on training data causes **overfitting** — memorizing answers instead of generalizing!',
          ],
          analogy: 'Overfitting is a student memorizing last year’s exam answer key verbatim — 100% on the mock, fails when numbers change on the real exam.',
          keyPoints: [
            'Supervised = labeled data (Regression = numbers, Classification = categories).',
            'Unsupervised = unlabeled data (Clustering, dimensionality reduction).',
            'Clean missing values and scale features AFTER splitting to prevent data leakage.',
          ],
          code: `from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

# X = features [study_hours, attendance], y = passed (0/1)
X = [[2, 50], [4, 70], [6, 85], [8, 95], [1, 40], [7, 90]]
y = [0, 0, 1, 1, 0, 1]

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.33, random_state=42)
model = LogisticRegression().fit(X_tr, y_tr)
print("Predictions:", model.predict(X_te))`,
          output: `Predictions: [0 1]`,
          commonMistakes: [
            'Using accuracy alone on imbalanced datasets (99% healthy, 1% disease → dumb model gets 99% accuracy!). Use Precision, Recall & F1.',
            'Fitting a scaler on the entire dataset before `train_test_split`.',
          ],
          practicePrompt: 'Which evaluation metric matters most when missing a positive cancer case is dangerous?',
          practiceSolution: 'Recall (Sensitivity) — minimizing false negatives.',
        },
      ],
    },
    {
      week: 2,
      title: 'Neural Networks, Transformers & LLMs',
      level: 'Intermediate',
      goal: 'Grasp how modern LLMs tokenize text, attend to context, and generate responses.',
      lessons: [
        {
          id: 'ai-w2-1',
          week: 2,
          order: 1,
          title: 'Tokens, Embeddings, Self-Attention & Temperature',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Understand why LLMs work with tokens/vectors and how temperature controls creativity vs determinism.',
          explanation: [
            'LLMs do not read words directly — they split text into **tokens** (~0.75 words each) and convert them into dense numeric vectors called **embeddings** where similar meanings live close together in vector space.',
            '**Self-Attention** lets every token weigh how strongly it relates to every other token in the context window (e.g. resolving what `"it"` refers to). **Temperature** controls randomness: `0.0` = deterministic/factual, `0.7+` = creative.',
          ],
          analogy: 'Embeddings act like GPS coordinates for meaning — `"doctor"` and `"hospital"` sit in the same neighborhood, far away from `"skateboard"`.',
          keyPoints: [
            'Cosine similarity measures how close two text embeddings are in meaning.',
            'Set `temperature=0` for structured JSON extraction, SQL, or classification.',
            'LLMs predict probable next tokens — they can **hallucinate** confident falsehoods if ungrounded!',
          ],
          code: `# Cosine similarity intuition (pure Python)
import math

def cosine_sim(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm = math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b))
    return dot / norm

print(f"Similar vectors: {cosine_sim([1, 0.9], [0.95, 1]):.3f}")
print(f"Unrelated:       {cosine_sim([1, 0], [0, 1]):.3f}")`,
          output: `Similar vectors: 0.997
Unrelated:       0.000`,
          commonMistakes: [
            'Assuming LLMs have built-in real-time knowledge without search/RAG tools.',
            'Hardcoding LLM API keys inside React/frontend browser bundles.',
          ],
          practicePrompt: 'If you want reproducible JSON output from an LLM, should temperature be low (0–0.2) or high (0.9)?',
          practiceSolution: 'Low (`0` to `0.2`), so the model selects high-probability deterministic tokens.',
        },
      ],
    },
    {
      week: 3,
      title: 'Prompt Engineering, RAG & Production AI',
      level: 'Advanced',
      goal: 'Build grounded, reliable GenAI applications using structured outputs, vector search, and evaluations.',
      lessons: [
        {
          id: 'ai-w3-1',
          week: 3,
          order: 1,
          title: 'RAG Architecture (Retrieval-Augmented Generation) & Prompting',
          level: 'Advanced',
          readTime: '7 min',
          summary: 'Ground LLMs on your own PDFs, docs, and databases to cut hallucinations dramatically.',
          explanation: [
            '**RAG** solves the LLM knowledge-cutoff and hallucination problem cleanly without expensive retraining:',
            '1. **Ingest:** Split your documents into chunks → generate embeddings → store in a vector DB (e.g. `pgvector` in PostgreSQL/Supabase).',
            '2. **Retrieve:** Convert the user’s question into an embedding → fetch top-K most relevant chunks.',
            '3. **Generate:** Pass those retrieved chunks + the user’s question into the LLM prompt instructing it to cite sources and say `"I don’t know"` if the answer isn’t in context.',
          ],
          analogy: 'Closed-book exam = raw LLM guessing from memory. Open-book exam = RAG handing the LLM the exact textbook pages before it answers!',
          keyPoints: [
            'Use Role + Task + Context + Constraints + Output Schema in prompts.',
            'Always evaluate RAG quality on **retrieval recall** AND **groundedness**.',
            'Keep API keys inside server-side functions with rate limits and token budgets.',
          ],
          code: `// Safe RAG prompt template (server-side only!)
const systemPrompt = \`
You are a helpful study assistant.
Answer strictly using the CONTEXT below.
If the answer is not present, reply: "Not found in provided notes."
Cite chunk IDs in brackets like [doc-2].

CONTEXT:
\${retrievedChunks.join("\\n---\\n")}
\`;`,
          output: `Grounded response citing exact source chunks with zero fabrication`,
          commonMistakes: [
            'Chunking documents too large (dilutes meaning) or too tiny (cuts sentences in half) — overlap chunks by ~10–15%.',
            'Skipping prompt-injection defenses when feeding untrusted user/web text into prompts.',
          ],
          practicePrompt: 'Why is RAG usually preferred over fine-tuning for fast-changing company policies or textbooks?',
          practiceSolution: 'RAG updates instantly by re-indexing documents, cites exact sources, costs far less, and cuts hallucinations.',
        },
      ],
    },
  ],
};

export const SAP_TRACK: CurriculumTrack = {
  id: 'sap',
  name: 'SAP',
  group: 'IT & Tech Stacks',
  tagline: 'Enterprise ERP career track — ECC vs S/4HANA, core modules (MM/SD/FI), ABAP programming, CDS Views, OData & Fiori.',
  audience: 'IT Professionals, SAP Consultants, ABAP Developers & Freshers',
  weeks: [
    {
      week: 1,
      title: 'SAP ERP Foundations & S/4HANA Architecture',
      level: 'Beginner',
      goal: 'Understand how global enterprises run finance, supply chain, and HR on SAP S/4HANA.',
      lessons: [
        {
          id: 'sap-w1-1',
          week: 1,
          order: 1,
          title: 'What is SAP ERP? ECC vs S/4HANA & System Landscape',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Three-tier architecture, DEV → QAS → PRD transport landscape, and why HANA changed ERP.',
          explanation: [
            '**SAP** integrates every department (Procurement, Sales, Finance, Manufacturing, HR) on one shared database so updating a sales order immediately reflects in inventory and accounting.',
            '**ECC** ran on traditional disk-based databases. **S/4HANA** runs exclusively on the **SAP HANA in-memory database**, enabling real-time analytics, simplified tables (like `ACDOCA` Universal Journal), and modern **SAP Fiori** web apps.',
            'Standard **3-system landscape**: changes are built in **DEV** (Development), moved via **Transport Requests (TR)** to **QAS** (Quality/Testing), and finally approved into **PRD** (Production).',
          ],
          analogy: 'Imagine a company where every department updates one live Google Sheet instead of emailing 10 outdated Excel files every evening.',
          keyPoints: [
            'Client (Mandant) is the highest logical organizational unit in SAP.',
            'Never code directly in PRD — move changes strictly via Transport Requests (DEV → QAS → PRD).',
            'T-Codes (transaction codes like `SE38`, `SE11`, `MM01`, `VA01`) jump directly to classic GUI screens.',
          ],
          code: `Common SAP Navigation & Developer T-Codes
-----------------------------------------
SE11  -> ABAP Data Dictionary (Tables, Views, Domains)
SE38  -> ABAP Editor (Reports & Programs)
SE80  -> Object Navigator (Packages, Classes, Programs)
SE24  -> Class Builder (OOP ABAP)
STMS  -> Transport Management System (DEV -> QAS -> PRD)
SM37  -> Background Job Monitor
ST22  -> ABAP Short Dump / Error Analysis`,
          output: `Use T-Code /nSE38 to switch screens cleanly inside SAP GUI`,
          commonMistakes: [
            'Confusing functional consultants (configuring business processes) with technical ABAP/Fiori/BTP developers.',
            'Using `/n` vs `/o` improperly (`/oSE38` opens in a new session window).',
          ],
          practicePrompt: 'Which transaction code opens the ABAP Data Dictionary to inspect tables like MARA or VBAK?',
          practiceSolution: '`SE11` (ABAP Data Dictionary).',
        },
      ],
    },
    {
      week: 2,
      title: 'Core Functional Modules & Business Flows',
      level: 'Beginner',
      goal: 'Trace the two most important end-to-end ERP business processes asked in SAP interviews.',
      lessons: [
        {
          id: 'sap-w2-1',
          week: 2,
          order: 1,
          title: 'MM (Procure-to-Pay), SD (Order-to-Cash) & FI/CO',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Understand P2P and O2C flows plus the key master/transaction tables behind them.',
          explanation: [
            '**MM — Procure-to-Pay (P2P):** Purchase Requisition (`ME51N`) → Purchase Order (`ME21N`, tables `EKKO`/`EKPO`) → Goods Receipt (`MIGO`) → Invoice Verification (`MIRO`) → Vendor Payment (`FI`).',
            '**SD — Order-to-Cash (O2C):** Sales Inquiry → Quotation → Sales Order (`VA01`, tables `VBAK`/`VBAP`) → Outbound Delivery & Picking (`VL01N`) → Billing (`VF01`, `VBRK`/`VBRP`) → Customer Payment.',
            '**FI/CO** records general ledger, accounts payable/receivable, and internal cost centers — unified in S/4HANA inside `ACDOCA`.',
          ],
          analogy: 'P2P is buying raw materials for a bakery and paying the flour supplier; O2C is baking a cake, handing it to the customer, and collecting payment.',
          keyPoints: [
            'Header vs Item tables: `EKKO`/`EKPO` (PO), `VBAK`/`VBAP` (Sales Order), `BKPF`/`BSEG` (Accounting).',
            'Master data changes slowly (Material `MARA`, Business Partner `BUT000`); transaction data grows daily.',
          ],
          code: `P2P Flow: PR (ME51N) -> PO (ME21N) -> GR (MIGO) -> Invoice (MIRO) -> Payment
O2C Flow: SO (VA01)  -> Delivery (VL01N) -> PGI -> Billing (VF01) -> Payment

Key S/4HANA Integration:
Business Partner (BP) replaces separate legacy Vendor (XK01) & Customer (XD01).`,
          output: `Automatic FI accounting entries post at GR, PGI, Invoice & Billing steps`,
          commonMistakes: [
            'Forgetting that S/4HANA consolidates Customer & Vendor master creation under **Business Partner (`BP`)**.',
          ],
          practicePrompt: 'In Order-to-Cash (O2C), which step updates inventory stock and posts Cost of Goods Sold?',
          practiceSolution: 'PGI (Post Goods Issue) during Outbound Delivery (`VL01N` / `VL02N`).',
        },
      ],
    },
    {
      week: 3,
      title: 'ABAP Programming Fundamentals',
      level: 'Intermediate',
      goal: 'Read and write modern clean ABAP using internal tables, Open SQL, and inline declarations.',
      lessons: [
        {
          id: 'sap-w3-1',
          week: 3,
          order: 1,
          title: 'Modern ABAP: Internal Tables, Open SQL & Inline DATA()',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Write fast S/4HANA-ready ABAP avoiding slow `SELECT` inside `LOOP` anti-patterns.',
          explanation: [
            '**ABAP** is SAP’s core backend language. Use modern 7.4+ syntax (`DATA(lt_orders)` inline declarations, `@` host variables in Open SQL, and `VALUE #(...)` constructors).',
            'Number #1 SAP performance rule: **never put a `SELECT` query inside a `LOOP`**! Fetch needed records once into an internal table (`FOR ALL ENTRIES` after checking `IS NOT INITIAL`, or better, use a SQL `JOIN` / CDS View).',
          ],
          analogy: 'A `SELECT` inside a `LOOP` is driving to the supermarket 100 times for 1 item each — always bring one shopping list instead!',
          keyPoints: [
            'Always check `IF lt_keys IS NOT INITIAL` before `FOR ALL ENTRIES` (otherwise it fetches the ENTIRE table!).',
            'Use `READ TABLE ... WITH KEY ...` or table expressions `lt_data[ id = lv_id ]` carefully with `TRY/CATCH cx_sy_itab_line_not_found`.',
          ],
          code: `SELECT vbeln, erdat, netwr
  FROM vbak
  INTO TABLE @DATA(lt_sales)
  WHERE erdat >= @sy-datum - 7
  ORDER BY netwr DESCENDING
  UP TO 10 ROWS.

LOOP AT lt_sales INTO DATA(ls_sale).
  WRITE: / ls_sale-vbeln, ls_sale-netwr.
ENDLOOP.`,
          output: `Top 10 recent sales orders displayed cleanly from HANA`,
          commonMistakes: [
            'Running `SELECT *` instead of listing only needed columns (wastes HANA memory bandwidth).',
            'Forgetting `IS NOT INITIAL` guard before `FOR ALL ENTRIES`.',
          ],
          practicePrompt: 'What happens if you run `FOR ALL ENTRIES IN lt_ids` when `lt_ids` is completely empty?',
          practiceSolution: 'SAP ignores the `WHERE` condition and fetches ALL rows from the database table — potentially crashing PRD!',
        },
      ],
    },
    {
      week: 4,
      title: 'Modern SAP: CDS Views, OData, Fiori & BTP',
      level: 'Advanced',
      goal: 'Understand SAP’s "Code-to-Data" paradigm and cloud extension architecture.',
      lessons: [
        {
          id: 'sap-w4-1',
          week: 4,
          order: 1,
          title: 'CDS Views, RAP/OData, Fiori Elements & SAP BTP',
          level: 'Advanced',
          readTime: '6 min',
          summary: 'Push heavy joins/aggregations directly into SAP HANA and expose clean REST/OData APIs for Fiori.',
          explanation: [
            'In S/4HANA, heavy data processing moves down to the HANA database (**Code-to-Data**) using **CDS (Core Data Services) Views** — reusable semantic data models with annotations.',
            '**OData services** (via **RAP — RESTful ABAP Programming Model**) expose CDS Views as standard HTTP/JSON endpoints consumed by **SAP Fiori / UI5** apps. Use **SAP BTP (Business Technology Platform)** for "Clean Core" side-by-side extensions without modifying SAP standard code!',
          ],
          analogy: 'Instead of shipping 10 tons of raw ore to your office to extract gold, CDS Views refine the gold right inside the HANA mine and ship only the final bars.',
          keyPoints: [
            'Clean Core principle: extend via released APIs, BAdIs, and BTP instead of core modifications.',
            'CDS annotations automatically drive Fiori Elements list reports & filters with minimal UI code.',
          ],
          code: `@AbapCatalog.sqlViewName: 'ZV_SALES_SUM'
@OData.publish: true
define view ZI_SalesOrderSummary
  as select from vbak
{
  key vbeln   as SalesOrder,
      kunnr   as Customer,
      erdat   as CreatedOn,
      netwr   as NetValue,
      waerk   as Currency
}`,
          output: `Published OData service ready for SAP Fiori Elements UI`,
          commonMistakes: [
            'Building heavy aggregations in ABAP loops instead of inside CDS Views on HANA.',
            'Modifying standard SAP objects directly instead of using Clean Core extensions.',
          ],
          practicePrompt: 'What does the SAP "Clean Core" principle recommend?',
          practiceSolution: 'Keep standard S/4HANA ERP unmodified by building custom extensions via released APIs, CDS/RAP, and side-by-side on SAP BTP.',
        },
      ],
    },
  ],
};

export const CLOUD_TRACK: CurriculumTrack = {
  id: 'cloud',
  name: 'Cloud (AWS/Azure)',
  group: 'IT & Tech Stacks',
  tagline: 'Build & scale in the cloud — IAM, networking/VPC, compute, object storage, serverless & cost optimization.',
  audience: 'Students, Cloud Certification Learners & IT Professionals',
  weeks: [
    {
      week: 1,
      title: 'Cloud Fundamentals, IAM & Shared Responsibility',
      level: 'Beginner',
      goal: 'Understand IaaS/PaaS/SaaS, least-privilege IAM, and cloud billing safety.',
      lessons: [
        {
          id: 'cld-w1-1',
          week: 1,
          order: 1,
          title: 'IaaS vs PaaS vs SaaS, Shared Responsibility & IAM',
          level: 'Beginner',
          readTime: '6 min',
          summary: 'Lock down accounts with MFA, least-privilege IAM roles, and billing alerts from day one.',
          explanation: [
            '**IaaS** (EC2/VMs) gives raw servers you patch. **PaaS** (App Service/Elastic Beanstalk/Cloud Run) manages OS/runtime so you just ship code. **SaaS** (Gmail/Salesforce) manages everything.',
            '**Shared Responsibility Model:** The cloud provider secures *OF* the cloud (physical data centers, hardware), while YOU secure *IN* the cloud (IAM permissions, encryption, firewall rules, app patches).',
          ],
          analogy: 'IaaS = renting an empty flat (bring furniture & locks); PaaS = furnished apartment; SaaS = staying at a hotel.',
          keyPoints: [
            'Enable MFA on the root account and NEVER use root for daily work.',
            'Prefer short-lived **IAM Roles** over hardcoded long-lived Access Keys.',
            'Set up a **$5 / ₹500 billing budget alert** immediately in any new cloud account!',
          ],
          code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject"],
    "Resource": "arn:aws:s3:::student-hub-public/*"
  }]
}`,
          output: `Least-privilege policy: read-only on one specific bucket prefix`,
          commonMistakes: [
            'Attaching `AdministratorAccess` (`"Action": "*", "Resource": "*"`) to app roles.',
            'Making S3/Blob storage buckets public by default.',
          ],
          practicePrompt: 'In the Shared Responsibility Model, who is responsible for patching your app dependencies?',
          practiceSolution: 'You (the customer) — the cloud provider secures underlying infrastructure.',
        },
      ],
    },
    {
      week: 2,
      title: 'Compute, Storage, VPC & Serverless',
      level: 'Intermediate',
      goal: 'Pick the right compute/storage service and design private vs public subnets cleanly.',
      lessons: [
        {
          id: 'cld-w2-1',
          week: 2,
          order: 1,
          title: 'VMs vs Containers vs Serverless & Public/Private Subnets',
          level: 'Intermediate',
          readTime: '6 min',
          summary: 'Isolate databases inside private subnets and pick cost-efficient compute models.',
          explanation: [
            'Always place **Load Balancers** in **public subnets** (internet-facing) and **API servers / Databases** inside **private subnets** with zero direct public IP exposure.',
            'Use **Object Storage** (S3 / Azure Blob / GCS) for uploads & backups, **Managed Databases** (RDS / Cloud SQL) for ACID persistence, and **Serverless** (Lambda / Functions / Cloud Run) for bursty or event-driven workloads.',
          ],
          analogy: 'Public subnet = hotel reception lobby; Private subnet = locked guest rooms only accessible through reception security.',
          keyPoints: [
            'Never expose port `5432` (PostgreSQL) or `3306` (MySQL) to `0.0.0.0/0`!',
            'Use Auto Scaling across multiple Availability Zones (AZs) for fault tolerance.',
          ],
          code: `Internet -> HTTPS Load Balancer (Public Subnet)
         -> App Containers / Serverless (Private Subnet)
         -> Managed PostgreSQL (Private Subnet, Multi-AZ)
         -> Object Storage (Encrypted S3/Blob Bucket)`,
          output: `Zero direct database exposure + multi-AZ high availability`,
          commonMistakes: [
            'Leaving idle GPUs/VMs running 24/7 after a test project finishes.',
          ],
          practicePrompt: 'Which subnet should hold your production PostgreSQL database: public or private?',
          practiceSolution: 'Private subnet — accessible only from your app security group / VPC.',
        },
      ],
    },
  ],
};

export const SECURITY_TRACK: CurriculumTrack = {
  id: 'security',
  name: 'Cybersecurity',
  group: 'IT & Tech Stacks',
  tagline: 'Build secure software & defend systems — CIA triad, OWASP Top 10, authentication, hashing, TLS & incident response.',
  audience: 'All Developers, Security Learners & IT Professionals',
  weeks: [
    {
      week: 1,
      title: 'Security Core & OWASP Top 10 Defense',
      level: 'Beginner',
      goal: 'Spot and prevent the most common web application vulnerabilities before shipping.',
      lessons: [
        {
          id: 'sec-w1-1',
          week: 1,
          order: 1,
          title: 'CIA Triad, Hashing vs Encryption & Password Safety',
          level: 'Beginner',
          readTime: '5 min',
          summary: 'Protect secrets properly: never store plaintext passwords or confuse Base64 with encryption.',
          explanation: [
            'The **CIA Triad** underpins all security: **Confidentiality** (only authorized users read data), **Integrity** (data isn’t tampered with), **Availability** (system stays online).',
            '**Encoding (Base64)** is NOT security (anyone decodes it instantly). **Encryption (AES-256, TLS)** is reversible with a key. **Password Hashing (Argon2 / bcrypt)** is intentionally *one-way* and slow with a random per-user salt.',
          ],
          analogy: 'Encryption is locking a diary with a key you can unlock later; hashing is blending a fruit into a smoothie — you cannot un-blend it back into a whole apple.',
          keyPoints: [
            'Store passwords ONLY with Argon2id or bcrypt (never MD5/SHA-1).',
            'Enforce HTTPS (TLS 1.3) everywhere to stop eavesdropping/MITM.',
            'Validate permissions **server-side** on every request (RLS / RBAC).',
          ],
          code: `OWASP Top 10 Quick Prevention Checklist
--------------------------------------
1. Broken Access Control -> Enforce RBAC/RLS on backend every request
2. SQL Injection         -> Always use parameterized queries ($1, ?)
3. XSS                   -> Auto-escape output; avoid raw innerHTML
4. Exposed Secrets       -> Never commit API keys / .env to Git
5. Weak Auth             -> Bcrypt/Argon2 + MFA + rate limiting`,
          output: `Defense-in-depth baseline for every production web app`,
          commonMistakes: [
            'Relying only on hiding a button in React frontend instead of blocking unauthorized API calls on the server.',
            'Using `dangerouslySetInnerHTML` on unsanitized user input (XSS risk!).',
          ],
          practicePrompt: 'Why should passwords be hashed with bcrypt/Argon2 instead of AES-encrypted?',
          practiceSolution: 'Passwords should never be reversible — if the DB leaks, one-way salted slow hashes prevent attackers from recovering plaintext passwords directly.',
        },
      ],
    },
  ],
};
