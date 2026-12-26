# CyberShield — Citizen Cyber Defense & Threat Triage Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.7-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React 18](https://img.shields.io/badge/React-18.3-61dafb.svg?logo=react)](https://reactjs.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6.2-646cff.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS 3](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tested%20with-Vitest%20(117%20tests)-729B1B.svg?logo=vitest)](https://vitest.dev/)

> **CyberShield** is an explainable, privacy-first cybersecurity threat triage and emergency escalation platform tailored for digital citizens. It empowers users to evaluate and counter **Digital Arrest extortion schemes, KYC/banking SMS phishing, QR Quishing traps, malicious sideloaded APKs, and deceptive phishing webpages**—with transparent evidence, zero raw payload storage, and guided Indian Helpline **1930** recovery workflows.

---

## 🌟 Key Capabilities & Highlights

- **🧠 4-Mode Multi-Modal Threat Engine (`v2.2-Deterministic`):** Analyzes **Message / SMS / Email**, **Standalone URLs**, **QR Code Images (Quishing)** decoded locally on an offscreen canvas via `jsQR`, and **Mobile App Permissions** (`BIND_ACCESSIBILITY_SERVICE`, `READ_SMS`, `BIND_DEVICE_ADMIN`).
- **🔍 Two-Layer URL Inspection (Passive + Controlled Website Snapshot):**
  - **Layer 1 (Zero-Network):** Inspects protocol, IP literals, `@` credentials, suspicious TLDs, shorteners, Punycode, redirect parameters, and Levenshtein brand lookalikes strictly in browser RAM.
  - **Layer 2 (Explicit User Consent):** Retrieves a single static HTML snapshot (`GET`-only, no JavaScript execution, no cookies) through an SSRF-hardened backend (`api/inspect-website-content.mjs` on Vercel / Vite dev middleware / Supabase Edge Function), parses text/forms/links safely via `node-html-parser`, and runs **5 content threat detectors**.
- **🛡️ 4-Stage SSRF & Anti-DNS-Rebinding Defense:** Blocks `localhost`, `.internal`, RFC 1918 private subnets, cloud metadata (`169.254.169.254`), obfuscated hex/octal IPs, IPv4-mapped/ULA/link-local IPv6, and enforces socket-level IP pinning, manual redirect validation (`<= 3` hops), `512 KB` body caps, and `8s` timeouts.
- **📊 Transparent Scoring & PII Redaction:** Normalized `0–100` risk score with rule-by-rule breakdowns, cross-layer deduplication, context multipliers, escaped plain-text webpage previews (zero `dangerouslySetInnerHTML`), and a client-side PII redactor masking OTPs, Aadhaar/PAN, cards, UPI IDs, phones, and emails before export.
- **🚨 8-Category Incident Response & Training Lab:** Guided decision tree for Golden-Hour cyber fraud recovery aligned with **Helpline 1930**, `cybercrime.gov.in`, and DoT **Chakshu**, plus **6 interactive scam hotspot simulations**, a **10-question quiz**, and **4 awareness guides**.
- **🌓 Dark-First UI & Auth:** Warm-espresso dark mode by default (with Light mode toggle), Lenis momentum scroll, Framer Motion & GSAP ScrollTrigger choreography, and Supabase Auth (Email/Password & Google OAuth PKCE) with RLS-scoped database tables.

---

## 🔬 Proposed Methodology Flowchart

