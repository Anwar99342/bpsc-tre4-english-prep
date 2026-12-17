# Question Bank & Exam Rules Maintenance Guide

## 1. Local Device vs. All-Student Publishing

- Changes made inside the app's **Local Admin & Backups** tab save **only to the current browser's IndexedDB**. They do not synchronize across student phones or computers.
- To publish verified official answer keys, approved starter questions, booklet class mappings, or rule updates to all students, update the JSON files in GitHub and redeploy.

## 2. Repository Data Files

| File | Purpose |
| :--- | :--- |
| `src/data/pyqQuestions.json` | 432 verbatim PYQs extracted from uploaded booklets (default `UNVERIFIED_KEY_MISSING`, `includeInScoredResults: false`). |
| `src/data/pyqBooklets.json` | Metadata & cover provenance for the 5 PYQ booklets (default `PENDING_CLASS_VERIFICATION`). |
| `src/data/starterPracticeQuestions.json` | Starter practice sets (`DRAFT_PENDING_APPROVAL` until reviewed/approved). |
| `src/data/examRulesConfig.json` | Authoritative `Advt. No. 15/2026` timing/marks plus pending/configurable fields (`partI` negative marking, `120` vs `150` denominator, corrigendum status). |

## 3. Recommended Publishing Workflow

1. Review official BPSC answer keys or corrigenda in **Local Admin & Backups** on your browser.
2. Assign booklet classes (`class-6-8` / `class-9-10`) only when verified from official cover/notice evidence.
3. Click **Export Admin Bank JSON** (`bpsc-tre4-admin-bank-export.json`).
4. Update the matching records in `src/data/*.json` (setting `verifiedAnswer`, `verificationStatus: "VERIFIED"`, and `includeInScoredResults: true` only for officially confirmed items).
5. Verify everything before pushing:
   ```bash
   npx vitest run
   npm run lint
   npm run build
   ```
6. Commit and push to `main`. Students with the installed PWA see a **Reload Update** button on their next online visit.
