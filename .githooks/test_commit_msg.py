"""Regression tests for the .githooks/commit-msg hook."""

from __future__ import annotations

import importlib.machinery
import importlib.util
import os
import pathlib
import shutil
import subprocess
import tempfile
import unittest
from unittest import mock

HOOK_PATH = pathlib.Path(__file__).resolve().parent / "commit-msg"


def _load_commit_msg_module():
    loader = importlib.machinery.SourceFileLoader("commit_msg_hook", str(HOOK_PATH))
    spec = importlib.util.spec_from_loader(loader.name, loader)
    assert spec is not None
    module = importlib.util.module_from_spec(spec)
    loader.exec_module(module)
    return module


commit_msg = _load_commit_msg_module()


class TestCommitMsgCleanupModes(unittest.TestCase):
    """End-to-end tests verifying commit-msg matches Git's commit.cleanup behavior."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        tmp_dir = pathlib.Path(self._tmp.name)
        self.repo = tmp_dir / "repo"
        self.repo.mkdir()
        # Only the commit-msg hook: the pre-commit hook next to it needs gitleaks and this repository's configuration.
        hooks_dir = tmp_dir / "hooks"
        hooks_dir.mkdir()
        shutil.copy2(HOOK_PATH, hooks_dir / HOOK_PATH.name)
        self._git("init", "-q")
        self._git("config", "user.email", "test@example.com")
        self._git("config", "user.name", "Test User")
        self._git("config", "core.hooksPath", str(hooks_dir))

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def _git(
        self,
        *args: str,
        env: dict[str, str] | None = None,
        input_text: str | None = None,
        check: bool = True,
    ) -> subprocess.CompletedProcess[str]:
        # Without inherited GIT_* variables: e.g. GIT_DIR, which Git sets when it runs a hook, would point these commands
        # at the outer repository instead of the temporary one.
        run_env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        run_env["GIT_CONFIG_GLOBAL"] = os.devnull
        run_env["GIT_CONFIG_SYSTEM"] = os.devnull
        run_env["GIT_CONFIG_NOSYSTEM"] = "1"
        if env:
            run_env.update(env)
        return subprocess.run(
            ["git", *args],
            cwd=self.repo,
            env=run_env,
            input=input_text,
            text=True,
            capture_output=True,
            check=check,
        )

    def _make_editor(self, prefix_text: str) -> str:
        """Create an editor script that prepends ``prefix_text`` to the commit file."""
        editor = self.repo / "fake-editor.py"
        editor.write_text(
            "#!/usr/bin/env python3\n"
            "import pathlib, sys\n"
            "path = pathlib.Path(sys.argv[1])\n"
            f"path.write_text({prefix_text!r} + path.read_text(encoding='utf-8'), encoding='utf-8')\n",
            encoding="utf-8",
        )
        editor.chmod(0o755)
        return str(editor)

    def test_bare_m_rejects_hash_prefixed_subject_under_default_cleanup(self) -> None:
        # GIVEN default commit.cleanup and default '#' comment prefix
        # WHEN committing with bare -m and a '#'-prefixed first line before a valid line
        result = self._git("commit", "--allow-empty", "-m", "# not a commit\nfeat: hidden", check=False)

        # THEN the hook rejects the commit and reports the '#'-prefixed subject
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'# not a commit'", result.stderr)

    def test_bare_m_rejects_single_line_hash_subject_as_invalid_not_empty(self) -> None:
        # GIVEN default commit.cleanup and default '#' comment prefix
        # WHEN committing with bare -m and a single '#'-prefixed line
        result = self._git("commit", "--allow-empty", "-m", "# not a commit", check=False)

        # THEN the hook rejects it as an invalid subject rather than an empty subject
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'# not a commit'", result.stderr)
        self.assertNotIn("must not be empty", result.stderr)

    def test_bare_m_rejects_custom_comment_char_subject_under_default_cleanup(
        self,
    ) -> None:
        # GIVEN default commit.cleanup and core.commentChar set to ';'
        self._git("config", "core.commentChar", ";")

        # WHEN committing with bare -m and a ';'-prefixed first line
        result = self._git("commit", "--allow-empty", "-m", "; not a commit\nfeat: hidden", check=False)

        # THEN the hook rejects the commit because bare -m retains comment-prefixed lines
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'; not a commit'", result.stderr)

    def test_bare_m_strips_configured_comment_prefix_under_strip_cleanup(self) -> None:
        # GIVEN commit.cleanup=strip and core.commentChar set to ';'
        self._git("config", "commit.cleanup", "strip")
        self._git("config", "core.commentChar", ";")

        # WHEN committing with bare -m and a ';'-prefixed comment before a valid subject
        result = self._git("commit", "--allow-empty", "-m", "; comment\nfeat: valid subject", check=False)

        # THEN the hook accepts the commit and Git records the valid subject
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: valid subject")

    def test_edited_commit_strips_default_comment_prefix_under_default_cleanup(
        self,
    ) -> None:
        # GIVEN default commit.cleanup and default '#' comment prefix
        editor = self._make_editor("# comment\nfeat: edited subject\n")

        # WHEN creating an edited commit
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips the '#' comment and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: edited subject")

    def test_edited_commit_strips_custom_comment_char_under_default_cleanup(
        self,
    ) -> None:
        # GIVEN default commit.cleanup and core.commentChar set to ';'
        self._git("config", "core.commentChar", ";")
        editor = self._make_editor("; comment\nfeat: custom char subject\n")

        # WHEN creating an edited commit
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips the ';' comment and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: custom char subject")

    def test_edited_commit_strips_custom_comment_string_under_strip_cleanup(
        self,
    ) -> None:
        # GIVEN Git supports core.commentString, commit.cleanup=strip, and core.commentString set to '//'
        probe = self._git(
            "-c",
            "core.commentString=//",
            "stripspace",
            "--strip-comments",
            input_text="// comment\nkeep\n",
            check=False,
        )
        if probe.returncode != 0 or probe.stdout.strip() != "keep":
            self.skipTest("Installed Git does not support core.commentString")

        self._git("config", "commit.cleanup", "strip")
        self._git("config", "core.commentString", "//")
        editor = self._make_editor("// comment\nfeat: custom string subject\n")

        # WHEN creating an edited commit
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips the '//' comment and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: custom string subject")

    def test_edited_commit_preserves_comment_subject_under_whitespace_cleanup(
        self,
    ) -> None:
        # GIVEN commit.cleanup=whitespace
        self._git("config", "commit.cleanup", "whitespace")
        editor = self._make_editor("# not a commit\nfeat: hidden\n")

        # WHEN creating an edited commit
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook preserves '# not a commit' and rejects the commit
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'# not a commit'", result.stderr)

    def test_edited_commit_preserves_comment_subject_under_verbatim_cleanup(
        self,
    ) -> None:
        # GIVEN commit.cleanup=verbatim
        self._git("config", "commit.cleanup", "verbatim")
        editor = self._make_editor("# not a commit\nfeat: hidden\n")

        # WHEN creating an edited commit
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook preserves '# not a commit' and rejects the commit
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'# not a commit'", result.stderr)

    def test_edited_commit_preserves_comment_subject_before_scissors(self) -> None:
        # GIVEN commit.cleanup=scissors
        self._git("config", "commit.cleanup", "scissors")
        editor = self._make_editor("# not a commit\nfeat: hidden\n")

        # WHEN creating an edited commit with a comment-prefixed line above the scissors
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook preserves '# not a commit' and rejects the commit
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("'# not a commit'", result.stderr)

    def test_edited_commit_accepts_valid_subject_before_scissors(self) -> None:
        # GIVEN commit.cleanup=scissors
        self._git("config", "commit.cleanup", "scissors")
        editor = self._make_editor("feat: valid scissors subject\n")

        # WHEN creating an edited commit with a valid subject above the scissors
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips everything from the scissors down and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: valid scissors subject")

    def test_edited_commit_treats_scissors_as_comment_under_strip_cleanup(
        self,
    ) -> None:
        # GIVEN commit.cleanup=strip
        self._git("config", "commit.cleanup", "strip")
        editor = self._make_editor(f"{commit_msg.SCISSORS_LINE}\nfeat: valid\n")

        # WHEN creating an edited commit with a scissors line above a valid subject
        result = self._git("commit", "--allow-empty", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips the scissors line as a comment and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: valid")

    def test_edited_verbose_commit_strips_comments_and_scissors(self) -> None:
        # GIVEN default commit.cleanup and a staged change for git commit -v
        (self.repo / "file.txt").write_text("hello\n", encoding="utf-8")
        self._git("add", "file.txt")
        editor = self._make_editor("# comment\nfeat: verbose subject\n")

        # WHEN creating an edited verbose commit
        result = self._git("commit", "-v", env={"GIT_EDITOR": editor}, check=False)

        # THEN the hook strips comments and scissors diff and accepts the commit
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        committed = self._git("log", "-1", "--format=%s").stdout.strip()
        self.assertEqual(committed, "feat: verbose subject")


class TestExtractHeaderFallback(unittest.TestCase):
    """Unit tests for extract_header when git stripspace is unavailable."""

    def test_fallback_strips_hash_comments_in_strip_mode(self) -> None:
        # GIVEN git stripspace is unavailable
        with mock.patch.object(commit_msg, "_run_git_stripspace", return_value=None):
            # WHEN extracting a header in strip mode
            header = commit_msg.extract_header("# comment\nfeat: valid  \n", cleanup_mode="strip", edited=True)

        # THEN the comment line is skipped and trailing whitespace is removed
        self.assertEqual(header, "feat: valid")

    def test_fallback_preserves_hash_subject_in_whitespace_mode(self) -> None:
        # GIVEN git stripspace is unavailable
        with mock.patch.object(commit_msg, "_run_git_stripspace", return_value=None):
            # WHEN extracting a header for a non-edited commit under default cleanup
            header = commit_msg.extract_header("# not a commit\nfeat: hidden\n", cleanup_mode="default", edited=False)

        # THEN the '#'-prefixed subject is preserved
        self.assertEqual(header, "# not a commit")


if __name__ == "__main__":
    unittest.main()
