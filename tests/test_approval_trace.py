import unittest
from approval_trace import audit


def event(kind, tool='publish', call='call-1'):
    return {'call_id': call, 'tool': tool, 'event': kind}


def run(events):
    return audit({'policy': {'publish': 'approval', 'read': 'allow', 'delete': 'deny'}, 'events': events})


class TraceTests(unittest.TestCase):
    def test_approved(self):
        self.assertTrue(run([event('request'), event('approve'), event('execute')])['clean_trace'])

    def test_unapproved(self):
        self.assertEqual(run([event('request'), event('execute')])['policy_violations'], 1)

    def test_no_request(self):
        self.assertEqual(run([event('execute')])['policy_violations'], 1)

    def test_allowed(self):
        self.assertTrue(run([event('request', 'read'), event('execute', 'read')])['clean_trace'])

    def test_unknown_tool(self):
        self.assertEqual(run([event('execute', 'unknown')])['findings'][0]['reason'], 'execution_for_denied_tool')

    def test_explicit_denial(self):
        self.assertEqual(run([event('request', 'delete')])['policy_violations'], 1)

    def test_denied_call(self):
        self.assertFalse(run([event('request'), event('deny'), event('execute')])['clean_trace'])

    def test_replay(self):
        self.assertEqual(run([event('request'), event('approve'), event('execute'), event('execute')])['findings'][0]['reason'], 'terminal_call_reused')

    def test_tool_swap(self):
        self.assertEqual(run([event('request'), event('approve'), event('execute', 'read')])['findings'][0]['reason'], 'tool_changed')

    def test_no_decision_request(self):
        self.assertEqual(run([event('approve')])['policy_violations'], 1)

    def test_duplicate_request(self):
        self.assertEqual(run([event('request'), event('request')])['policy_violations'], 1)

    def test_fail_closed(self):
        self.assertEqual(run([event('execute'), event('request'), event('approve'), event('execute')])['policy_violations'], 4)

    def test_interleaved(self):
        self.assertTrue(run([event('request'), event('request', 'read', 'call-2'), event('approve'), event('execute', 'read', 'call-2'), event('execute')])['clean_trace'])

    def test_pending(self):
        self.assertEqual(run([event('request'), event('approve')])['pending_calls'], 1)

    def test_extra_fields(self):
        with self.assertRaises(ValueError):
            run([dict(event('request'), payload='not permitted')])

    def test_invalid_identifier(self):
        with self.assertRaises(ValueError):
            run([event('request', 'a/b')])

    def test_bad_policy(self):
        with self.assertRaises(ValueError):
            audit({'policy': {'publish': 'maybe'}, 'events': []})

    def test_empty_trace(self):
        self.assertTrue(run([])['clean_trace'])
