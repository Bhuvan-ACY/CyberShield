import {
  IncidentCategory,
  IncidentCategoryMeta,
  IncidentQuestion,
  IncidentGuidanceResult,
  PrioritizedAction,
} from '../types';
import { EVIDENCE_CHECKLISTS } from './evidenceChecklists';

export const INCIDENT_CATEGORIES: IncidentCategoryMeta[] = [
  {
    id: 'money_transferred',
    title: 'Money Transferred / Bank Fraud',
    shortDesc: 'Funds sent via UPI, IMPS, or Card under coercion or deception',
    iconName: 'CreditCard',
    urgencyLevel: 'critical',
  },
  {
    id: 'digital_arrest',
    title: 'Digital Arrest / Police Extortion',
    shortDesc: 'Threatened with arrest by fake Police, CBI, ED, or Customs officers',
    iconName: 'ShieldAlert',
    urgencyLevel: 'critical',
  },
  {
    id: 'otp_shared',
    title: 'OTP / Verification PIN Disclosed',
    shortDesc: 'Shared banking or login OTP with a caller or on a web form',
    iconName: 'Key',
    urgencyLevel: 'critical',
  },
  {
    id: 'credentials_shared',
    title: 'Password / Net Banking Shared',
    shortDesc: 'Entered password on a phishing portal or told it to a caller',
    iconName: 'Lock',
    urgencyLevel: 'high',
  },
  {
    id: 'suspicious_app',
    title: 'Suspicious App / APK Installed',
    shortDesc: 'Installed app from APK link, WhatsApp, or remote-access tool',
    iconName: 'Smartphone',
    urgencyLevel: 'high',
  },
  {
    id: 'suspicious_link',
    title: 'Suspicious Link Clicked',
    shortDesc: 'Opened an unknown or deceptive link from SMS, email, or chat',
    iconName: 'Link',
    urgencyLevel: 'moderate',
  },
  {
    id: 'identity_theft',
    title: 'Aadhaar / Identity Documents Shared',
    shortDesc: 'Sent Aadhaar, PAN card, or biometric details to unverified parties',
    iconName: 'UserCheck',
    urgencyLevel: 'moderate',
  },
  {
    id: 'suspicious_message',
    title: 'Suspicious Message Received (No Action Taken)',
    shortDesc: 'Received threatening or prize SMS/WhatsApp but have not clicked or paid',
    iconName: 'MessageSquare',
    urgencyLevel: 'low',
  },
];

