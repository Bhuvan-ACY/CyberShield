import React, { useEffect, useState, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenisScroll } from '@/hooks/useLenisScroll';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

// 6 Dedicated Storytelling Sections
import { CyberBackground } from '../components/CyberBackground';
import { CyberShieldHero } from '../components/CyberShieldHero';
import { BeyondVisibleThreatSection } from '../components/BeyondVisibleThreatSection';
import { DetectionCapabilitiesSection } from '../components/DetectionCapabilitiesSection';
import { ThreatEvidenceWorkflowSection } from '../components/ThreatEvidenceWorkflowSection';
import { RiskAssessmentSection } from '../components/RiskAssessmentSection';
import { FinalCTASection } from '../components/FinalCTASection';
import { ScrollProgressIndicator } from '../components/ScrollProgressIndicator';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage: React.FC = () => {
  // 1. Initialize Lenis smooth momentum scrolling integrated with GSAP ScrollTrigger
  useLenisScroll();

  const [currentSection, setCurrentSection] = useState<number>(1);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Respect reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      // Global Page Scroll Progress for Three.js camera & indicator
      ScrollTrigger.create({
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          setScrollProgress(self.progress);
        },
      });

      // Section-level tracking for 01-06 indicators
      const sectionIds = [
        'hero',
        'visible-threat',
        'capabilities',
        'evidence-pipeline',
        'risk-assessment',
        'final-cta',
      ];

      sectionIds.forEach((id, index) => {
        const el = document.getElementById(id);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setCurrentSection(index + 1),
          onEnterBack: () => setCurrentSection(index + 1),
        });

        // Entrance stagger animations for section content (if not reduced motion)
        if (!prefersReducedMotion && index > 0) {
          gsap.fromTo(
            el.querySelectorAll('h2, h3, p'),
            { opacity: 0, y: 25 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 75%',
                toggleActions: 'play none none none',
              },
            }
          );
        }
      });
    }, containerRef);

    return () => {
      ctx.revert(); // Complete GSAP cleanup to avoid memory leaks & duplicate triggers
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-black text-neutral-100 font-sans antialiased selection:bg-white/20 selection:text-white relative overflow-x-hidden"
    >
      {/* Cyber Heuristic Letter Glitch Atmospheric Background */}
      <CyberBackground scrollProgress={scrollProgress} centerFade={0.4} edgeFade={0.25} opacity={0.35} />

      {/* Floating Section Progress Indicator (01 / 06) */}
      <ScrollProgressIndicator
        currentSection={currentSection}
        totalSections={6}
        progressPercent={scrollProgress * 100}
      />

      {/* Sticky Frosted Header / Navigation Bar */}
      <Header variant="landing" />

      {/* Main Scroll Storytelling Flow (6 Sequential Chapters) */}
      <main className="relative z-10 space-y-0">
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

      {/* Minimal Unified Public Footer with Authentic Brand Lockup */}
      <div className="relative z-10">
        <Footer variant="landing" />
      </div>
    </div>
  );
};
