# BPSC TRE-4 English Prep

**Tagline:** *Prepare Smart. Practice More. Improve Every Day.*

An independent, zero-cost, login-free, mobile-first preparation application for **BPSC TRE-4 English (Class 6–8 & Class 9–10)** inspired by Testbook-grade test interfaces and analytics.

## Core Principles & Verification Guardrails

1. **Independent & Zero-Login:** Students open and practice immediately without registration, OTP, phone number, email, or passwords. Progress is stored locally on the device in IndexedDB.
2. **Zero Paid Dependencies:** Pure client-side React + Vite + TypeScript + IndexedDB + static JSON + Service Worker PWA. No paid AI APIs, databases, domains, or hosting required.
3. **Exam Authority (`BPSC Advt. No. 15/2026`, `22.09.2026`):**
   - Single-stage 150-question paper (Part-I: 30, Part-II: 40, Part-III: 80), 150 marks, 2 hours 30 minutes.
   - Part-II & Part-III implement 5 options (`A–D` + mandatory `(E)` skip at `0` penalty), `-1/3` wrong answer, and `-1/3` unselected blank penalty.
   - Part-I (`30%` qualifying) negative marking remains `PENDING_OFFICIAL_CONFIRMATION` (never auto-applied unless explicitly configured in Local Admin).
   - Category qualifying denominator (`120` vs `150`) and subsequent corrigendum status remain configurable/pending.
4. **Dual Test Engines:**
   - **TRE-4 Official Engine** (`E = Skip`)
   - **Original PYQ Historical Engine** (preserves `(D) More than one` / `(E) None` and historical marking conventions)
5. **PYQ & Draft Protection:** All 432 extracted English PYQs remain in `PENDING_CLASS_VERIFICATION` with unverified answers excluded from scored results until assigned/verified via Local Admin & published updates. Starter practice sets begin in `DRAFT_PENDING_APPROVAL`.

## Quick Start

```bash
npm install
npm run dev       # Local development server
npm test          # Run Vitest unit tests (or npx vitest run)
npm run lint      # Run oxlint checks
npm run build     # Production build in dist/ (injects Service Worker precache list)
npm run preview   # Preview production PWA bundle locally
```

## Guides

- Free Hosting & Deployment: [DEPLOYMENT.md](./DEPLOYMENT.md)
- Android Home-Screen Installation: [ANDROID_INSTALL.md](./ANDROID_INSTALL.md)
- Question Bank & Rules Maintenance: [MAINTENANCE_GUIDE.md](./MAINTENANCE_GUIDE.md)
