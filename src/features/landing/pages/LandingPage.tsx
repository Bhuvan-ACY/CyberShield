import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

// 6 Dedicated Landing Sections styled per Cyber Defense Core (.stitch/DESIGN.md & DESIGNSYSTEM.md)
import { CyberShieldHero } from '../components/CyberShieldHero';
import { BeyondVisibleThreatSection } from '../components/BeyondVisibleThreatSection';
import { DetectionCapabilitiesSection } from '../components/DetectionCapabilitiesSection';
import { ThreatEvidenceWorkflowSection } from '../components/ThreatEvidenceWorkflowSection';
import { RiskAssessmentSection } from '../components/RiskAssessmentSection';
import { FinalCTASection } from '../components/FinalCTASection';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-surface text-on-surface font-sans antialiased selection:bg-primary-container selection:text-on-primary-container relative overflow-x-hidden">
      {/* Sticky Header / Navigation Bar */}
      <Header variant="landing" />

      {/* Main Content Flow (6 Sequential Chapters) */}
      <main className="w-full overflow-hidden">
        {/* SECTION 01 — CYBERSHIELD HERO */}
        <div id="overview">
          <CyberShieldHero />
        </div>

        {/* SECTION 02 — BEYOND THE VISIBLE THREAT */}
        <div id="threats">
          <BeyondVisibleThreatSection />
        </div>

        {/* SECTION 03 — ONE PLATFORM. MULTIPLE LAYERS OF DEFENSE */}
        <div id="phishing-analysis">
          <div id="digital-arrest">
            <DetectionCapabilitiesSection />
          </div>
        </div>

        {/* SECTION 04 — EVERY THREAT HAS EVIDENCE (WORKFLOW) */}
        <div id="how-it-works">
          <ThreatEvidenceWorkflowSection />
        </div>

        {/* SECTION 05 — UNDERSTAND THE RISK. TAKE ACTION */}
        <div id="scoring">
          <RiskAssessmentSection />
        </div>

        {/* SECTION 06 — YOUR DIGITAL SAFETY STARTS HERE */}
        <div id="safety">
          <FinalCTASection />
        </div>
      </main>

      {/* Footer */}
      <Footer variant="landing" />
    </div>
  );
};
