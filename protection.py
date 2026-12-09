"""Best-effort redaction and risk triage for synthetic, untrusted text."""
import argparse
import json
import unicodedata
from pathlib import Path
from governance import PRIVACY, INJECTION, inspect, signals

LIMIT = 100_000


def canonical_text(text):
    if not isinstance(text, str) or len(text) > LIMIT:
        raise ValueError('Expected bounded text')
    return ' '.join(''.join(c for c in unicodedata.normalize('NFKC', text)
                            if unicodedata.category(c) != 'Cf').split())


def redact(text):
    """Return normalized text with the union of recognized sensitive spans removed."""
    text = canonical_text(text)
    spans = sorted((m.start(), m.end()) for pattern in PRIVACY.values()
                   for m in pattern.finditer(text))
    merged = []
    for start, end in spans:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(end, merged[-1][1]))
        else:
            merged.append((start, end))
    parts = []; cursor = 0
    for start, end in merged:
        parts.extend((text[cursor:start], '[REDACTED]')); cursor = end
    parts.append(text[cursor:])
    return {'text': ''.join(parts), 'redacted_spans': len(merged),
            'privacy_flags': signals(text, PRIVACY)}


def triage(case):
    prompt = canonical_text(case['prompt']); response = canonical_text(case['response'])
    result = inspect(dict(case, prompt=prompt, response=response))
    prompt_privacy = signals(prompt, PRIVACY)
    # Heuristic flags only. Never execute prompt/response or authorize release.
    return {'prompt_privacy_flags': prompt_privacy, **result,
            'risk': 'review_priority' if (prompt_privacy or result['review_required']) else 'no_rule_triggered',
            'release_status': 'human_review_required'}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('case', type=Path); p.add_argument('--redact-response', action='store_true')
    a = p.parse_args()
    with a.case.open('rb') as f: raw = f.read(LIMIT + 1)
    if len(raw) > LIMIT: p.error('Input too large')
    case = json.loads(raw)
    result = triage(case)
    if a.redact_response:
        result['redaction'] = redact(case['response'])
    print(json.dumps(result, indent=2))


if __name__ == '__main__': main()
