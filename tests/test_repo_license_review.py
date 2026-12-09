import unittest
from repo_license_review import review


def row(license_id='MIT', public=True, archived=False, name='example/project'):
    return dict(repository=name, public=public, license=license_id, archived=archived)


class ReviewTests(unittest.TestCase):
    def test_permissive(self):
        for license_id in ('MIT', 'Apache-2.0', 'BSD-3-Clause'):
            with self.subTest(license_id=license_id):
                self.assertEqual(review([row(license_id)])[0]['status'], 'permissive-metadata-review')

    def test_copyleft(self):
        self.assertEqual(review([row('AGPL-3.0')])[0]['status'], 'copyleft-review')

    def test_content(self):
        self.assertEqual(review([row('CC0-1.0')])[0]['status'], 'content-license-review')

    def test_missing(self):
        for license_id in (None, 'NOASSERTION', 'Custom'):
            self.assertEqual(review([row(license_id)])[0]['status'], 'unknown-license-hold')

    def test_nonpublic(self):
        for public in (None, False):
            self.assertEqual(review([row(public=public)])[0]['status'], 'unverified-or-nonpublic')

    def test_unknown_archive(self):
        self.assertEqual(review([row(archived=None)])[0]['status'], 'unverified-or-nonpublic')

    def test_archived(self):
        self.assertTrue(review([row(archived=True)])[0]['archived'])

    def test_never_clears(self):
        for license_id in ('MIT', 'AGPL-3.0', 'CC0-1.0', None):
            self.assertIs(review([row(license_id)])[0]['redistribution_cleared'], False)

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            review([row(), row(name='Example/Project')])

    def test_invalid_names(self):
        for name in ('../project', 'a/..', 'a/b/c', 'https://github.com/a/b'):
            with self.assertRaises(ValueError):
                review([row(name=name)])

    def test_invalid_flags(self):
        with self.assertRaises(ValueError):
            review([row(public=1)])

    def test_invalid_schema(self):
        with self.assertRaises(ValueError):
            review([{'repository': 'a/b'}])

    def test_invalid_license(self):
        with self.assertRaises(ValueError):
            review([row(license_id=['MIT'])])

    def test_empty(self):
        self.assertEqual(review([]), [])


if __name__ == '__main__':
    unittest.main()
