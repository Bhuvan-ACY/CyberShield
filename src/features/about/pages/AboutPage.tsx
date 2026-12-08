import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Lock, Calculator, AlertTriangle, FileText } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const scoringTiers = [
    { range: '0–24', tier: 'Low Risk', variant: 'low' as const, meaning: 'No or negligible suspicious markers identified. Routine caution applies.' },
    { range: '25–49', tier: 'Moderate Risk', variant: 'moderate' as const, meaning: 'Isolated suspicious indicators or non-standard structures. Independent verification warranted.' },
    { range: '50–74', tier: 'High Risk', variant: 'high' as const, meaning: 'Multiple strong indicators of deception, artificial urgency, or lookalike domains. Do not engage.' },
    { range: '75–100', tier: 'Very High Risk', variant: 'critical' as const, meaning: 'Severe, compounding markers of malicious extortion, digital arrest, or credential harvesting.' },
  ];

  return (
    <div className="space-y-12 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-outline-variant text-label-md font-mono text-primary">
          <FileText className="h-3.5 w-3.5 text-primary-container" />
          <span>Transparency &amp; Methodology</span>
        </div>
        <h1 className="font-mono text-headline-lg sm:text-4xl font-bold tracking-tight text-text-primary">
          About CyberShield Architecture &amp; Privacy
        </h1>
        <p className="text-body-md text-on-surface-variant leading-relaxed">
          How our scoring formula, client-side privacy, and URL inspection work.
        </p>
      </div>

      {/* Section 1: Transparent Mathematical Scoring Model */}
      <Card className="border-outline-variant space-y-4">
        <CardHeader className="pb-3 border-none">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary-container" />
            <CardTitle>Deterministic Risk Scoring Model</CardTitle>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            CyberShield rejects opaque "black-box" AI confidence scores. Every risk rating is derived from a transparent, reproducible formula.
          </p>
        </CardHeader>

        <CardContent className="space-y-4 pt-0 text-body-md text-on-surface leading-relaxed">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-4 font-mono text-sm sm:text-base text-primary">
            S = min(100, max(0, round(( &Sigma; w_i ) &times; C_context )))
          </div>

          <p>Where:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-on-surface-variant">
            <li><strong className="text-on-surface">w_i:</strong> The static calibrated weight (5 to 40) assigned to the i-th deduplicated triggered rule.</li>
            <li><strong className="text-on-surface">C_context:</strong> The contextual multiplier (0.4 for educational/advisory text, 1.15 for compounding multi-category extortion, 1.0 baseline).</li>
            <li><strong className="text-on-surface">Deduplication:</strong> Repeating instances of the same keyword do not inflate the score. If rules share the exact same text span, only the highest-weight indicator fires.</li>
          </ul>

          {/* Classification Tiers Table */}
          <div className="pt-2">
            <span className="font-mono font-semibold text-label-md text-primary uppercase tracking-wider block mb-2">
              Qualitative Risk Classification Tiers
            </span>
            <div className="border border-outline-variant rounded-lg overflow-x-auto touch-pan-x bg-surface-container-low">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead className="bg-surface-container-lowest border-b border-outline-variant font-mono font-semibold text-on-surface">
                  <tr>
                    <th className="p-3">Score Range</th>
                    <th className="p-3">Classification</th>
                    <th className="p-3">Operational Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {scoringTiers.map((t, idx) => (
                    <tr key={idx} className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="p-3 font-mono font-medium text-text-primary">{t.range}</td>
                      <td className="p-3">
                        <Badge variant={t.variant} size="md">
                          {t.tier}
                        </Badge>
                      </td>
                      <td className="p-3 text-on-surface-variant">{t.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Zero-Retention Privacy Manifesto */}
      <Card className="shadow-flat border-hairline space-y-4">
        <CardHeader className="pb-3 border-none">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-xl">Zero-Retention Privacy Manifesto</CardTitle>
          </div>
          <p className="text-sm text-ink-muted">
            How we protect digital citizens under extreme stress without collecting sensitive personal data.
          </p>
        </CardHeader>

        <CardContent className="space-y-3 pt-0 text-sm sm:text-base text-ink-muted leading-relaxed">
          <p>
            When citizens face active cyber extortion or suspicious messages, they may unintentionally input sensitive credentials, personal phone numbers, or private communications. CyberShield is architected specifically to guarantee zero surveillance:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            <li><strong>Zero Database Logging:</strong> Your submitted text, links, and metadata are held strictly in temporary browser memory. Nothing is written to cloud storage or relational tables.</li>
            <li><strong>No Third-Party AI / LLM APIs:</strong> We do not dispatch your personal messages to commercial AI APIs or remote intelligence providers.</li>
            <li><strong>No Tracking / Marketing Pixels:</strong> We employ zero advertising trackers, behavioral cookies, or session recorders.</li>
          </ul>
        </CardContent>
      </Card>

      {/* Section 3: Technical Limitations & Disclaimers */}
      <Card className="shadow-flat border-hairline space-y-4">
        <CardHeader className="pb-3 border-none">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-xl">Engineering & Detection Limitations</CardTitle>
          </div>
          <p className="text-sm text-ink-muted">
            Responsible cybersecurity disclosure: what the Enhanced MVP can and cannot do.
          </p>
        </CardHeader>

        <CardContent className="space-y-3 pt-0 text-sm sm:text-base text-ink-muted leading-relaxed">
          <p>
            While CyberShield achieves high precision on known scam templates and structural URL anomalies, users must be aware of its boundaries:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-sm">
            <li><strong>Passive Parsing vs. Controlled Website Inspection:</strong> Standard URL analysis is passive and never connects to submitted links. Optional Website Content Inspection executes only upon explicit user consent through an SSRF-restricted Supabase Edge Function to capture a static HTML snapshot (no script execution, cookies, or form submission).</li>
            <li><strong>Metadata Analysis Only:</strong> Mobile app assessment evaluates declared permissions and distribution sources. It does not perform binary reverse-engineering or APK bytecode disassembly.</li>
            <li><strong>Absence of Threat is Not Proof of Safety:</strong> Sophisticated spear-phishing or zero-day tactics may bypass heuristic regex patterns. Always verify critical requests directly through trusted, verified channels.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
