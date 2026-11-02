# CyberShield — Detection Engine Architecture

**Module:** `src/engine/`  
**Execution Environment:** Client-Side Browser Memory (Pure TypeScript)  
**Version:** v2.2-Deterministic  

---

## 1. Pipeline Overview

```
CITIZEN INPUT (Text / URL / App Metadata / QR Image)
      │
      ▼
Input Validation & Length Safeguards (< 5,000 chars, MIME verification)
      │
      ▼
Normalization & Homoglyph Canonicalization (Cyrillic, numbers preserved)
      │
      ▼
Multi-Layer Rule Evaluation:
  ├── Layer A: Phishing & Credential Solicitation
  ├── Layer B: Social Engineering, Urgency & Deadlines
  ├── Layer C: Authority Impersonation (CBI, ED, Police, Courts, TRAI)
  ├── Layer D: Financial Fraud & Upfront Advance-Fee Lures
  ├── Layer E: Static URL Structure, Lookalike Typosquatting, Brand-in-Path
  ├── Layer F: Digital Arrest Coercion, Isolation & Fake Escrow
  └── Layer G: Mobile App Permissions & Sideloading Analysis
      │
      ▼
Indicator Deduplication & Span Filtering (Collapses duplicates, computes savings)
      │
      ▼
Context-Aware Evaluation (Compound risk multipliers: 1.15x–1.2x | Advisory attenuation: 0.4x)
      │
      ▼
Explainable Risk Scoring (Deterministic formula bounded 0–100, ScoreBreakdown factor attribution)
      │
      ▼
Actionable Recommendations Engine (Immediate containment -> Escalation 1930 -> Preventive)
      │
      ▼
Unified Assessment Result (`ThreatAssessmentResult`)
```

---

## 2. Mathematical Scoring Formula

$$\text{Final Score} = \min\left(100, \max\left(0, \operatorname{round}\left((\text{Base Points} - \text{Deduplication Savings}) \times \text{Context Multiplier}\right)\right)\right)$$

### Severity Thresholds:
- **0–24: Low Risk** (Minimal or benign indicators)
- **25–49: Moderate Risk** (Suspicious patterns; independent verification recommended)
- **50–74: High Risk** (Strong deception or urgent lures; do not comply)
- **75–100: Very High Risk** (Imminent extortion, digital arrest, or severe credential theft)

---

## 3. False-Positive Protection
- **Benign OTP Deliveries (`INFO_BENIGN_OTP`):** Legitimate OTP alerts with standard advice ("Do not share with anyone") receive 0 points.
- **Benign Bank Alerts (`INFO_BENIGN_TRANSACTION`):** Standard debit/credit confirmations with advice to contact customer support if unauthorized receive 0 points.
- **Educational Content (`INFO_EDUCATIONAL_CONTEXT`):** Public awareness articles and advisories are attenuated with a 0.4x multiplier.
