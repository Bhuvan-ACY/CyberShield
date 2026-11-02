# CyberShield — Incident Response & Citizen Escalation Guide

**Workflow:** `src/features/incident-response/`  
**Helpline Integration:** National Cyber Crime Helpline (1930) & cybercrime.gov.in  

---

## 1. Golden Hour Incident Response (India)

When cyber fraud or unauthorized financial transactions occur, the first **2 to 3 hours** are critical (the "Golden Hour"). Reporting immediately to **1930** enables the Indian Cyber Crime Coordination Centre (I4C) and the Citizen Financial Cyber Fraud Reporting and Management System (CFCFRMS) to communicate with participating banks to freeze recipient mule accounts before funds are routed through layering networks or ATM cashouts.

---

## 2. Interactive Decision Support Matrix

The Interactive Incident Response Assistant routes citizens through dynamic follow-up workflows based on the incident reported:

1. **Money Transferred in a Scam:**
   - Asks elapsed time (< 2 hours vs. > 2 hours).
   - Asks transaction channel (UPI, IMPS/NEFT, Debit/Credit Card).
   - Guidance: Immediately call 1930, notify bank fraud desk to block card/account, record UPI transaction UTR number.

2. **Credentials or Passwords Shared:**
   - Asks service type (Banking, Email, Social Media, Govt portal).
   - Guidance: Change credentials immediately from an uncompromised device, terminate active sessions, enable authenticator TOTP.

3. **OTP Disclosed to Caller:**
   - Asks whether account debits have started.
   - Guidance: Request emergency account freeze from bank, change mobile banking password, report phone number to DoT Chakshu.

4. **Digital Arrest & Extortion Coercion:**
   - Guidance: Sever Skype/WhatsApp video call immediately, turn off camera, block caller. Assure victim that Indian police do not issue warrants or conduct interrogations over video calls.

5. **Suspicious Application Installed:**
   - Guidance: Turn on Airplane mode, navigate to Android Settings > Accessibility / Device Admin to revoke permissions, uninstall APK.

---

## 3. Official Indian Reporting Portals

| Authority | Portal / Channel | Scope |
|---|---|---|
| **MHA / I4C** | Helpline **1930** (Toll-Free) | Active financial cyber fraud, transaction freezes |
| **National Portal** | `cybercrime.gov.in` | Formal cyber complaints and police FIR filing |
| **DoT Sanchar Saathi** | `sancharsaathi.gov.in/sfc/` | Chakshu facility for reporting fraudulent numbers/SMS |
| **National Emergency** | **112** (All-India) | In-person physical distress or immediate police dispatch |
| **RBI Sachet** | `sachet.rbi.org.in` | Reporting unregistered financial entities and illegal Ponzi schemes |
