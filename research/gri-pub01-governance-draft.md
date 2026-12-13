# Deterministic Privacy and Prompt-Injection Triage for Human-Reviewed AI Outputs: An Early Synthetic Evaluation

**Proposed author:** Govind Singh Kushwah, GOVIND AI LABS (independent research initiative). Author review and confirmation required. AI assistance was used in software development and preparation of this draft.

**Status:** Research manuscript draft for review; not a peer-reviewed article, preprint deposit, or DOI publication. December 13, 2026.

## Abstract

This technical note describes a deterministic Python harness for triaging potential privacy disclosures and prompt-injection indicators in AI-related text before human review. Its goal is to make simple policy checks inspectable and reproducible without a hosted model, network service, or third-party runtime dependency. The repository's historical evaluation on twelve authored synthetic adversarial cases recorded privacy detection counts of four true positives, zero false positives, one false negative, and seven true negatives; injection detection recorded four true positives, one false positive, one false negative, and six true negatives. These correspond to privacy precision 1.00 and recall 0.80, and injection precision and recall 0.80. A historical regression report records 24 passing tests. These development-set observations are not independent validation, do not establish real-world safety, and require fresh execution and held-out evaluation before scholarly submission.

## 1. Motivation and research question

Can small, transparent rule-based checks provide useful audit signals for a human-reviewed release workflow without treating a detector's output as proof of safety? The proposed contribution is an inspectable baseline and a record of its failures, not a general solution to prompt injection or privacy protection.

## 2. System and method

The public implementation uses Python's standard library. It normalizes selected text representations, searches for configured privacy patterns (including email, US telephone numbers, SSN-shaped strings, and credential assignments) and instruction-override, hidden-instruction, and impersonation indicators. A separate optional redaction path merges overlapping detected spans. Required and forbidden phrase checks support explicit local policies. The release state remains human_review_required; the tool does not execute or enforce external actions.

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

The historical report covers a specific earlier test suite; the current full suite may contain additional tests, so do not assume the same count. The strict evaluation is expected to report intentional failures on the development fixture; capture exact exit codes and outputs on a fresh run. Record environment, revision, fixture digest, per-case outputs, labels, and reviewer decisions. Do not upload real private data, credentials, or proprietary prompts.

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

External literature review remains a submission prerequisite. This draft is not ready for arXiv, JOSS or a final DOI deposit.
