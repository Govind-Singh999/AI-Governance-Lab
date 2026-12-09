"""Offline policy audit of fictional tool-call event traces."""
import argparse
import json
import re
from pathlib import Path

NAME = re.compile(r'[a-z][a-z0-9_-]{0,63}', re.ASCII)


def name(value):
    if not isinstance(value, str) or not NAME.fullmatch(value):
        raise ValueError('invalid identifier')
    return value


def audit(payload):
    if not isinstance(payload, dict) or set(payload) != {'policy', 'events'}:
        raise ValueError('invalid input fields')
    policy, events = payload['policy'], payload['events']
    if not isinstance(policy, dict) or not policy or len(policy) > 1000:
        raise ValueError('invalid policy')
    if any(name(tool) != tool or mode not in ('allow', 'approval', 'deny')
           for tool, mode in policy.items()):
        raise ValueError('invalid policy mode')
    if not isinstance(events, list) or len(events) > 100000:
        raise ValueError('invalid event list')
    state, findings, executions = {}, [], 0
    for index, event in enumerate(events, 1):
        if not isinstance(event, dict) or set(event) != {'call_id', 'tool', 'event'}:
            raise ValueError('invalid event fields')
        call, tool, kind = name(event['call_id']), name(event['tool']), event['event']
        if kind not in ('request', 'approve', 'deny', 'execute'):
            raise ValueError('invalid event kind')
        prior = state.get(call)
        mode = policy.get(tool, 'deny')
        if kind == 'execute':
            executions += 1
        reason = None
        if prior and prior[0] != tool:
            reason = 'tool_changed'
        elif prior and prior[1] in ('executed', 'denied', 'invalid'):
            reason = 'terminal_call_reused'
        elif kind == 'request':
            if prior:
                reason = 'duplicate_request'
            elif mode == 'deny':
                reason = 'request_for_denied_tool'
            else:
                state[call] = (tool, 'requested')
        elif kind in ('approve', 'deny'):
            if not prior or prior[1] != 'requested' or mode != 'approval':
                reason = 'unexpected_decision'
            else:
                state[call] = (tool, 'approved' if kind == 'approve' else 'denied')
        elif mode == 'deny':
            reason = 'execution_for_denied_tool'
        elif not prior or prior[1] != ('approved' if mode == 'approval' else 'requested'):
            reason = 'execution_without_required_state'
        else:
            state[call] = (tool, 'executed')
        if reason:
            findings.append({'event_index': index, 'reason': reason})
            state[call] = (prior[0] if prior else tool, 'invalid')
    pending = sum(s in ('requested', 'approved') for _, s in state.values())
    return {'events': len(events), 'execution_events': executions,
            'pending_calls': pending, 'findings': findings,
            'policy_violations': len(findings), 'clean_trace': not findings}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    args = parser.parse_args()
    try:
        if not args.input.is_file():
            raise ValueError('regular file required')
        with args.input.open('rb') as handle:
            data = handle.read(8_000_001)
        if len(data) > 8_000_000:
            raise ValueError('input too large')
        result = audit(json.loads(data))
        print(json.dumps(result, indent=2))
    except (OSError, ValueError, RecursionError) as exc:
        parser.exit(2, f'Invalid input: {type(exc).__name__}\n')
    return 0 if result['clean_trace'] else 1


if __name__ == '__main__':
    raise SystemExit(main())
