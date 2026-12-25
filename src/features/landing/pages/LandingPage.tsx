import React from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

// 6 Dedicated Landing Sections styled per Tessel Desk (.stitch/DESIGN.md & DESIGNSYSTEM.md)
import { CyberShieldHero } from '../components/CyberShieldHero';
import { BeyondVisibleThreatSection } from '../components/BeyondVisibleThreatSection';
import { DetectionCapabilitiesSection } from '../components/DetectionCapabilitiesSection';
import { ThreatEvidenceWorkflowSection } from '../components/ThreatEvidenceWorkflowSection';
import { RiskAssessmentSection } from '../components/RiskAssessmentSection';
import { FinalCTASection } from '../components/FinalCTASection';

export const LandingPage: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col bg-surface text-on-surface font-sans antialiased selection:bg-primary-container selection:text-on-primary-container relative overflow-x-hidden">
      {/* Sticky Header / Navigation Bar */}
      <Header variant="landing" />

      {/* Main Content Flow (6 Sequential Chapters) */}
      <main className="w-full overflow-hidden">
        {/* SECTION 01 — CYBERSHIELD HERO */}
        <div id="overview">
          <CyberShieldHero />
        </div>

        {/* SECTION 02 — BEYOND THE VISIBLE THREAT */}
        <ScrollReveal>
          <div id="threats">
            <BeyondVisibleThreatSection />
          </div>
        </ScrollReveal>

        {/* SECTION 03 — ONE PLATFORM. MULTIPLE LAYERS OF DEFENSE */}
        <ScrollReveal>
          <div id="phishing-analysis">
            <div id="digital-arrest">
              <DetectionCapabilitiesSection />
            </div>
          </div>
        </ScrollReveal>

        {/* SECTION 04 — EVERY THREAT HAS EVIDENCE (WORKFLOW) */}
        <ScrollReveal>
          <div id="how-it-works">
            <ThreatEvidenceWorkflowSection />
          </div>
        </ScrollReveal>

        {/* SECTION 05 — UNDERSTAND THE RISK. TAKE ACTION */}
        <ScrollReveal>
          <div id="scoring">
            <RiskAssessmentSection />
          </div>
        </ScrollReveal>

        {/* SECTION 06 — YOUR DIGITAL SAFETY STARTS HERE */}
        <ScrollReveal>
          <div id="safety">
            <FinalCTASection />
          </div>
        </ScrollReveal>
      </main>

      {/* Footer */}
      <Footer variant="landing" />
    </div>
  );
};
