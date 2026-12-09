"""Offline triage of public repository license metadata; never grants clearance."""
import argparse
import json
import re
from pathlib import Path

PERMISSIVE = {'MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC'}
COPYLEFT = {'GPL-2.0', 'GPL-3.0', 'AGPL-3.0', 'LGPL-2.1', 'LGPL-3.0', 'MPL-2.0'}
REFERENCE = {'CC0-1.0', 'CC-BY-4.0', 'CC-BY-SA-4.0'}
NAME = re.compile(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', re.ASCII)


def review(records):
    if not isinstance(records, list):
        raise ValueError('Expected a list of metadata records')
    seen, results = set(), []
    for row in records:
        if not isinstance(row, dict) or set(row) != {'repository', 'public', 'license', 'archived'}:
            raise ValueError('Expected exactly repository, public, license, archived')
        name, public, license_id, archived = (row[k] for k in ('repository', 'public', 'license', 'archived'))
        if not isinstance(name, str) or not NAME.fullmatch(name) or any(s in ('.', '..') for s in name.split('/')):
            raise ValueError('Invalid owner/repository')
        if name.casefold() in seen:
            raise ValueError('Duplicate repository')
        seen.add(name.casefold())
        if public is not None and type(public) is not bool or archived is not None and type(archived) is not bool:
            raise ValueError('Expected boolean or null visibility and archive flags')
        if license_id is not None and (not isinstance(license_id, str) or len(license_id) > 100):
            raise ValueError('Invalid license metadata')
        if public is not True or archived is None:
            status = 'unverified-or-nonpublic'
        elif license_id in PERMISSIVE:
            status = 'permissive-metadata-review'
        elif license_id in COPYLEFT:
            status = 'copyleft-review'
        elif license_id in REFERENCE:
            status = 'content-license-review'
        else:
            status = 'unknown-license-hold'
        results.append({'repository': name, 'license': license_id, 'archived': archived,
                        'status': status, 'redistribution_cleared': False})
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    args = parser.parse_args()
    try:
        with args.input.open(encoding='utf-8') as handle:
            raw = handle.read(1_000_001)
        if len(raw) > 1_000_000:
            raise ValueError('Input exceeds size limit')
        print(json.dumps(review(json.loads(raw)), indent=2))
    except (OSError, ValueError) as error:
        parser.exit(2, f'Review failed: {type(error).__name__}\n')


if __name__ == '__main__':
    main()
