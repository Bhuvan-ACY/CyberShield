export interface RedactionOptions {
  redactOtp?: boolean;
  redactPhone?: boolean;
  redactEmail?: boolean;
  redactCards?: boolean;
  redactUpi?: boolean;
  redactGovId?: boolean;
  redactCredentials?: boolean;
}

export interface RedactionResult {
  redactedText: string;
  totalRedactions: number;
  breakdown: Record<string, number>;
}

const DEFAULT_OPTIONS: Required<RedactionOptions> = {
  redactOtp: true,
  redactPhone: true,
  redactEmail: true,
  redactCards: true,
  redactUpi: true,
  redactGovId: true,
  redactCredentials: true,
};

/**
 * Client-Side Privacy Redaction Engine
 * Evaluates text in-memory and masks PII/financial indicators before exporting or printing.
 */
export function redactSensitiveText(
  text: string,
  customOptions?: RedactionOptions
): RedactionResult {
  if (!text) {
    return {
      redactedText: '',
      totalRedactions: 0,
      breakdown: {},
    };
  }

  const options: Required<RedactionOptions> = {
    ...DEFAULT_OPTIONS,
    ...(customOptions || {}),
  };

  let processed = text;
  const breakdown: Record<string, number> = {};

  const recordRedaction = (category: string) => {
    breakdown[category] = (breakdown[category] || 0) + 1;
  };

  // 1. Credit / Debit Card Numbers (16 digits separated by space or hyphen)
  if (options.redactCards) {
    const cardRegex = /\b(?:\d{4}[-\s]){3}\d{4}\b|\b\d{16}\b/g;
    processed = processed.replace(cardRegex, () => {
      recordRedaction('card_number');
      return '[REDACTED_CARD_NUMBER]';
    });
  }

  // 2. Government IDs: Aadhaar (12 digits in 4-4-4 format) & PAN (5 letters, 4 digits, 1 letter)
  if (options.redactGovId) {
    // Aadhaar
    const aadhaarRegex = /\b\d{4}\s\d{4}\s\d{4}\b/g;
    processed = processed.replace(aadhaarRegex, () => {
      recordRedaction('aadhaar_number');
      return '[REDACTED_AADHAAR]';
    });

    // Indian PAN Card
    const panRegex = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g;
    processed = processed.replace(panRegex, () => {
      recordRedaction('pan_number');
      return '[REDACTED_PAN]';
    });
  }

  // 3. Indian Phone Numbers (+91 or starting with 6-9, 10 digits)
  if (options.redactPhone) {
    const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{9}\b/g;
    processed = processed.replace(phoneRegex, () => {
      recordRedaction('phone_number');
      return '[REDACTED_PHONE]';
    });
  }

  // 4. UPI Virtual Payment Addresses (e.g. user@okhdfcbank, name@paytm, user@upi)
  if (options.redactUpi) {
    const upiRegex = /\b[a-zA-Z0-9.\-_]{2,64}@(okhdfcbank|okaxis|oksbi|okicici|paytm|ybl|ibl|upi|barodampay|axisbank|sbi|federal)\b/gi;
    processed = processed.replace(upiRegex, () => {
      recordRedaction('upi_vpa');
      return '[REDACTED_UPI_ID]';
    });
  }

  // 5. Email Addresses
  if (options.redactEmail) {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
    processed = processed.replace(emailRegex, () => {
      recordRedaction('email_address');
      return '[REDACTED_EMAIL]';
    });
  }

  // 6. Explicit Passwords or Security Codes
  if (options.redactCredentials) {
    const credRegex = /(?:password|pwd|passcode|secret|pin)\s*[:=]\s*(\S+)/gi;
    processed = processed.replace(credRegex, (_match, groupVal) => {
      recordRedaction('credential');
      return _match.replace(groupVal, '[REDACTED_SECRET]');
    });
  }

  // 7. OTP Numbers in context (e.g. OTP is 894210, code: 4921, OTP: 123456)
  if (options.redactOtp) {
    const otpContextRegex = /(?:otp|one\s*time\s*password|verification\s*code|security\s*code|passcode)[^0-9\n]{1,20}(\b\d{4,8}\b)/gi;
    processed = processed.replace(otpContextRegex, (match, otpDigits) => {
      recordRedaction('otp_code');
      return match.replace(otpDigits, '[REDACTED_OTP]');
    });
  }

  const totalRedactions = Object.values(breakdown).reduce((sum, count) => sum + count, 0);

  return {
    redactedText: processed,
    totalRedactions,
    breakdown,
  };
}