```mermaid
flowchart LR
    IN["Inputs (SMS / URL / QR Image / APK)"] --> PRE["Pre-Processing (Normalizer, urlExtractor, jsQR)"]
    PRE --> L1["Layer 1 Rules (Phish, Digital Arrest, Fraud, URL, App Matrix)"]
    L2["Layer 2 Explicit Inspection (SSRF Guard + 5 Content Detectors)"] --> DED["Cross-Layer Deduplication (ruleId & dedupeGroup)"]
    L1 --> DED
    DED --> CTX{"Context Evaluator"}
    CTX -- "Advisory / Scam Alert Text" --> ATT["0.4x Attenuation (-60%)"]
    CTX -- "Corroborating Threat Signals" --> AMP["1.15x - 1.2x Compound Boost"]
    CTX -- "Standard Context" --> BASE["1.0x Baseline Weight"]
    ATT --> SCORE["0-100 Risk Scorer (Low / Moderate / High / Very High)"]
    AMP --> SCORE
    BASE --> SCORE
    SCORE --> EXP["PII Redactor, Evidence Excerpts & 1930 Checklist"]

    style IN fill:#1e293b,stroke:#94a3b8,color:#ffffff
    style PRE fill:#334155,stroke:#cbd5e1,color:#ffffff
    style L1 fill:#1d4ed8,stroke:#60a5fa,color:#ffffff
    style L2 fill:#c2410c,stroke:#fb923c,color:#ffffff
    style DED fill:#4338ca,stroke:#818cf8,color:#ffffff
    style CTX fill:#7c2d12,stroke:#f97316,color:#ffffff
    style ATT fill:#15803d,stroke:#4ade80,color:#ffffff
    style AMP fill:#b91c1c,stroke:#f87171,color:#ffffff
    style BASE fill:#475569,stroke:#cbd5e1,color:#ffffff
    style SCORE fill:#0f172a,stroke:#ff5733,color:#ffedd5
    style EXP fill:#0f766e,stroke:#2dd4bf,color:#ffffff
```

### Risk Scoring Formula
$$S = \min\left(100, \max\left(0, \text{round}\left(\left(\sum_{i=1}^{n} w_i\right) \times C_{\text{context}}\right)\right)\right)$$

- **Educational / Advisory Attenuation:** $C_{\text{context}} = 0.4$
- **Compound Multi-Layer / Multi-Category Convergence:** $C_{\text{context}} = 1.15 - 1.20$
- **Neutral Layer 2 Failure Rule:** If website retrieval fails or is blocked by SSRF policy, **0 risk points** are added and Layer 1 URL scoring remains completely intact.
- **Risk Classification Tiers:** `0–24` **Low** · `25–49` **Moderate** · `50–74` **High** · `75–100` **Very High**

---

## 🏗️ System Architecture & End-to-End Workflow

### System Architecture
```mermaid
flowchart TD
    subgraph Client["CLIENT BROWSER SPA (React 18 + Vite 6 + Vercel CDN)"]
        direction LR
        UI["4-Mode Triage UI + 5-Tab Safe Preview"] --> ENG["Layer 1 Engine + jsQR + PII Redactor"]
        ENG --> VIEW["0-100 Score Gauge + 1930 Wizard + Training"]
    end

    subgraph Backend["CONTROLLED LAYER 2 BACKEND (Vercel Node 20 ESM / Deno Edge)"]
        direction LR
        API["Rate-Limited Endpoint (15 req/min, POST Only)"] --> SSRF["4-Stage SSRF Guard + Socket IP Pin"]
        SSRF --> PARSE["node-html-parser (Strip Scripts) + 5 Content Detectors"]
    end

    subgraph BaaS["SUPABASE BaaS (Auth + PostgreSQL RLS)"]
        direction LR
        AUTH["Email & Google OAuth (PKCE)"]
        DB[("PostgreSQL RLS (analysis_feedback & 30d url_inspection_logs)")]
    end

    UI -.->|"Explicit Inspect Website Click"| API
    PARSE -->|"Escaped Untrusted Plain-Text Snapshot"| UI
    UI -.->|"Session & Optional Feedback / Logs"| AUTH
    AUTH -.-> DB

    style Client fill:#0f172a,stroke:#475569,color:#f8fafc
    style Backend fill:#2b120c,stroke:#ea580c,color:#ffedd5
    style BaaS fill:#0c2918,stroke:#22c55e,color:#dcfce7
    style UI fill:#1e293b,stroke:#38bdf8,color:#ffffff
    style ENG fill:#1e40af,stroke:#60a5fa,color:#ffffff
    style VIEW fill:#155e75,stroke:#22d3ee,color:#ffffff
    style API fill:#c2410c,stroke:#fb923c,color:#ffffff
    style SSRF fill:#991b1b,stroke:#f87171,color:#ffffff
    style PARSE fill:#b45309,stroke:#fbbf24,color:#ffffff
    style AUTH fill:#166534,stroke:#4ade80,color:#ffffff
    style DB fill:#14532d,stroke:#22c55e,color:#ffffff
```

