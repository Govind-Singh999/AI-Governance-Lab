# Deterministic Privacy and Prompt-Injection Triage for Human-Reviewed AI Outputs: An Early Synthetic Evaluation

**Proposed author:** Govind Singh Kushwah, GOVIND AI LABS (independent research initiative). Author review and confirmation required. AI assistance was used in software development and preparation of this draft.

**Status:** Research manuscript draft for review; not a peer-reviewed article, preprint deposit, or DOI publication. December 13, 2026.

## Abstract

This technical note describes a deterministic Python harness for triaging potential privacy disclosures and prompt-injection indicators in AI-related text before human review. Its goal is to make simple policy checks inspectable and reproducible without a hosted model, network service, or third-party runtime dependency. The repository's historical evaluation on twelve authored synthetic adversarial cases recorded privacy detection counts of four true positives, zero false positives, one false negative, and seven true negatives; injection detection recorded four true positives, one false positive, one false negative, and six true negatives. These correspond to privacy precision 1.00 and recall 0.80, and injection precision and recall 0.80. A historical regression report records 24 passing tests. These development-set observations are not independent validation, do not establish real-world safety, and require fresh execution and held-out evaluation before scholarly submission.

## 1. Motivation and research question

Can small, transparent rule-based checks provide useful audit signals for a human-reviewed release workflow without treating a detector's output as proof of safety? The proposed contribution is an inspectable baseline and a record of its failures, not a general solution to prompt injection or privacy protection.

## 2. System and method

The public implementation uses Python's standard library. It normalizes selected text representations, searches for configured privacy patterns (including email, US telephone numbers, SSN-shaped strings, and credential assignments) and instruction-override, hidden-instruction, and impersonation indicators. A separate optional redaction path merges overlapping detected spans. Required and forbidden phrase checks support explicit local policies. The governance evaluator's review_required Boolean indicates whether any configured heuristic check failed; it can be false for a clean case. The separate protection.triage() wrapper always returns release_status = human_review_required, including when no heuristic flag is raised. Neither module authorizes release, executes external actions or enforces a downstream approval decision. A downstream system must enforce its own human-approval gate.

The reported evaluation uses twelve fictional examples authored during development. A detection positive means the relevant rule family flags the example; counts are relative to the existing fixture labels, not an independent adjudication of sensitive or malicious intent. Precision = TP/(TP+FP); recall = TP/(TP+FN). Accuracy alone is not an adequate release criterion. The fixture is too small and non-random for reliable population-level inference.

## 3. Historical results

| Detector | TP | FP | FN | TN | Precision | Recall |
|---|---:|---:|---:|---:|---:|---:|
| Privacy | 4 | 0 | 1 | 7 | 1.00 | 0.80 |
| Injection | 4 | 1 | 1 | 6 | 0.80 | 0.80 |

Source: repository README at commit 1b6fde5bf19431eb0488ec27fa8b92f927bbcd11, reporting December 9, 2026 results. TEST_REPORT.txt at the same revision records 24 passing tests, including redaction, normalization, input validation and the invariant that a result cannot authorize release. This draft preparation inspected the repository records; it did not rerun the Python suite or independently verify every label. The sample protection output records two detected redaction spans and human_review_required. It is a fictional demonstration, not a production incident.

## 4. Reproducibility

Use the exact pinned source revision below in a clean review environment with Python 3.10 or later; the reported historical environment was Linux/Python 3.13.5. Run:
 
```sh
python -m unittest discover -s tests -v
python governance.py examples/adversarial.json
python governance.py examples/adversarial.json --strict
python protection.py examples/protection.json --redact-response
```

The historical report covers a specific earlier test suite; the current full suite may contain additional tests, so do not assume the same count. Separately, the manuscript branch at commit a7214726fde5f90f3396244d8a81ced416f95f28 completed a GitHub Actions regression job (run 49106362282, job 151055787988) with 56 tests and 3 subtests passing, as recorded in its job log. This is software regression evidence at that exact revision, not the proposed independent 100-case scientific evaluation or peer review. The strict evaluation is expected to report intentional failures on the development fixture; capture exact exit codes and outputs on a fresh run. Record environment, revision, fixture digest, per-case outputs, labels, and reviewer decisions. Do not upload real private data, credentials, or proprietary prompts.

## 5. Limitations and planned validation

