# GAP09 — 146-venue directory snapshot audit

Date: 2026-12-13. Aggregate source-data inspection, not fresh independent validation of 146 publishers, paper eligibility, peer review, or authorization.

Source: [Open Source Research Initiative — free-publication-directory](https://github.com/Open-Source-Research-Initiative/free-publication-directory), `data/venues.json`, Git blob `e74ae98ba41061d42eaf9af223e63e46149a3227`. Original directory compilation CC BY 4.0; attribution retained. All counts below calculated from the retrieved 146-record JSON. No raw directory copied.

| Field | Counts |
|---|---|
| Records | 146 unique IDs; zero duplicate normalized names |
| Submission fee | 75 none; 71 unknown |
| Publication fee | 81 none; 63 unknown; 2 charged |
| Eligibility | 74 verified_free; 70 needs_verification; 2 conditional |
| Review | 123 peer_reviewed; 23 unknown |
| AI policy | 146 compatible according to directory (conditional rules must be read) |
| Quality | 118 supported; 27 needs_verification; 1 concerns |
| Zero-fee peer-reviewed intersection | 74 |
| Above intersection with supported quality | 57 |

Reproduce: obtain exact source blob, save JSON locally, run `node research/tools/gap-venue-audit.cjs <venues.json>`. Verify source version before comparing results. Twelve self-test checks cover malformed records, duplicate IDs, missing categories, fee/quality intersection, and no production authorization.

Next: screen work-specific scope, eligibility, human contribution, disclosure, exclusivity, current fees, independent review, rights, and author approval against current primary sources. No submissions or external publication were performed. Existing production write flags remain disabled.