### Operational Workflow (Two-Layer Inspection & Triage)
```mermaid
flowchart LR
    S1["1. Submit Input (SMS / URL / QR / APK)"] --> S2["2. Layer 1 Offline Scan (<500ms)"]
    S2 --> S3{"3. User Clicked Inspect Website?"}
    S3 -- "No" --> S4A["4A. Passive Assessment Report"]
    S3 -- "Yes" --> S4B["4B. Client + Server SSRF Policy Check"]
    S4B --> S5{"5. Public IP & DNS Pinning Valid?"}
    S5 -- "Blocked (Local / Private / @)" --> S6A["6A. Neutral Block Notice (0 Content Pts)"]
    S5 -- "Allowed Public HTML" --> S6B["6B. IP-Pinned GET (<=512KB, 8s, <=3 Redirects)"]
    S6B --> S7["7. Strip Scripts & Extract Text / Forms / Links"]
    S7 --> S8["8. 5 Content Detectors + Cross-Layer Fusion"]
    S8 --> S9["9. 5-Tab Report + Untrusted Text Preview + PII Redactor"]

    style S1 fill:#0f172a,stroke:#94a3b8,color:#ffffff
    style S2 fill:#1d4ed8,stroke:#60a5fa,color:#ffffff
    style S3 fill:#9a3412,stroke:#fb923c,color:#ffffff
    style S4A fill:#334155,stroke:#cbd5e1,color:#ffffff
    style S4B fill:#b45309,stroke:#fbbf24,color:#ffffff
    style S5 fill:#881337,stroke:#f43f5e,color:#ffffff
    style S6A fill:#7f1d1d,stroke:#f87171,color:#ffffff
    style S6B fill:#c2410c,stroke:#fb923c,color:#ffffff
    style S7 fill:#0f766e,stroke:#2dd4bf,color:#ffffff
    style S8 fill:#4338ca,stroke:#818cf8,color:#ffffff
    style S9 fill:#15803d,stroke:#4ade80,color:#ffffff
```

---

## 🗺️ Application Routes & Core Modules

| Route | View | Description |
| :--- | :--- | :--- |
| `/` | **Landing Page** | Dark-default product showcase with threat landscape, live workflow walkthrough, and rapid entry. |
| `/login`, `/signup`, `/forgot-password` | **Authentication** | Supabase Email/Password and Google OAuth authentication with open-redirect route guards. |
| `/auth/callback` & `/signout` | **Session Lifecycle** | PKCE OAuth callback exchange and animated sign-out transition. |
| `/app` | **Home Dashboard** | Authenticated command center with quick-scan triggers and defensive shortcuts. |
| `/app/analyze` | **Analyze Threats** | 4-mode console: Message/SMS/Email, Standalone URL (Layer 1 & Layer 2), QR Code (Quishing), and Mobile App Permissions. |
| `/app/analyze/results` | **Triage Results** | Score gauge, breakdown, 5-tab URL + untrusted webpage content preview, PII redactor, printable report, and feedback widget. |
| `/app/analyze/checklist` | **Action Checklist** | Trackable post-triage mitigation steps exported alongside sanitized findings. |
| `/app/incident-response` | **Incident Recovery** | 8-category dynamic recovery decision tree with forensic evidence preservation checklists. |
| `/app/awareness` | **Awareness Center** | 4 searchable guides covering Digital Arrest, Phishing, Malicious URLs, and Mobile App Security. |
| `/app/safety-guide` | **Safety & 1930 Guide** | Immediate Golden-Hour escalation steps and official Indian cybercrime reporting portals. |
| `/app/training` | **Training & Quizzes** | 6 interactive scam hotspot simulations plus a 10-question scored cybersecurity knowledge quiz. |
| `/app/about` | **About & Privacy** | Scoring methodology, zero-retention manifesto, and engineering disclosures. |

