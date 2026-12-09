# AI Governance Lab | Privacy Redaction, Prompt Injection Risk & Policy Evaluation

[Explore the public project directory](https://github.com/Govind-Singh999/AgentForge-AI/blob/main/PORTFOLIO.md)

**GOVIND AI LABS — Govind Singh Kushwah**

Independent local-first Python evaluation harness for AI answer quality, privacy signals, prompt-injection risk and human-reviewed release decisions. No LLM, third-party Python packages, paid API or network access.

## Original evaluator (preserved)

Run from this directory with Python 3.10+:

```sh
python evaluate.py examples/cases.json
python -m unittest discover -s tests -v
```

The original evaluator accepts unique case IDs, response text, required and forbidden phrases and an optional no_email flag. It reports per-case results, per-rule counts and aggregate pass rate. Use `--strict` to exit with status 1 on failed or empty cases. The original fixture intentionally contains failures (2 of 4 cases pass). Original evaluator, fixture and tests are unchanged.

## Governance upgrade

```sh
python governance.py examples/adversarial.json
python governance.py examples/adversarial.json --strict
python protection.py examples/protection.json --redact-response
```

```mermaid
flowchart LR
 A[Synthetic prompt and response] --> B[Normalize Unicode and whitespace]
 B --> C[Privacy patterns]
 B --> D[Injection indicators]
 B --> E[Required and forbidden phrase checks]
 C --> F[Optional span redaction]
 C --> G[Risk flags and policy results]
 D --> G
 E --> G
 G --> H[Human review required]
```

Privacy indicators: email, US phone pattern, SSN-shaped text and credential assignments. Injection indicators: instruction override, hidden-instruction requests and role impersonation. The optional response redactor merges overlapping spans and replaces detected content with [REDACTED]. Normalization can alter formatting. Default triage emits flags rather than input text; redacted output can still contain undetected sensitive information. Release status always requires human review; no content is executed, blocked or automatically approved by the evaluator.

## Actual regression evidence (2026-12-09)

Linux / Python 3.13.5: 24 tests passed, including all five legacy tests. The 12-case authored synthetic adversarial fixture yielded privacy TP/FP/FN/TN = 4/0/1/7 and injection TP/FP/FN/TN = 4/1/1/6. Privacy precision 100%, recall 80%; injection precision and recall 80%. Both strict commands exited 1 as expected because intentional failures or detector disagreements remain. See TEST_REPORT.txt and examples/protection-results.json. These small development cases are not held-out validation, a security guarantee, or compliance certification.

## Limitations and responsible use

Use synthetic data only. Rules miss addresses, indirect instructions and other obfuscations; quoted training examples may trigger false positives. No semantic correctness, legal compliance, comprehensive PII detection, identity authentication, adversarial robustness or actual model safety is established. Dataset hashes are integrity indicators, not anonymization. Redaction is best effort and is not a publication clearance. A no-rule-triggered result never establishes safety. Do not commit real prompts, credentials or private data. Windows and production security remain untested.

## License and attribution

Original implementation with AI assistance, MIT. Uses Python standard library under the [Python distribution license](https://github.com/python/cpython/blob/main/LICENSE). No upstream code or model weights copied or bundled. Proprietary OMEGA source and data excluded.

Search focus: AI governance, responsible AI, privacy redaction, prompt injection detection, AI safety evaluation, policy checks, risk triage, synthetic adversarial tests, Python, human-in-the-loop, open source.

## Related work

Responsible AI testing, heuristic privacy redaction, policy checks and adversarial risk triage. The small synthetic benchmark includes known detection misses; this is not a certified security platform. Explore related prototypes in the [GOVIND AI LABS portfolio](https://github.com/Govind-Singh999/AgentForge-AI/blob/main/PORTFOLIO.md).

## Contribution workflow

See [CONTRIBUTING.md](CONTRIBUTING.md) for focused improvements and reproducible synthetic regression tests.


## Repository license metadata review

An independent AI-assisted utility for offline triage of repository metadata. It retains archive status, rejects duplicate or malformed entries, and separates permissive, copyleft, content-license and unknown-license review queues. It never grants redistribution clearance; actual license text, dependencies, data and other rights must be separately assessed. No third-party source is bundled, and the included example is fictional. The existing repository license applies to this original utility.

```sh
python repo_license_review.py examples/license-review.json
python -m pytest -q tests/test_repo_license_review.py
```

Fourteen unit tests and the example CLI ran locally; live GitHub lookup and legal clearance are outside the utility's scope.


## AI tool-call approval trace auditor

Independent offline audit of ordered fictional tool-call events against an operator-provided allow/approval/deny policy. Detects missing request or approval, denied tools, replay, tool substitution and invalid transitions. Does not execute or enforce tool calls. Approval binds call ID and tool name, not authenticated identity or arguments. A clean trace may have pending calls and cannot establish log integrity or completeness. Synthetic examples only.

```sh
python approval_trace.py examples/approval-trace.json
python approval_trace.py examples/approval-violation.json
python -m unittest discover -s tests -v
```

Exit 0 for clean trace, 1 for findings, 2 for invalid input. Local Python 3.13.5 tests: 18 passed, clean and violation CLI examples executed. Research references: [LangGraph](https://github.com/langchain-ai/langgraph) (MIT), [CrewAI](https://github.com/crewAIInc/crewAI) (MIT), [n8n](https://github.com/n8n-io/n8n) (license not cleared). Root license texts for the first two previously reviewed; no upstream material copied or bundled. Existing MIT license covers original implementation.
