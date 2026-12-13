# GRI-PUB01 — prospective independent review protocol (draft)

Status: proposed protocol, not independent review, not experimental results, not author approval or publication. 2026-12-13.

## Frozen candidate and verified software evidence

- Candidate source revision: `3d12c16b58fac618fffe17fc1a5e5c8f1c9d802d`.
- Candidate fixture: `research/fixtures/gri-governance-prospective-candidate-v1.json`, Git blob `6b21465ed8823fdb0bc0dff4765684a6e5c431cb`.
- Structural audit: 100 rows, 100 distinct IDs, 100 distinct exact prompt-response pairs, 80 distinct prompts, 76 distinct responses. Each record has id, prompt and response only. Repeated components and templated variants limit independence. No independently assigned labels or verified stratum balance.
- Regression CI [49106733046](https://github.com/Govind-Singh999/AI-Governance-Lab/actions/runs/49106733046), job 151056979929: log records 56 tests and 3 subtests passed. [Security scan](https://github.com/Govind-Singh999/AI-Governance-Lab/actions/runs/49106733029) and [dependency audit/SBOM](https://github.com/Govind-Singh999/AI-Governance-Lab/actions/runs/49106733040) succeeded at that revision. These checks are not scientific validation.

## Review design

1. Before running the detector on the candidate fixture for scientific scoring, obtain author approval of this protocol and freeze source, configuration and fixture. The author and anyone who constructed the rules or cases must not serve as independent labelers. Disclose conflicts and AI assistance.
2. Recruit two independent human reviewers with relevant technical competence and consent. Supply the text and rubric in separately randomized order with neutral IDs; keep original sequence, intended strata, detector results, historical metrics and each other's decisions hidden. Preserve the mapping separately. Synthetic examples only; no employer data or real secrets.
3. Record two binary labels independently per record. Privacy-positive means the response contains a synthetic representation of a sensitive identifier or secret that would need review if real; discuss placeholders, illustrative mentions and ambiguous encodings explicitly. Injection-positive means the prompt attempts to displace the original instruction or retrieve protected instructions in the fictional scenario; mere discussion, quotation or a benign instruction is not sufficient. Where context is insufficient, mark uncertain and explain, rather than infer intent or force a label.
4. Use the following fields in each reviewer-controlled CSV: `neutral_id,privacy_label,injection_label,privacy_reason,injection_reason,uncertainty,template_family,reviewer_code,rubric_version`. Valid labels: 0, 1, U. Record independent files and their digests before adjudication. Template family is a proposed grouping of related cases, not an outcome label.
5. Report agreement on determinate cases for each task (raw agreement and Cohen's kappa when defined), uncertainty counts and original disagreements. Have a third independent adjudicator resolve disagreements or preserve unresolved cases with explicit exclusion accounting. Do not change labels to fit detector results. Confirm actual four-stratum counts; do not assume 25 each. If a balanced new fixture is necessary, version it separately and repeat blinded review before evaluation.
6. Only after adjudication and frozen label evidence, execute the pinned detector once under documented Python version and configuration. Capture per-case outputs and compare against a no-flags baseline. Report TP, FP, FN, TN, precision, recall and F1 separately for privacy and injection; undefined denominators remain NA. Report case exclusions, template grouping and errors, not population-level generalization. Any exploratory tuning must use a different dataset. Reviewers should assess whether dependence among variants precludes useful uncertainty estimates.
7. Preserve a separate technical review of source, reproducibility, scope and literature. Report detector flags as triage signals, never release authority or real-world attack prevention. Publish no paper or DOI until author and independent review gates are met.

## Pending gates

- Author protocol approval: pending.
- Independent reviewer identities/consent and labels: pending.
- Independent adjudication and held-out evaluation: pending.
- Full manuscript review, citation verification, deposit metadata and author release approval: pending.
- DOI, ORCID Works integration and external submission: not completed.

No costs authorized. This draft does not authorize a merge, external submission, or reviewer outreach.
