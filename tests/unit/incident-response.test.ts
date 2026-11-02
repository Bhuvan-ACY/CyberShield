import { describe, it, expect } from 'vitest';
import {
  generateIncidentGuidance,
  INCIDENT_CATEGORIES,
} from '@/features/incident-response/data/decisionTree';
import { EVIDENCE_CHECKLISTS } from '@/features/incident-response/data/evidenceChecklists';

describe('Incident Response Decision Tree & Forensic Preservation', () => {
  it('covers all 8 defined incident categories in metadata and checklists', () => {
    expect(INCIDENT_CATEGORIES.length).toBe(8);

    INCIDENT_CATEGORIES.forEach((cat) => {
      const checklists = EVIDENCE_CHECKLISTS[cat.id];
      expect(checklists).toBeDefined();
      expect(checklists.length).toBeGreaterThan(0);
    });
  });

  it('triggers Golden Hour protocol for money transferred under 2 hours', () => {
    const guidance = generateIncidentGuidance('money_transferred', {
      time_elapsed: 'under_2h',
      payment_channel: 'upi',
      has_utr: 'yes',
    });

    expect(guidance.isGoldenHour).toBe(true);
    expect(guidance.headline).toContain('GOLDEN HOUR ALERT');
    expect(guidance.actions.some((a) => a.id === 'call_1930')).toBe(true);
    expect(guidance.evidenceChecklist.some((e) => e.id === 'utr_number')).toBe(true);
  });

  it('provides standard fraud escalation when transaction was over 24 hours ago', () => {
    const guidance = generateIncidentGuidance('money_transferred', {
      time_elapsed: 'over_24h',
      payment_channel: 'imps_neft',
    });

    expect(guidance.isGoldenHour).toBe(false);
    expect(guidance.headline).toContain('Financial Fraud Escalation');
    expect(guidance.actions.some((a) => a.id === 'file_portal_complaint')).toBe(true);
  });

  it('provides immediate disconnect and anti-escrow advice for digital arrest extortion', () => {
    const guidance = generateIncidentGuidance('digital_arrest', {
      call_active: 'active_now',
      paid_money: 'not_paid',
    });

    expect(guidance.headline).toContain('Digital Arrest');
    expect(guidance.actions.some((a) => a.id === 'disconnect_call')).toBe(true);
    expect(guidance.actions.some((a) => a.id === 'do_not_pay_escrow')).toBe(true);
    expect(guidance.evidenceChecklist.some((e) => e.id === 'fake_warrants')).toBe(true);
  });

  it('provides airplane mode and accessibility revocation steps for suspicious app installation', () => {
    const guidance = generateIncidentGuidance('suspicious_app', {
      permissions_granted: 'yes_granted',
      still_installed: 'yes_installed',
    });

    expect(guidance.headline).toContain('Trojan Application');
    expect(guidance.actions.some((a) => a.id === 'disconnect_internet')).toBe(true);
    expect(guidance.actions.some((a) => a.id === 'revoke_permissions_uninstall')).toBe(true);
  });
});