export const INCIDENT_QUESTIONS: Record<IncidentCategory, IncidentQuestion[]> = {
  money_transferred: [
    {
      id: 'time_elapsed',
      question: 'When did the fraudulent transaction take place?',
      helpText: 'Reporting within 2 hours ("Golden Hour") dramatically improves chances of freezing funds across Indian banks.',
      options: [
        { id: 'under_2h', label: 'Within the last 2 hours (Golden Hour)', isHighRisk: true },
        { id: '2_to_24h', label: 'Between 2 and 24 hours ago' },
        { id: 'over_24h', label: 'More than 24 hours ago' },
      ],
    },
    {
      id: 'payment_channel',
      question: 'Which payment channel was used?',
      options: [
        { id: 'upi', label: 'UPI (Google Pay, PhonePe, Paytm, BHIM)' },
        { id: 'imps_neft', label: 'Net Banking IMPS / NEFT / RTGS' },
        { id: 'debit_credit_card', label: 'Debit or Credit Card Transaction' },
        { id: 'atm_withdrawal', label: 'ATM / Cash Card Withdrawal' },
      ],
    },
    {
      id: 'has_utr',
      question: 'Do you have the 12-digit transaction UTR / Reference number?',
      helpText: 'Bank fraud desks and the 1930 portal require the UTR to track the destination bank account.',
      options: [
        { id: 'yes', label: 'Yes, I have the UTR / RRN from SMS or bank app' },
        { id: 'no', label: 'No, I need help finding it' },
      ],
    },
  ],

  digital_arrest: [
    {
      id: 'call_active',
      question: 'Are you currently on a video call or under call monitoring?',
      helpText: 'Extortionists command victims to keep their camera on and stay isolated in a closed room.',
      options: [
        { id: 'active_now', label: 'Yes, they are calling or demanding I stay on call now', isHighRisk: true },
        { id: 'disconnected', label: 'No, the call has ended or I disconnected' },
      ],
    },
    {
      id: 'paid_money',
      question: 'Did you transfer any money to their "clearing / RBI verification" account?',
      options: [
        { id: 'yes_paid', label: 'Yes, I made a transfer to verify my funds', isHighRisk: true },
        { id: 'not_paid', label: 'No, I have not sent any money yet' },
      ],
    },
  ],

  otp_shared: [
    {
      id: 'time_since_otp',
      question: 'How long ago was the OTP shared?',
      options: [
        { id: 'just_now', label: 'Just now (Under 15 minutes ago)', isHighRisk: true },
        { id: 'recent', label: 'Between 15 minutes and 2 hours ago' },
        { id: 'earlier', label: 'Earlier today or yesterday' },
      ],
    },
    {
      id: 'account_type',
      question: 'What was the OTP generated for?',
      options: [
        { id: 'bank_transfer', label: 'Banking debit / UPI / Net banking authentication', isHighRisk: true },
        { id: 'sim_swap', label: 'Aadhaar authentication or SIM swap / eSIM verification', isHighRisk: true },
        { id: 'social_email', label: 'WhatsApp, Telegram, or Email login' },
      ],
    },
  ],

  credentials_shared: [
    {
      id: 'account_nature',
      question: 'Which credentials were leaked or entered?',
      options: [
        { id: 'bank_portal', label: 'Bank customer ID, Net Banking password, or ATM PIN', isHighRisk: true },
        { id: 'primary_email', label: 'Primary Gmail / Apple ID / Microsoft email account' },
        { id: 'social_media', label: 'Social Media (WhatsApp, Instagram, Facebook)' },
      ],
    },
    {
      id: 'password_changed',
      question: 'Have you changed your password since entering it?',
      options: [
        { id: 'no', label: 'No, I have not changed it yet', isHighRisk: true },
        { id: 'yes', label: 'Yes, changed from a separate clean device' },
      ],
    },
  ],

  suspicious_app: [
    {
      id: 'permissions_granted',
      question: 'Did the app ask for Accessibility Service or Device Admin privileges?',
      helpText: 'Malicious banking trojans use Accessibility to read OTPs and simulate touch gestures.',
      options: [
        { id: 'yes_granted', label: 'Yes, enabled in Settings as instructed', isHighRisk: true },
        { id: 'standard_only', label: 'Only standard permissions (storage, camera)' },
        { id: 'not_sure', label: 'Not sure / can not recall' },
      ],
    },
    {
      id: 'still_installed',
      question: 'Is the application currently installed on your mobile device?',
      options: [
        { id: 'yes_installed', label: 'Yes, still on the phone', isHighRisk: true },
        { id: 'uninstalled', label: 'No, I have already uninstalled it' },
      ],
    },
  ],

  suspicious_link: [
    {
      id: 'entered_details',
      question: 'After opening the link, did you enter any details or download a file?',
      options: [
        { id: 'nothing_entered', label: 'Just viewed the page, entered no details and downloaded nothing' },
        { id: 'entered_details', label: 'Entered phone, name, or bank details', isHighRisk: true },
        { id: 'downloaded_file', label: 'Downloaded an APK or unknown file', isHighRisk: true },
      ],
    },
  ],

  identity_theft: [
    {
      id: 'document_type',
      question: 'Which identity document or details were compromised?',
      options: [
        { id: 'aadhaar_biometric', label: 'Full Aadhaar photocopy or Aadhaar OTP', isHighRisk: true },
        { id: 'pan_card', label: 'PAN Card number or scan copy' },
        { id: 'passport_dl', label: 'Passport or Driving License scan' },
      ],
    },
  ],

  suspicious_message: [
    {
      id: 'message_action',
      question: 'Have you interacted with the sender in any way?',
      options: [
        { id: 'no_interaction', label: 'No interaction, just received the message' },
        { id: 'replied_sms', label: 'Replied to the message via SMS or WhatsApp' },
      ],
    },
  ],
};