---

## 💻 Tech Stack & Tools

- **Frontend Core:** React `18.3`, Vite `6.2`, TypeScript `5.7` (`strict: true`), TanStack Query `5.67`, React Router DOM `6.29`
- **Styling & Motion:** Tailwind CSS `3.4`, CSS design tokens (`index.html` dark default + `ThemeContext`), GSAP `3.12`, Lenis `1.1`, Framer Motion `12.4`, Three.js `0.187`, Lucide React
- **Parsing & Inspection:** Pure TypeScript Heuristic Engine (`v2.2-Deterministic`), `jsqr` `1.4` (local QR decoding), `node-html-parser` `9.0` (non-executable static HTML parsing)
- **Serverless & BaaS:** Vercel Node 20 ESM Serverless Function (`api/inspect-website-content.mjs` bundled via `scripts/build-api.mjs` + `esbuild`), Supabase Auth, PostgreSQL with Row-Level Security (`supabase/migrations/`), and Supabase Edge Functions (Deno)
- **Testing:** Vitest `3.0`, React Testing Library `16.2`, `happy-dom` `21.0` (**13 test suites / 117 tests**)

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (`v18.x` / `v20.x` or later)
- [npm](https://www.npmjs.com/) (`v9.x` or later)

### Installation
```bash
git clone https://github.com/Bhuvan-ACY/CyberShield.git
cd CyberShield
npm install
```

### Environment Setup
Create a `.env` file from `.env.example` (required for Supabase Auth, feedback, and authenticated URL logs; also add both variables to Vercel Project Settings when deploying):
```bash
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Running Locally
```bash
# Start Vite dev server (includes controlled /api/inspect-website-content middleware)
npm run dev
```
Visit `http://localhost:5173` in your browser.

---

## 🧪 Testing, Building & Deployment

```bash
# Run full unit, security, UI, and benchmark test suites (13 files / 117 tests)
npm test

# TypeScript type check (strict)
npm run lint

# Build frontend dist/ + pre-bundled Vercel API module (api/_controlledInspector.mjs)
npm run build

# Preview production build locally
npm run preview
```

For **Vercel deployment**, import `Bhuvan-ACY/CyberShield` (`main` branch). [`vercel.json`](vercel.json) automatically configures Vite (`dist/`), SPA rewrites excluding `/api/*`, security/cache headers, and the Layer 2 Node 20 ESM serverless function ([`api/inspect-website-content.mjs`](api/inspect-website-content.mjs)).

---

## 📞 Official Emergency Resources (India)

If you or someone you know is facing an active cyber attack or extortion attempt:
- **National Cyber Crime Helpline:** Call **`1930`** (24x7 Toll-Free)
- **National Cyber Crime Reporting Portal:** [https://cybercrime.gov.in](https://cybercrime.gov.in)
- **DoT Chakshu Portal (Suspected Fraud Communications):** [https://sancharsaathi.gov.in/sfc/](https://sancharsaathi.gov.in/sfc/)
- **CERT-In Incident Reporting:** [https://www.cert-in.org.in](https://www.cert-in.org.in)
- **RBI Sachet Portal:** [https://sachet.rbi.org.in](https://sachet.rbi.org.in)

---

## 📄 License & Privacy Guarantee

Distributed under the **MIT License**.

**Privacy Guarantee:** Layer 1 analysis executes strictly inside browser memory with zero tracking or raw payload storage. Layer 2 static website inspection executes **only on explicit user action** without running JavaScript, submitting forms, or sending user cookies/credentials.
