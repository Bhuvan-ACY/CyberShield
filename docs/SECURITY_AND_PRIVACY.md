# CyberShield — Security, Privacy & Data Retention Policy

**Architecture:** Client-Side Zero Retention  
**Standard:** Information Technology Act, 2000 & Digital Personal Data Protection (DPDP) Act, 2023 Principles  

---

## 1. Zero-Retention Client-Side Architecture

CyberShield prioritizes citizen privacy above all else:

1. **In-Memory Processing:**
   - Text submissions, URLs, QR code images, and metadata remain strictly inside the user's browser memory (RAM).
   - No user-submitted messages or files are transmitted to backend application servers or commercial cloud AI APIs.
2. **Inert URL Processing:**
   - URLs are evaluated syntactically and structurally (hostnames, ports, TLDs, subdomains).
   - The engine **never connects, fetches, or auto-navigates** to submitted URLs, eliminating risk of drive-by downloads or tracking beacons.
3. **Local QR Decoding:**
   - QR code images uploaded by citizens are rendered onto a temporary in-memory `<canvas>` element and decoded using `jsQR`.
   - Temporary blob URLs are revoked immediately via `URL.revokeObjectURL()`. Images are never uploaded or stored.
4. **Client-Side Redaction Preview:**
   - Prior to exporting or copying threat reports, citizens can preview and toggle automated redaction for sensitive PII (OTPs, passwords, phone numbers, email addresses, bank cards, UPI IDs, Aadhaar, and PAN).

---

## 2. Supabase Integration Security

- **Anonymous Feedback Telemetry Only:** Optional feedback telemetry submitted via `FeedbackWidget` records solely the qualitative rating, detected category, and score. It **never** attaches the submitted text, user email, IP address, or uploaded media.
- **Credential Protection:** Supabase anonymous client initialization utilizes public anon keys only. No service-role administrative secrets are bundled into client-side code.
- **Row Level Security (RLS):** All Supabase database tables enforce strict RLS policies prohibiting unauthorized public reads of other users' data.
