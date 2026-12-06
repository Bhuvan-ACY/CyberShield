import { ThreatIndicator, RiskTier, ThreatCategory, ActionableRecommendation } from '../types';

/**
 * Generates structured, prioritized recommendations based on detected indicators and threat category.
 */
export function generateStructuredRecommendations(
  indicators: ThreatIndicator[],
  tier: RiskTier,
  primaryCategory: ThreatCategory
): ActionableRecommendation[] {
  const recommendations: ActionableRecommendation[] = [];
  const ruleIds = new Set(indicators.map((i) => i.ruleId));

  // --- 1. DIGITAL ARREST SCAMS ---
  if (
    ruleIds.has('RULE_ARREST_AGENCY') ||
    ruleIds.has('RULE_ARREST_COERCION') ||
    ruleIds.has('RULE_ARREST_ISOLATION') ||
    ruleIds.has('RULE_ARREST_EXTORTION') ||
    ruleIds.has('RULE_CONTENT_ARREST_AGENCY') ||
    ruleIds.has('RULE_CONTENT_ARREST_COERCION') ||
    ruleIds.has('RULE_CONTENT_ARREST_ISOLATION') ||
    ruleIds.has('RULE_CONTENT_ARREST_EXTORTION') ||
    primaryCategory === 'digital_arrest'
  ) {
    recommendations.push({
      id: 'REC_ARREST_DISCONNECT',
      title: 'Sever Contact Immediately (Do Not Comply)',
      priority: 'immediate',
      category: 'digital_arrest',
      actionInstructions:
        'Disconnect the WhatsApp, Skype, or audio call immediately. Turn off your webcam and block the caller. Do not allow them to keep you under surveillance.',
      explanation:
        'Syndicates rely on continuous psychological isolation and visual intimidation to prevent you from contacting family, lawyers, or local police.',
      relatedRuleIds: ['RULE_ARREST_AGENCY', 'RULE_ARREST_ISOLATION'],
    });

    recommendations.push({
      id: 'REC_ARREST_NO_ESCROW',
      title: 'Never Transfer Money to Supposed "Clearance Accounts"',
      priority: 'immediate',
      category: 'digital_arrest',
      actionInstructions:
        'Do not transfer money into any "RBI verification account", "police clearance bond", or temporary escrow account. Indian police agencies never demand money to verify innocence.',
      explanation:
        'Any demand to transfer personal savings to clear your name or avoid arrest is 100% fraudulent extortion.',
      relatedRuleIds: ['RULE_ARREST_EXTORTION', 'RULE_ARREST_COERCION'],
    });

    recommendations.push({
      id: 'REC_ARREST_CALL_1930',
      title: 'Report Incident to National Cyber Crime Helpline (1930)',
      priority: 'next_steps',
      category: 'digital_arrest',
      actionInstructions:
        'Dial 1930 immediately or file a report at cybercrime.gov.in. If funds were transferred, rapid reporting within the "golden hour" allows law enforcement to freeze recipient accounts.',
      explanation:
        'The Indian Cyber Crime Coordination Centre (I4C) coordinates directly with banks and telcos to trace extortion rings.',
      relatedRuleIds: ['RULE_ARREST_AGENCY', 'RULE_ARREST_EXTORTION'],
      officialResource: {
        name: 'National Cyber Crime Reporting Portal',
        url: 'https://cybercrime.gov.in',
        phone: '1930',
      },
    });

    recommendations.push({
      id: 'REC_ARREST_CHAKSHU',
      title: 'Report Caller Details on DoT Chakshu Portal',
      priority: 'preventive',
      category: 'digital_arrest',
      actionInstructions:
        'Report the calling number, WhatsApp handle, and payment details on Sanchar Saathi (Chakshu) to get the fraudulent connection blocked nationwide.',
      explanation:
        'Reporting telecommunication misuse aids telecom authorities in blocking IMEI numbers and mobile connections used by scam call centers.',
      relatedRuleIds: ['RULE_ARREST_AGENCY'],
      officialResource: {
        name: 'DoT Sanchar Saathi Chakshu',
        url: 'https://sancharsaathi.gov.in/sfc/',
      },
    });
  }

  // --- 2. PHISHING & CREDENTIAL THEFT ---
  if (
    ruleIds.has('RULE_PHISH_OTP') ||
    ruleIds.has('RULE_PHISH_SUSP_LINK_REQUEST') ||
    ruleIds.has('RULE_PHISH_KYC') ||
    ruleIds.has('RULE_CONTENT_PHISH_OTP') ||
    ruleIds.has('RULE_CONTENT_PHISH_LINK_REQUEST') ||
    ruleIds.has('RULE_CONTENT_PHISH_KYC') ||
    ruleIds.has('RULE_CONTENT_CREDENTIAL_HARVEST') ||
    ruleIds.has('RULE_CONTENT_SENSITIVE_COLLECTOR') ||
    ruleIds.has('RULE_CONTENT_CROSS_ORIGIN_FORM') ||
    ruleIds.has('RULE_CONTENT_INSECURE_LOGIN') ||
    ruleIds.has('RULE_CONTENT_MIXED_HTTP_FORM')
  ) {
    recommendations.push({
      id: 'REC_PHISH_KEEP_OTP_SECRET',
      title: 'Do Not Disclose OTPs, Passwords, or PINs',
      priority: 'immediate',
      category: 'phishing',
      actionInstructions:
        'Do NOT share the OTP or enter banking passwords or PINs on suspicious pages, and do not click confirmation links. If you already shared an OTP, contact your bank immediately to freeze your account/cards.',
      explanation:
        'An OTP or account password authorizes access directly to your account; phishing forms transmit submitted inputs directly to attackers.',
      relatedRuleIds: ['RULE_PHISH_OTP', 'RULE_CONTENT_PHISH_OTP', 'RULE_CONTENT_SENSITIVE_COLLECTOR', 'RULE_CONTENT_CREDENTIAL_HARVEST'],
    });

    recommendations.push({
      id: 'REC_PHISH_OFFICIAL_PORTAL',
      title: 'Verify Organization Identity via Official Channels',
      priority: 'next_steps',
      category: 'phishing',
      actionInstructions:
        'Verify the organization independently through its official mobile app or manually typed official website before acting on KYC, verification, or account suspension warnings.',
      explanation:
        'Links in SMS, emails, or search ads frequently lead to cloned credential-harvesting portals.',
      relatedRuleIds: ['RULE_PHISH_KYC', 'RULE_PHISH_SUSP_LINK_REQUEST', 'RULE_CONTENT_PHISH_KYC'],
    });

    if (
      ruleIds.has('RULE_PHISH_OTP') ||
      ruleIds.has('RULE_CONTENT_PHISH_OTP') ||
      ruleIds.has('RULE_CONTENT_SENSITIVE_COLLECTOR')
    ) {
      recommendations.push({
        id: 'REC_PHISH_FREEZE_ACCOUNT',
        title: 'Emergency Account Freeze if Credentials Disclosed',
        priority: 'immediate',
        category: 'phishing',
        actionInstructions:
          'If you already shared your credentials or OTP, immediately call your bank to block debit cards, net banking access, and UPI VPAs.',
        explanation:
          'Freezing digital access halts automated unauthorized fund drain before attackers can transfer money out.',
        relatedRuleIds: ['RULE_PHISH_OTP', 'RULE_CONTENT_PHISH_OTP'],
      });
    }
  }

  // --- 3. FINANCIAL FRAUD & ADVANCE-FEE SCAMS ---
  if (
    ruleIds.has('RULE_FIN_ADVANCE_FEE') ||
    ruleIds.has('RULE_FIN_INVESTMENT_LURE') ||
    ruleIds.has('RULE_FIN_URGENT_TRANSFER') ||
    ruleIds.has('RULE_CONTENT_FIN_ADVANCE_FEE') ||
    ruleIds.has('RULE_CONTENT_FIN_INVESTMENT_LURE') ||
    ruleIds.has('RULE_CONTENT_FIN_URGENT_TRANSFER') ||
    ruleIds.has('RULE_CONTENT_FIN_UNSOLICITED_CREDENTIALS') ||
    primaryCategory === 'financial_fraud'
  ) {
    recommendations.push({
      id: 'REC_FIN_NEVER_PAY_FEE',
      title: 'Refuse Upfront Processing or Clearance Fees',
      priority: 'immediate',
      category: 'financial_fraud',
      actionInstructions:
        'Do not pay any advance fee, processing fee, or tax deposit to release funds. Legitimate refunds and prizes NEVER require upfront payments.',
      explanation:
        'Advance-fee fraud extracts money under false pretenses; no prize, loan, or refund will ever be delivered.',
      relatedRuleIds: ['RULE_FIN_ADVANCE_FEE'],
    });

    recommendations.push({
      id: 'REC_FIN_VERIFY_SEBI',
      title: 'Verify Investment Platforms with SEBI / RBI',
      priority: 'preventive',
      category: 'financial_fraud',
      actionInstructions:
        'Verify financial brokers and investment portals on SEBI (sebi.gov.in) before committing funds. Never invest in unregulated Telegram trading pools.',
      explanation:
        'Guaranteed daily returns and high-yield task programs are signature patterns of fraudulent Ponzi schemes.',
      relatedRuleIds: ['RULE_FIN_INVESTMENT_LURE'],
      officialResource: {
        name: 'Securities and Exchange Board of India (SEBI)',
        url: 'https://www.sebi.gov.in',
      },
    });
  }

  // --- 4. SUSPICIOUS URLS, LOOKALIKE DOMAINS & BRAND MISMATCHES ---
  const hasBrandContentMismatch = Array.from(ruleIds).some((id) =>
    id.startsWith('RULE_CONTENT_BRAND_MISMATCH_')
  );
  if (
    ruleIds.has('RULE_URL_LOOKALIKE') ||
    ruleIds.has('RULE_URL_IP_HOST') ||
    ruleIds.has('RULE_URL_SUSP_TLD') ||
    ruleIds.has('RULE_URL_BRAND_IN_PATH') ||
    ruleIds.has('RULE_URL_SHORTENER') ||
    ruleIds.has('RULE_URL_EMBED_AUTH') ||
    ruleIds.has('RULE_URL_PUNYCODE') ||
    ruleIds.has('RULE_URL_REDIRECT_PARAM') ||
    ruleIds.has('RULE_URL_OBFUSCATION') ||
    ruleIds.has('RULE_CONTENT_SUSPICIOUS_EXTERNAL_LINKS') ||
    hasBrandContentMismatch
  ) {
    recommendations.push({
      id: 'REC_URL_DO_NOT_CLICK',
      title: 'Do Not Enter Credentials or Download Files from This Website',
      priority: 'immediate',
      category: 'url',
      actionInstructions:
        'Close the website tab safely, do not submit forms or passwords, and avoid downloading APKs or executable installers offered on this domain.',
      explanation:
        'Suspicious domain structures, lookalike branding, or flagged outbound links indicate elevated phishing or malware delivery risk.',
      relatedRuleIds: ['RULE_URL_LOOKALIKE', 'RULE_URL_IP_HOST', 'RULE_URL_SUSP_TLD', 'RULE_CONTENT_SUSPICIOUS_EXTERNAL_LINKS'],
    });

    recommendations.push({
      id: 'REC_URL_TYPE_OFFICIAL_ADDRESS',
      title: 'Navigate Exclusively via Verified Domain Addresses',
      priority: 'preventive',
      category: 'url',
      actionInstructions:
        'Verify the organization’s identity through independently obtained official channels and manually enter trusted addresses (e.g., sbi.co.in, hdfcbank.com, incometax.gov.in).',
      explanation:
        'Manually navigating to independently verified domains prevents falling victim to typosquatting, brand impersonation, and deceptive redirect parameters.',
      relatedRuleIds: ['RULE_URL_LOOKALIKE', 'RULE_URL_BRAND_IN_PATH'],
    });
  }

  // --- 5. MOBILE APP METADATA & PERMISSIONS ---
  if (ruleIds.has('RULE_APP_SOURCE') || ruleIds.has('RULE_APP_ACCESSIBILITY') || ruleIds.has('RULE_APP_SMS')) {
    recommendations.push({
      id: 'REC_APP_UNINSTALL_APK',
      title: 'Uninstall Sideloaded APK and Revoke Permissions',
      priority: 'immediate',
      category: 'app_metadata',
      actionInstructions:
        'Uninstall the third-party APK application immediately. Navigate to Android Settings > Accessibility and Settings > Apps to revoke permissions.',
      explanation:
        'Malicious APKs requesting Accessibility Services or SMS access can intercept incoming OTPs and remotely manipulate banking interfaces.',
      relatedRuleIds: ['RULE_APP_ACCESSIBILITY', 'RULE_APP_SMS', 'RULE_APP_SOURCE'],
    });
  }

  // --- 6. GENERAL BASELINE HYGIENE (when zero or minimal indicators) ---
  if (recommendations.length === 0) {
    recommendations.push({
      id: 'REC_GENERAL_VERIFY_CHANNELS',
      title: 'Verify Independent Contact Channels',
      priority: 'preventive',
      category: 'general',
      actionInstructions:
        'Always cross-check unexpected notifications by contacting the service provider through official customer care numbers on their genuine website.',
      explanation:
        'Independent channel verification confirms whether a message is an authentic service communication.',
      relatedRuleIds: [],
    });

    recommendations.push({
      id: 'REC_GENERAL_SECURITY_HYGIENE',
      title: 'Maintain Multi-Factor Authentication & Device Security',
      priority: 'preventive',
      category: 'general',
      actionInstructions:
        'Ensure biometrics or authenticator apps (TOTP) are enabled on your primary banking, email, and social media accounts.',
      explanation:
        'Multi-factor authentication prevents unauthorized account takeovers even in the event of password exposure.',
      relatedRuleIds: [],
    });
  }

  // If high or very_high tier, ensure evidence preservation step is present
  if (tier === 'high' || tier === 'very_high') {
    recommendations.push({
      id: 'REC_PRESERVE_EVIDENCE',
      title: 'Preserve Complete Incident Evidence',
      priority: 'next_steps',
      category: primaryCategory,
      actionInstructions:
        'Take full screenshots of SMS messages, WhatsApp chats, caller ID screens, UPI transaction IDs, and sender numbers before deleting or blocking.',
      explanation:
        'Accurate digital evidence timestamps and screenshots are critical for cyber crime investigators and bank chargeback dispute resolutions.',
      relatedRuleIds: [],
    });
  }

  return recommendations;
}

/**
 * Backwards-compatible action checklist generator returning plain text strings
 */
export function generateActionChecklist(
  indicators: ThreatIndicator[],
  tier: RiskTier,
  primaryCategory: ThreatCategory = 'general'
): string[] {
  const structured = generateStructuredRecommendations(indicators, tier, primaryCategory);
  return structured.map((r) => `${r.title}: ${r.actionInstructions}`);
}
