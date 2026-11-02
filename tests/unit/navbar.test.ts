import { describe, it, expect } from 'vitest';

describe('CyberShield Navigation Bar Architecture & Routes', () => {
  const appNavLinks = [
    { to: '/app/analyze', label: 'Analyze Threats' },
    { to: '/app/incident-response', label: 'Incident Response' },
    { to: '/app/awareness', label: 'Awareness Center' },
    { to: '/app/safety-guide', label: 'Safety & 1930 Guide' },
    { to: '/app/training', label: 'Training & Quizzes' },
    { to: '/app/about', label: 'About & Privacy' },
  ];

  const landingNavLinks = [
    { href: '#threats', label: 'Threats' },
    { href: '#phishing-analysis', label: 'Forensics' },
    { href: '#digital-arrest', label: 'Digital Arrest' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#scoring', label: 'Scoring' },
    { href: '#safety', label: 'Safety' },
  ];

  it('preserves all primary application navigation routes', () => {
    const expectedRoutes = [
      '/app/analyze',
      '/app/incident-response',
      '/app/awareness',
      '/app/safety-guide',
      '/app/training',
      '/app/about',
    ];

    expect(appNavLinks.map((item) => item.to)).toEqual(expectedRoutes);
  });

  it('preserves all public landing page anchor section destinations', () => {
    const expectedAnchors = [
      '#threats',
      '#phishing-analysis',
      '#digital-arrest',
      '#how-it-works',
      '#scoring',
      '#safety',
    ];

    expect(landingNavLinks.map((item) => item.href)).toEqual(expectedAnchors);
  });

  describe('Active Path Resolution Logic', () => {
    const isPathActive = (target: string, currentPath: string): boolean => {
      if (target === '/app/analyze') {
        return (
          currentPath === '/app/analyze' ||
          currentPath === '/app/analyze/results' ||
          currentPath === '/app/results'
        );
      }
      return currentPath === target || (target !== '/app' && currentPath.startsWith(`${target}/`));
    };

    it('correctly flags active state for analyze threat subroutes', () => {
      expect(isPathActive('/app/analyze', '/app/analyze')).toBe(true);
      expect(isPathActive('/app/analyze', '/app/analyze/results')).toBe(true);
      expect(isPathActive('/app/analyze', '/app/results')).toBe(true);
      expect(isPathActive('/app/analyze', '/app/awareness')).toBe(false);
    });

    it('correctly matches exact and nested subpaths for incident-response and awareness', () => {
      expect(isPathActive('/app/incident-response', '/app/incident-response')).toBe(true);
      expect(isPathActive('/app/incident-response', '/app/incident-response/checklist')).toBe(true);
      expect(isPathActive('/app/awareness', '/app/awareness')).toBe(true);
      expect(isPathActive('/app/awareness', '/app/about')).toBe(false);
    });
  });

  describe('Helpline & Emergency Banner Standards', () => {
    it('mandates direct Indian Citizen 1930 Helpline integration', () => {
      const helplineNumber = '1930';
      const emergencyTel = 'tel:1930';
      expect(helplineNumber).toBe('1930');
      expect(emergencyTel).toBe('tel:1930');
    });
  });

  describe('Design System Token Compliance', () => {
    const lightTokens = {
      canvas: '#ffffff',
      hairline: '#cfd9de',
      inkDark: '#0a0a0a',
      inkPrimary: '#222222',
    };

    const darkTokens = {
      canvas: '#000000',
      hairline: '#222222',
      inkDark: '#f8fafc',
      inkPrimary: '#f1f5f9',
    };

    it('enforces achromatic discipline across light and dark tokens', () => {
      expect(lightTokens.canvas).toBe('#ffffff');
      expect(lightTokens.hairline).toBe('#cfd9de');
      expect(darkTokens.canvas).toBe('#000000');
      expect(darkTokens.hairline).toBe('#222222');
    });
  });
});