export function generateIncidentGuidance(
  category: IncidentCategory,
  answers: Record<string, string>
): IncidentGuidanceResult {
  const actions: PrioritizedAction[] = [];
  let isGoldenHour = false;
  let headline = '';
  let summary = '';

  const evidenceChecklist = EVIDENCE_CHECKLISTS[category] || [];

  switch (category) {
    case 'money_transferred': {
      isGoldenHour = answers['time_elapsed'] === 'under_2h';
      headline = isGoldenHour
        ? 'GOLDEN HOUR ALERT: Immediate Action Required to Freeze Funds'
        : 'Financial Fraud Escalation & Recovery Protocol';
      summary = isGoldenHour
        ? 'Because your transaction occurred within the last 2 hours, Indian cybercrime units and partner banks can initiate automated lien-marking across intermediary beneficiary accounts via the I4C CFCFRMS network.'
        : 'Report the transaction immediately to your bank and file a formal cybercrime complaint on the National Cyber Crime Reporting Portal with transaction UTR numbers.';

      actions.push({
        id: 'call_1930',
        title: 'Call National Cybercrime Helpline 1930 Immediately',
        urgency: 'immediate',
        instructions:
          'Dial 1930 from your registered mobile phone. Keep your bank name, account number, debit card number, transaction time, and 12-digit UTR ready. The operator initiates an immediate freeze request in the banking network.',
        officialContact: {
          name: 'National Cyber Crime Helpline',
          phone: '1930',
          url: 'https://cybercrime.gov.in',
        },
      });

      actions.push({
        id: 'contact_bank_fraud',
        title: 'Notify Your Bank Fraud Desk & Request Dispute Filing',
        urgency: 'immediate',
        instructions:
          'Contact your bank customer care or visit the nearest branch. Request the fraud desk to file an unauthorized transaction dispute, freeze your net banking, and issue a formal complaint ticket number.',
      });

      actions.push({
        id: 'file_portal_complaint',
        title: 'File Formal Cyber Crime Complaint at cybercrime.gov.in',
        urgency: 'next_steps',
        instructions:
          'Within 24 hours of calling 1930, log in to cybercrime.gov.in to confirm details and upload bank statements, transaction screenshots, and scam chats to generate an official acknowledgement receipt.',
        officialContact: {
          name: 'National Cyber Crime Reporting Portal',
          url: 'https://cybercrime.gov.in',
        },
      });
      break;
    }

    case 'digital_arrest': {
      headline = 'CRITICAL: Digital Arrest Coercion Tactic Detected';
      summary =
        'Indian law enforcement (Police, CBI, ED, NIA, Courts, RBI) NEVER conducts arrests, judicial hearings, or asset clearances over Skype, WhatsApp, or video calls. There is NO legal provision for "Digital Arrest" under Indian Law.';

      actions.push({
        id: 'disconnect_call',
        title: 'Disconnect Video Call & Block Extortionist Numbers',
        urgency: 'immediate',
        instructions:
          'Immediately hang up the video call. Do NOT stay in isolation. Inform trusted family members or neighbors right away. The extortionists rely on fear and privacy to manipulate you.',
      });

      actions.push({
        id: 'do_not_pay_escrow',
        title: 'Never Send "Verification / Escrow" Funds',
        urgency: 'immediate',
        instructions:
          'No government officer will ever ask you to deposit money into a "temporary RBI account" or "Supreme Court clearance ledger." Any account they provide is a mule account.',
      });

      actions.push({
        id: 'report_chakshu_1930',
        title: 'Report Impersonators to Police & DoT Chakshu',
        urgency: 'next_steps',
        instructions:
          'Report the caller numbers to the DoT Chakshu facility to trigger telecom suspension, and call 1930 or visit your local police station if you transferred money.',
        officialContact: {
          name: 'DoT Chakshu Facility',
          url: 'https://sancharsaathi.gov.in/sfc/',
        },
      });
      break;
    }

    case 'otp_shared': {
      isGoldenHour = answers['time_since_otp'] === 'just_now';
      headline = 'URGENT: Block Affected Account & Cards Immediately';
      summary =
        'An OTP grants instant authorization to debit funds or bind a new mobile device. Immediate session termination is required.';

      actions.push({
        id: 'block_card_banking',
        title: 'Temporarily Block Card / Net Banking via SMS or App',
        urgency: 'immediate',
        instructions:
          'Use your bank official mobile app to freeze debit/credit cards and disable UPI/Net Banking, or send your bank official SMS block keyword (e.g. BLOCK to bank shortcode).',
      });

      actions.push({
        id: 'check_transactions',
        title: 'Verify Account Balance & Recent Debits',
        urgency: 'immediate',
        instructions:
          'Check your account balance immediately. If any debit occurred, note the UTR number and dial 1930 immediately.',
        officialContact: {
          name: 'Cyber Crime Helpline',
          phone: '1930',
        },
      });
      break;
    }

    case 'credentials_shared': {
      headline = 'High Priority: Rotate Password & Terminate Active Sessions';
      summary =
        'Your password has been exposed to unauthorized parties. Change it immediately using a secure device.';

      actions.push({
        id: 'change_password_clean_device',
        title: 'Change Password from a Clean Device',
        urgency: 'immediate',
        instructions:
          'Log in only through the genuine official application or verified URL. Change your password to a strong, unique 16+ character passphrase.',
      });

      actions.push({
        id: 'logout_all_sessions',
        title: 'Select "Log Out of All Other Devices / Sessions"',
        urgency: 'immediate',
        instructions:
          'In account security settings, click "Sign out of all sessions" to instantly revoke any token the attacker might have captured.',
      });

      actions.push({
        id: 'enable_mfa',
        title: 'Enable Two-Factor Authentication (MFA / 2FA)',
        urgency: 'next_steps',
        instructions:
          'Activate two-factor authentication, preferably using an authenticator app (Google Authenticator, Aegis) rather than SMS.',
      });
      break;
    }

    case 'suspicious_app': {
      headline = 'Mobile Security: Contain Potential Trojan Application';
      summary =
        'Sideloaded APKs claiming to be subsidy apps, electricity portals, or customer support utilities often contain banking spyware capable of intercepting SMS and monitoring keystrokes.';

      actions.push({
        id: 'disconnect_internet',
        title: 'Switch Device to Airplane Mode Immediately',
        urgency: 'immediate',
        instructions:
          'Turn on Airplane mode and disconnect Wi-Fi. This cuts off communication between the malicious app and the attacker Command & Control (C2) server.',
      });

      actions.push({
        id: 'revoke_permissions_uninstall',
        title: 'Revoke Device Admin & Uninstall the App',
        urgency: 'immediate',
        instructions:
          'Navigate to Android Settings > Apps > Special App Access > Device Admin Apps. Revoke admin rights for the suspicious app, then go to App Info and click Uninstall.',
      });

      actions.push({
        id: 'check_play_protect',
        title: 'Run Google Play Protect Full Scan',
        urgency: 'next_steps',
        instructions:
          'Open Google Play Store, tap your profile icon > Play Protect > Scan to detect any auxiliary malware packages.',
      });
      break;
    }

    case 'suspicious_link': {
      headline = 'Precautionary Security Protocol for Link Exposure';
      summary =
        answers['entered_details'] === 'nothing_entered'
          ? 'Because no details were entered and no files were downloaded, the risk of immediate compromise is low. Modern browsers prevent arbitrary code execution on page view alone.'
          : 'If you entered credentials or personal data, treat those credentials as compromised and rotate them immediately.';

      if (answers['entered_details'] === 'entered_details') {
        actions.push({
          id: 'rotate_entered_creds',
          title: 'Rotate Credentials Entered on the Fake Portal',
          urgency: 'immediate',
          instructions:
            'Go to the genuine official website directly (type the known domain) and change the password or PIN you typed into the phishing page.',
        });
      }

      actions.push({
        id: 'clear_cache_cookies',
        title: 'Clear Browser Cache & Session Storage',
        urgency: 'preventive',
        instructions:
          'Clear recent browser history and cached images to remove any tracking beacons or cached fake login forms.',
      });
      break;
    }

    case 'identity_theft': {
      headline = 'Identity Document Compromise: Lock Biometrics & Monitor Accounts';
      summary =
        'Fraudsters use stolen Aadhaar and PAN details for identity fraud, unauthorized SIM issuance, and fake loan applications.';

      actions.push({
        id: 'lock_aadhaar_biometrics',
        title: 'Lock Aadhaar Biometrics via mAadhaar App / UIDAI',
        urgency: 'immediate',
        instructions:
          'Open the official mAadhaar app or visit uidai.gov.in. Use the "Lock/Unlock Biometrics" feature. This prevents anyone from authenticating fingerprint or iris eKYC using your Aadhaar.',
        officialContact: {
          name: 'UIDAI Aadhaar Portal',
          url: 'https://myaadhaar.uidai.gov.in',
        },
      });

      actions.push({
        id: 'check_tafcop_sims',
        title: 'Check Active SIM Cards in Your Name on TAFCOP',
        urgency: 'next_steps',
        instructions:
          'Visit DoT TAFCOP portal (tafcop.sancharsaathi.gov.in). Enter your mobile number to view all mobile numbers registered against your Aadhaar. Flag and report any unknown numbers.',
        officialContact: {
          name: 'DoT TAFCOP SIM Verification',
          url: 'https://tafcop.sancharsaathi.gov.in',
        },
      });
      break;
    }

    case 'suspicious_message':
    default: {
      headline = 'Safe Triage: Suspicious Message Contained';
      summary =
        'No direct harm has occurred because you have not interacted, shared secrets, or sent money. Follow standard cyber hygiene to prevent future harassment.';

      actions.push({
        id: 'do_not_reply',
        title: 'Do Not Reply or Call Numbers in the Message',
        urgency: 'immediate',
        instructions:
          'Replying confirms to scammers that your phone number is active, leading to increased automated scam calls and phishing campaigns.',
      });

      actions.push({
        id: 'report_chakshu_spam',
        title: 'Report the Scam Sender to Chakshu',
        urgency: 'preventive',
        instructions:
          'Report the sender number and message text on the DoT Chakshu portal to assist in telecom-wide blacklisting.',
        officialContact: {
          name: 'DoT Chakshu Scam Reporting',
          url: 'https://sancharsaathi.gov.in/sfc/',
        },
      });
      break;
    }
  }

  return {
    category,
    answers,
    isGoldenHour,
    headline,
    summary,
    actions,
    evidenceChecklist,
  };
}