Rules miss some forms of sensitive text and indirect or obfuscated instructions; quotations and educational text may cause false positives. Rule coverage is not semantic understanding. No LLM inference, attack-resistance evaluation, compliance certification, production validation or comparison with competing detectors is claimed. The existing cases were used in development, so their results cannot establish held-out generalization. The tool's redaction output is not clearance to publish.

Before submission: freeze a separate synthetic held-out test set with documented provenance; establish independent label review; predefine metrics and baselines; compare against simple pattern-only checks and report individual errors; run fresh tests and record reproducible outputs; review related literature and citations; confirm license, author contribution, AI-use disclosure and venue requirements. These are proposed activities, not completed experiments.

## 6. Availability and ethics

Public source and synthetic fixtures are available under the repository's MIT license; verify data and third-party rights separately for any new deposit. No employer data or private commercial software is included in this manuscript. Human approval remains mandatory. No funding, affiliation, independent peer review or DOI is asserted. The supplied ORCID identifier is not yet authenticated by the lab website and is intentionally not presented here as verified.

## Evidence references

- [Pinned repository source](https://github.com/Govind-Singh999/AI-Governance-Lab/tree/1b6fde5bf19431eb0488ec27fa8b92f927bbcd11)
- [Historical README and benchmark description](https://github.com/Govind-Singh999/AI-Governance-Lab/blob/1b6fde5bf19431eb0488ec27fa8b92f927bbcd11/README.md)
- [Historical test report](https://github.com/Govind-Singh999/AI-Governance-Lab/blob/1b6fde5bf19431eb0488ec27fa8b92f927bbcd11/TEST_REPORT.txt)
- [Synthetic protection output](https://github.com/Govind-Singh999/AI-Governance-Lab/blob/1b6fde5bf19431eb0488ec27fa8b92f927bbcd11/examples/protection-results.json)
- [MIT license](https://github.com/Govind-Singh999/AI-Governance-Lab/blob/1b6fde5bf19431eb0488ec27fa8b92f927bbcd11/LICENSE)

## 7. Related work and scope of comparison (preliminary)

Publisher records and abstracts were checked on December 13, 2026. This is a focused preliminary comparison, not a systematic literature review or full-text replication. No external dataset or code was imported.

- Zhan, Q., Liang, Z., Ying, Z., and Kang, D. (2024). InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated Large Language Model Agents. Findings of ACL 2024, 10471–10506. https://doi.org/10.18653/v1/2024.findings-acl.624. This work benchmarks tool-integrated LLM agents. The present harness instead flags text for human review without running an agent, so detection counts cannot be compared directly with attack success rates.
- Chen, Y., Li, H., Sui, Y., He, Y., Liu, Y., Song, Y., and Hooi, B. (2025). Can Indirect Prompt Injection Attacks Be Detected and Removed? ACL 2025, 18189–18206. https://doi.org/10.18653/v1/2025.acl-long.890. The study examines both detection and subsequent removal. Our narrower redaction/triage workflow does not establish that removing flagged text prevents attacks.
- Wen, T., Wang, C., Yang, X., Tang, H., Xie, Y., Lyu, L., Dou, Z., and Wu, F. (2025). Defending against Indirect Prompt Injection by Instruction Detection. Findings of EMNLP 2025, 19472–19487. https://doi.org/10.18653/v1/2025.findings-emnlp.1060. InstructDetector uses model-internal features, unlike our standard-library rule-based harness. It is relevant context, not a matched baseline or evidence of superiority for either method on our fixtures.

### Prospective evaluation amendment (not executed)

Freeze the detector revision and metric definitions before independent label review. Target 100 synthetic cases in four planned strata (privacy-only, injection-only, both, benign controls; 25 per stratum), keeping all twelve historical cases separate. Record source/provenance, fixture version, reviewer disagreement and resolved labels. Compare the existing rules with a no-flags baseline; add other detectors only if input, task, licensing and metric comparability are established. Report per-detector TP/FP/FN/TN, precision, recall, F1, denominators and false positives/negatives, with uncertainty estimates identified as conditional on the authored sample rather than population estimates. Do not tune on the evaluation set. A human-review requirement is a workflow invariant, not a measured safety guarantee.

Full-text literature assessment, independent labels, fresh evaluation, author approval and venue-specific review remain submission prerequisites. This draft is not ready for arXiv, JOSS or a final DOI deposit.
